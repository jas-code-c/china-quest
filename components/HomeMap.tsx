'use client';

// components/HomeMap.tsx —— 首页右栏的 全量城市地图（纯本地 GeoJSON，无在线瓦片）
//
// 合规：只用 `data/china-provinces.json` 在 Canvas 上绘制，不加载任何地图瓦片服务。
// 性能：echarts 与 134KB GeoJSON 都在 effect 里 `await import()`，不进口首屏；
//       容器高度由父级 fixed（40vh / lg:h-full），加载中只放 spinner，**不产生 CLS**。
// 交互：
//   · Tab A → 全量城市统一釉蓝；Tab B → 已打卡古铜金（带涟漪）+ 未打卡浅灰。
//   · 点城市点 → onSelectCity(cityId)，左侧列表滚动定位；activeCity 变化 → 该点放大 + 显示城市名。
//   · 移动端首屏已不渲染本组件；唯一的移动端实例是 Bottom Sheet，显式传 roam=true 开双指缩放拖拽。
//     桌面端 roam='move'，只允许拖拽不允许滚轮缩放，防止劫持页面滚动。

import { useEffect, useMemo, useRef, useState } from 'react';
import dynamic from 'next/dynamic';
import { useLocale, useTranslations } from 'next-intl';
import { isRTL } from '@/lib/locales';
import { coordOf } from '@/lib/city-coords';
import provinceData from '@/data/provinces.js';
import type { HomeCard } from './types';

const ReactEChartsCore = dynamic(() => import('echarts-for-react/lib/core'), { ssr: false });

const BBOX: [[number, number], [number, number]] = [
  [73, 15],
  [135, 54]
];
const ASPECT = (BBOX[1][0] - BBOX[0][0]) / (BBOX[1][1] - BBOX[0][1]); // ≈1.72

const GLAZE = '#2B5B84';
const GOLD = '#D4A843';
const MUTED = '#CBC6BB';

/**
 * GeoJSON 的 properties.name 是「四川省 / 北京市 / 内蒙古自治区」这种全名，
 * 词库里的省名是 prov_<code>（sichuan / beijing）。这里做一次反查，
 * 让鼠标悬浮省界时显示当前语种的省名，而不是中文全名。
 */
const PROV_BY_CODE = ((provinceData as any).PROVINCE_BY_CODE || {}) as Record<
  string,
  { geo?: string; zh?: string }
>;

const GEO_TO_CODE: Record<string, string> = Object.entries(PROV_BY_CODE).reduce(
  (acc, [code, p]) => {
    if (p?.geo) acc[p.geo] = code;
    return acc;
  },
  {} as Record<string, string>
);

/** 短名 → code（去「省 / 市 / 自治区 / 特别行政区 / 民族前缀」后比对） */
const SHORT_TO_CODE: Record<string, string> = Object.entries(PROV_BY_CODE).reduce(
  (acc, [code, p]) => {
    if (p?.zh) acc[p.zh] = code;
    return acc;
  },
  {} as Record<string, string>
);

function provinceCodeOf(raw?: string): string {
  if (!raw) return '';
  const direct = GEO_TO_CODE[raw];
  if (direct) return direct;
  // 「广西壮族自治区」→「广西」、「内蒙古自治区」→「内蒙古」、「北京市」→「北京」
  let short = raw.replace(/(特别行政区|自治区|省|市)$/, '');
  short = short.replace(/(壮族|回族|维吾尔)$/, '');
  return SHORT_TO_CODE[short] || SHORT_TO_CODE[raw] || '';
}

let mapReady = false;

interface Pt {
  name: string;
  value: [number, number];
  cityId: string;
  stamped: boolean;
}

export default function HomeMap({
  routes,
  tab,
  activeCity,
  checkedCityIds,
  onSelectCity,
  roam
}: {
  routes: HomeCard[];
  tab: 'explore' | 'stamps';
  activeCity: string | null;
  checkedCityIds: Set<string>;
  onSelectCity: (cityId: string) => void;
  /** 移动端 Bottom Sheet 显式开启双指缩放 + 拖拽；桌面默认仍是 'move'（不劫持滚轮） */
  roam?: boolean | 'move';
}) {
  const t = useTranslations();
  const locale = useLocale();
  const rtl = isRTL(locale);

  const boxRef = useRef<HTMLDivElement>(null);
  const [ec, setEc] = useState<any>(null);
  const [failed, setFailed] = useState(false);
  const [ready, setReady] = useState(false);
  /** 加载骨架用：由 GeoJSON 直接生成的省份剪影 path（比灰块/spinner 更像最终画面） */
  const [outline, setOutline] = useState<string | null>(null);
  const [box, setBox] = useState({ w: 0, h: 0 });

  // 容器尺寸 → layoutSize（ECharts 用像素，自己算才能既不裁切也不留白）
  // 折叠动画期间容器宽度会归零：这时保留上一次的有效尺寸，
  // 否则 ECharts 会拿到 0 宽而报警、并在展开瞬间闪一下。
  useEffect(() => {
    const el = boxRef.current;
    if (!el) return;
    const update = () => {
      const w = el.clientWidth;
      const h = el.clientHeight;
      if (w < 40 || h < 40) return;
      setBox({ w, h });
    };
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // 懒加载 echarts 模块与本地 GeoJSON
  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        // GeoJSON 先到就立即生成剪影（134KB 解析很快），echarts 体积大、稍后到，
        // 这段时间用省份剪影顶着，视觉上几乎和最终画面一致，只差颜色与城市点。
        const geoPromise = import('@/data/china-provinces.json').then((g) => {
          const json: any = (g as any).default ?? g;
          if (alive) setOutline(buildOutline(json));
          return json;
        });

        const [core, charts, comps, renderers, json] = await Promise.all([
          import('echarts/core'),
          import('echarts/charts'),
          import('echarts/components'),
          import('echarts/renderers'),
          geoPromise
        ]);
        if (!alive) return;

        core.use([charts.MapChart, charts.ScatterChart, charts.EffectScatterChart, comps.GeoComponent, comps.TooltipComponent, renderers.CanvasRenderer]);

        if (!mapReady) {
          // 主图剔除「南海诸岛九段线」要素：它在数据里自带一个插图边框，
          // 直接画会在下方出现一个突兀的虚线方块。改为单独注册成右下角插图（同 MapView 的做法）。
          const mainland = {
            type: 'FeatureCollection' as const,
            features: (json.features || []).filter((f: any) => String(f?.properties?.adcode) !== '100000_JD')
          };
          const southSea = {
            type: 'FeatureCollection' as const,
            features: (json.features || []).filter((f: any) => String(f?.properties?.adcode) === '100000_JD')
          };
          core.registerMap('china', mainland);
          core.registerMap('cn-southsea', southSea);
          mapReady = true;
        }
        setEc(core);
      } catch (err) {
        console.warn('[HomeMap] ECharts 加载失败，保持占位底纹：', err);
        if (alive) setFailed(true);
      }
    })();
    return () => {
      alive = false;
    };
  }, []);

  const narrow = box.w > 0 && box.w < 1024;
  /** Sheet 里 roam=true（拖拽 + 双指缩放）；其余场景沿用原来的窄屏禁拖拽规则 */
  const roamMode = roam ?? (narrow ? false : 'move');

  const points = useMemo<Pt[]>(() => {
    const out: Pt[] = [];
    routes.forEach((r) => {
      const c = coordOf(r.cityId);
      if (!c) return;
      out.push({ name: r.city, value: [c[0], c[1]], cityId: r.cityId, stamped: checkedCityIds.has(r.cityId) });
    });
    return out;
  }, [routes, checkedCityIds]);

  /** 省界悬浮文案：优先当前语种省名，取不到就退回 GeoJSON 原名（绝不显示空 tooltip） */
  const provName = (raw?: string) => {
    const code = provinceCodeOf(raw);
    if (!code) return raw || '';
    const label = t(`prov_${code}` as any);
    return label && label !== `prov_${code}` ? label : raw || '';
  };

  const option = useMemo(() => {
    const fitW = box.w && box.h ? Math.min(box.w - 28, (box.h - 28) * ASPECT) : 0;

    // 每个点自带样式，切换 Tab 时 ECharts 会做属性过渡（animationDurationUpdate），颜色是渐变的
    const baseData = points.map((p) => {
      const isActive = p.cityId === activeCity;
      const color = tab === 'stamps' ? (p.stamped ? GOLD : MUTED) : GLAZE;
      const size = isActive ? 16 : tab === 'stamps' ? (p.stamped ? 12 : 6) : 7;
      return {
        name: p.name,
        value: p.value,
        cityId: p.cityId,
        stamped: p.stamped,
        symbolSize: size,
        itemStyle: {
          color,
          borderColor: '#FFFFFF',
          borderWidth: isActive ? 2 : 1,
          opacity: tab === 'stamps' && !p.stamped ? 0.55 : 0.92,
          shadowColor: color,
          shadowBlur: isActive ? 18 : 0
        },
        label: {
          show: isActive,
          formatter: p.name,
          position: rtl ? 'left' : 'right',
          distance: 7,
          color: tab === 'stamps' && p.stamped ? '#8A6A22' : '#234B6E',
          fontSize: 11,
          fontWeight: 600,
          textBorderColor: 'rgba(251,249,245,0.95)',
          textBorderWidth: 3
        }
      };
    });

    // 已打卡城市额外叠一层涟漪（只在 Tab B 出现）
    const rippleData =
      tab === 'stamps'
        ? points
            .filter((p) => p.stamped)
            .map((p) => ({
              name: p.name,
              value: p.value,
              cityId: p.cityId,
              stamped: true,
              symbolSize: p.cityId === activeCity ? 15 : 11
            }))
        : [];

    return {
      backgroundColor: 'transparent',
      animationDuration: 500,
      animationDurationUpdate: 420,
      animationEasingUpdate: 'cubicOut',
      tooltip: {
        trigger: 'item',
        confine: true,
        backgroundColor: 'rgba(255,255,255,0.97)',
        borderColor: 'rgba(43,91,132,0.18)',
        borderWidth: 1,
        padding: [7, 10],
        textStyle: { color: '#1f2d3d', fontSize: 12 },
        extraCssText:
          'border-radius:10px;box-shadow:0 8px 24px rgba(23,43,63,0.14);' +
          (rtl ? 'direction:rtl;text-align:right;' : ''),
        formatter: (p: any) => {
          const d = p?.data || {};
          // 省界（geo 区域）命中：只显示省名
          if (!d.cityId) return `<b>${provName(p?.name)}</b>`;
          const badge =
            tab === 'stamps' && d.stamped
              ? `<br/><span style="color:#8A6A22;font-size:11px">● ${t('home_stamped')}</span>`
              : '';
          return `<b>${d.name}</b>${badge}`;
        }
      },
      geo: [
        {
          map: 'china',
          roam: roamMode,
          layoutCenter: ['50%', '50%'],
          layoutSize: fitW ? `${Math.round(fitW)}px` : '100%',
          boundingCoords: BBOX,
          aspectScale: 1,
          scaleLimit: { min: 0.9, max: 8 },
          selectedMode: false,
          // 省界也要能看：悬浮出 tooltip（trigger: item）+ 区域中心浮出省名标签。
          // 注意 geo 的 tooltip 不继承全局 formatter，必须在这里再写一次，否则显示中文原名。
          tooltip: { show: true, formatter: (p: any) => `<b>${provName(p?.name)}</b>` },
          label: { show: false },
          itemStyle: {
            areaColor: '#EFEADB',
            borderColor: '#D6CFBC',
            borderWidth: 0.8
          },
          emphasis: {
            // 省名只走 tooltip：再叠一个区域中心标签会和 tooltip 重复成两块「Sichuan」
            label: { show: false },
            itemStyle: { areaColor: '#E0D8C2' }
          }
        },
        {
          // 南海诸岛：右下角插图，只画九段线，不参与交互（保证领土表述完整）
          map: 'cn-southsea',
          roam: false,
          layoutCenter: ['90%', '84%'],
          layoutSize: `${Math.round(Math.max(40, fitW * 0.15))}px`,
          silent: true,
          z: 5,
          tooltip: { show: false },
          label: { show: false },
          itemStyle: {
            areaColor: GLAZE,
            borderColor: GLAZE,
            borderWidth: 0.6,
            opacity: 0.42
          },
          emphasis: { disabled: true }
        }
      ],
      series: [
        {
          type: 'scatter',
          coordinateSystem: 'geo',
          z: 3,
          data: baseData,
          // 只让点参与点击，点之间不抢事件
          emphasis: { scale: 1.25 }
        },
        {
          type: 'effectScatter',
          coordinateSystem: 'geo',
          z: 4,
          data: rippleData,
          showEffectOn: 'render',
          rippleEffect: { brushType: 'stroke', scale: 4.2, period: 4 },
          itemStyle: {
            color: GOLD,
            borderColor: '#FFFFFF',
            borderWidth: 1.5,
            shadowColor: 'rgba(212,168,67,0.65)',
            shadowBlur: 14
          },
          label: { show: false }
        }
      ]
    };
  }, [points, tab, activeCity, box.w, box.h, narrow, roamMode, rtl, t]);

  return (
    <div className="flex h-full w-full items-center justify-center p-3 lg:p-6">
      {/* 地图最大 840×600：宽屏下不再铺满 60% 栏，四周留出宣纸底色的呼吸感 */}
      <div
        ref={boxRef}
        role="img"
        aria-label={t('home_map_label')}
        className="relative h-full w-full"
        style={{ maxWidth: 840, maxHeight: 600 }}
      >
        {/* 加载骨架：GeoJSON 一到就画省份剪影，画布就绪后 500ms 淡出 */}
        <MapSkeleton outline={outline} points={points} failed={failed} hidden={ready} />

        {ec ? (
          <div
            className={
              'absolute inset-0 transition-opacity duration-500 ' + (ready ? 'opacity-100' : 'opacity-0')
            }
          >
            <ReactEChartsCore
              echarts={ec}
              option={option}
              style={{ height: '100%', width: '100%' }}
              opts={{ renderer: 'canvas' }}
              // merge（不是 notMerge）：切 Tab 时保留图形实例，颜色/大小走过渡动画而不是重绘闪一下
              notMerge={false}
              lazyUpdate
              onChartReady={() => setReady(true)}
              onEvents={{
                click: (p: any) => {
                  const id = p?.data?.cityId;
                  if (typeof id === 'string' && id) onSelectCity(id);
                }
              }}
            />
          </div>
        ) : null}
      </div>
    </div>
  );
}

/**
 * 占位骨架：用同一份 GeoJSON 的经纬度直接拼一条 SVG 路径，先画出**省份剪影**。
 * 颜色取宣纸底 + 描边，和最终 ECharts 地图几乎一致，所以画布淡入时几乎没有跳变。
 * GeoJSON 还没到时，退化成 全量城市点阵（也仍是中国的形状）。
 */
function MapSkeleton({
  outline,
  points,
  failed,
  hidden
}: {
  outline: string | null;
  points: Pt[];
  failed: boolean;
  hidden: boolean;
}) {
  return (
    <div
      aria-hidden="true"
      className={
        'pointer-events-none absolute inset-0 flex items-center justify-center transition-opacity duration-500 ' +
        (hidden ? 'opacity-0' : 'opacity-100')
      }
    >
      {outline ? (
        <svg
          viewBox="0 0 620 390"
          preserveAspectRatio="xMidYMid meet"
          className="h-full w-full animate-pulse [animation-duration:3s]"
        >
          <path d={outline} fill="#EDE8DA" stroke="#DCD5C4" strokeWidth="0.7" />
        </svg>
      ) : (
        <div className="relative h-full w-full">
          {points.map((p) => {
            const x = ((p.value[0] - BBOX[0][0]) / (BBOX[1][0] - BBOX[0][0])) * 100;
            const y = ((BBOX[1][1] - p.value[1]) / (BBOX[1][1] - BBOX[0][1])) * 100;
            return (
              <span
                key={p.cityId}
                className="absolute h-[6px] w-[6px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-glaze/20"
                style={{ left: `${x}%`, top: `${y}%` }}
              />
            );
          })}
        </div>
      )}
      {failed ? (
        <span className="absolute inset-0 flex items-center justify-center text-[11px] uppercase tracking-[0.28em] text-glaze/35">
          map
        </span>
      ) : null}
    </div>
  );
}

/** GeoJSON → SVG path（等距圆柱投影到 620×390 的 viewBox，与 ECharts 的 BBOX 一致） */
function buildOutline(json: any): string {
  const W = 620;
  const H = 390;
  const px = (lng: number) => ((lng - BBOX[0][0]) / (BBOX[1][0] - BBOX[0][0])) * W;
  const py = (lat: number) => ((BBOX[1][1] - lat) / (BBOX[1][1] - BBOX[0][1])) * H;

  const parts: string[] = [];
  for (const f of json?.features || []) {
    if (String(f?.properties?.adcode) === '100000_JD') continue; // 九段线走单独的插图，不参与剪影
    const g = f?.geometry;
    if (!g) continue;
    const polys = g.type === 'Polygon' ? [g.coordinates] : g.type === 'MultiPolygon' ? g.coordinates : [];
    for (const poly of polys) {
      for (const ring of poly || []) {
        if (!Array.isArray(ring) || ring.length < 3) continue;
        let d = '';
        for (let i = 0; i < ring.length; i++) {
          const c = ring[i];
          if (!c || c.length < 2) continue;
          d += (i === 0 ? 'M' : 'L') + px(c[0]).toFixed(1) + ' ' + py(c[1]).toFixed(1);
        }
        if (d) parts.push(d + 'Z');
      }
    }
  }
  return parts.join('');
}
