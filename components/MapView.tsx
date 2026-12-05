'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import dynamic from 'next/dynamic';
import { useLocale, useTranslations } from 'next-intl';
import provinceData from '@/data/provinces.js';
import { provinceLabelOf } from '@/lib/province-i18n';
import { coordOf } from '@/lib/city-coords';

/**
 * 路线详情页位置图。
 *
 * ⚠️ 合规：只用本地 GeoJSON（data/china-provinces.json）在 Canvas 上绘制，
 * **不加载任何在线地图瓦片**（OSM/Mapbox/Google 一律不用）。
 *
 * 性能：echarts 只按需引入 MapChart + EffectScatterChart + Geo/Tooltip + CanvasRenderer，
 * 且在 effect 里 `await import()`，所以 ECharts 与 134KB GeoJSON 都不进首屏，点击/滚动到这里才拉取。
 *
 * 兜底：任一环节失败（网络、JSON 解析、WebGL/Canvas 异常）自动回落纯 SVG 示意图，绝不白屏。
 */

const ReactEChartsCore = dynamic(() => import('echarts-for-react/lib/core'), { ssr: false });

const pdata: any = provinceData;

/** 模块级缓存：地图只需注册一次 */
let mapRegistered = false;

/** 主图可见范围：北纬 15° 起（给海南/三亚的涟漪留出下边距）；南海诸岛用右下角插图单独呈现 */
const BBOX: [[number, number], [number, number]] = [
  [73, 15],
  [135, 54]
];
const ASPECT = (BBOX[1][0] - BBOX[0][0]) / (BBOX[1][1] - BBOX[0][1]); // ≈1.72

export default function MapView({
  coord,
  name,
  cityId,
  provinceCode
}: {
  coord: [number, number] | null;
  name: string;
  cityId?: string;
  provinceCode?: string | null;
}) {
  const t = useTranslations();
  const locale = useLocale();

  const boxRef = useRef<HTMLDivElement>(null);
  const [ec, setEc] = useState<any>(null);
  const [failed, setFailed] = useState(false);
  /** 容器尺寸：用于按宽高比计算 layoutSize，保证任何屏幕都撑满又不裁切领土 */
  const [box, setBox] = useState<{ w: number; h: number }>({ w: 0, h: 0 });
  /** 未点击前只允许拖拽（'move'），避免滚轮劫持页面滚动 */
  const [roam, setRoam] = useState<'move' | true>('move');

  // 主图可见范围：北纬 18° 以上（含海南、台湾），南海诸岛另行插图
  // 容器尺寸监听（ECharts 的 layoutSize 是像素，必须自己算）
  useEffect(() => {
    const el = boxRef.current;
    if (!el) return;
    const update = () => setBox({ w: el.clientWidth, h: el.clientHeight });
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // 省份：GeoJSON 里的全名（如「四川省」），用于 ECharts region 匹配
  const province = useMemo(() => {
    const p = provinceCode ? pdata.PROVINCE_BY_CODE?.[provinceCode] : null;
    return p ? { geo: String(p.geo), label: provinceLabelOf(locale, String(p.geo)) } : null;
  }, [provinceCode, locale]);

  // 标记点：优先城市中心（coordOf 本地预置表），其次省会，最后用 route 页下发的静态坐标
  const point = useMemo<[number, number] | null>(() => {
    const local = coordOf(cityId, provinceCode || undefined);
    if (local) return local;
    // 本地表没有时，退回 route 页从 data/cities.js 预置坐标下发的 [lat, lng]，
    // 注意与 ECharts 的 [lng, lat] 相反
    if (coord) return [coord[1], coord[0]];
    return null;
  }, [cityId, provinceCode, coord]);

  // 异步加载 ECharts（按需模块）与本地 GeoJSON
  useEffect(() => {
    let alive = true;

    // 调试用：?map=off 强制走降级路径，方便验证兜底 UI（生产不影响默认行为）
    if (typeof window !== 'undefined' && new URLSearchParams(window.location.search).get('map') === 'off') {
      setFailed(true);
      return;
    }

    (async () => {
      try {
        const [core, charts, comps, renderers, geo] = await Promise.all([
          import('echarts/core'),
          import('echarts/charts'),
          import('echarts/components'),
          import('echarts/renderers'),
          import('@/data/china-provinces.json')
        ]);

        if (!alive) return;

        core.use([
          charts.MapChart,
          charts.EffectScatterChart,
          comps.GeoComponent,
          comps.TooltipComponent,
          renderers.CanvasRenderer
        ]);

        if (!mapRegistered) {
          const json: any = (geo as any).default ?? geo;
          core.registerMap('china', json);

          // 单独注册「南海诸岛」：只含九段线要素。
          // 主图裁到北纬 18° 以获得更大的大陆轮廓，九段线用右下角插图呈现（官方地图的常规做法）。
          const southSea = {
            type: 'FeatureCollection' as const,
            features: (json.features || []).filter((f: any) => String(f?.properties?.adcode) === '100000_JD')
          };
          core.registerMap('southsea', southSea);
          mapRegistered = true;
        }

        setEc(core);
      } catch (err) {
        console.warn('[MapView] ECharts 加载失败，回退 SVG 示意图：', err);
        if (alive) setFailed(true);
      }
    })();

    return () => {
      alive = false;
    };
  }, []);

  // 启用缩放的点击在别处时退出，避免滚轮一直被地图吃掉
  useEffect(() => {
    if (roam !== true) return;
    const onDown = (e: PointerEvent) => {
      const el = boxRef.current;
      if (el && !el.contains(e.target as Node)) setRoam('move');
    };
    document.addEventListener('pointerdown', onDown, true);
    return () => document.removeEventListener('pointerdown', onDown, true);
  }, [roam]);

  const option = useMemo(() => {
    // 12px 内边距，避免描边贴边被裁
    const fitW = box.w && box.h ? Math.min(box.w - 24, (box.h - 24) * ASPECT) : 0;

    const marker = point
      ? [
          {
            name,
            value: [point[0], point[1], 100]
          }
        ]
      : [];

    const highlight = province
      ? [
          {
            name: province.geo,
            itemStyle: {
              areaColor: '#2B5B84',
              borderColor: '#234B6E',
              borderWidth: 1,
              shadowColor: 'rgba(43, 91, 132, 0.55)',
              shadowBlur: 18
            },
            emphasis: {
              itemStyle: {
                areaColor: '#33689A',
                shadowColor: 'rgba(43, 91, 132, 0.75)',
                shadowBlur: 26
              }
            }
          }
        ]
      : [];

    return {
      backgroundColor: 'transparent',
      animationDuration: 600,
      animationDurationUpdate: 300,
      // 注意：geo 区域的悬浮不吃全局 formatter，必须在 geo.tooltip 里单独配（见下方 geo[0]）
      tooltip: {
        trigger: 'item',
        confine: true,
        backgroundColor: 'rgba(255,255,255,0.97)',
        borderColor: 'rgba(43,91,132,0.18)',
        borderWidth: 1,
        padding: [7, 10],
        textStyle: { color: '#1f2d3d', fontSize: 12 },
        extraCssText: 'border-radius:10px;box-shadow:0 8px 24px rgba(23,43,63,0.14);',
        formatter: (p: any) => `<b>${name}</b>`
      },
      geo: [
        {
          map: 'china',
          roam,
          tooltip: {
            show: true,
            backgroundColor: 'rgba(255,255,255,0.97)',
            borderColor: 'rgba(43,91,132,0.18)',
            borderWidth: 1,
            padding: [7, 10],
            textStyle: { color: '#1f2d3d', fontSize: 12 },
            extraCssText: 'border-radius:10px;box-shadow:0 8px 24px rgba(23,43,63,0.14);',
            formatter: (p: any) => {
              if (province && p.name === province.geo) {
                return `<b>${name}</b><br/><span style="color:#5b6b7c;font-size:11px">${province.label}</span>`;
              }
              return p.name || '';
            }
          },
          // 关键：layoutSize 是像素宽度，按容器宽高比算，任何屏幕都不裁切、也不留大片空白
          layoutCenter: ['50%', '50%'],
          layoutSize: fitW ? `${Math.round(fitW)}px` : '100%',
          boundingCoords: BBOX,
          aspectScale: 1,
          scaleLimit: { min: 0.8, max: 8 },
          selectedMode: false,
          label: { show: false },
          itemStyle: {
            areaColor: '#F8F4EA',
            borderColor: '#DCD6C6',
            borderWidth: 0.7
          },
          emphasis: {
            label: { show: false },
            itemStyle: { areaColor: '#EDF1F4' }
          },
          regions: highlight
        },
        {
          // 南海诸岛：右下角插图，只画九段线，不参与交互（保证领土表述完整）
          map: 'southsea',
          roam: false,
          layoutCenter: ['89%', '82%'],
          layoutSize: `${Math.round(Math.max(44, fitW * 0.16))}px`,
          silent: true,
          z: 5,
          label: { show: false },
          itemStyle: {
            areaColor: '#2B5B84',
            borderColor: '#2B5B84',
            borderWidth: 0.6,
            opacity: 0.45
          },
          emphasis: { disabled: true }
        }
      ],
      series: [
        {
          type: 'effectScatter',
          coordinateSystem: 'geo',
          geoIndex: 0,
          zlevel: 2,
          data: marker,
          symbolSize: 7,
          showEffectOn: 'render',
          rippleEffect: { brushType: 'stroke', scale: 4.2, period: 3.6 },
          itemStyle: {
            color: '#2B5B84',
            borderColor: '#FFFFFF',
            borderWidth: 1.5,
            shadowColor: 'rgba(43,91,132,0.6)',
            shadowBlur: 12
          },
          label: {
            show: Boolean(point),
            position: 'right',
            distance: 6,
            formatter: name,
            color: '#234B6E',
            fontSize: 11,
            fontWeight: 600,
            textBorderColor: 'rgba(251,249,245,0.95)',
            textBorderWidth: 3
          },
          silent: false
        }
      ]
    };
  }, [province, point, name, roam, box.w, box.h]);

  // ── 降级：ECharts 挂了就回到 SVG 示意图（保留原有信息：城市名 + 坐标） ──
  if (failed) {
    return <FallbackSvg name={name} coord={coord} />;
  }

  return (
    <div
      ref={boxRef}
      className="relative mx-auto w-full max-w-[620px] overflow-hidden rounded-xl border border-gray-200 bg-[#FBF9F5]"
      style={{ height: 320 }}
      onClick={() => setRoam(true)}
      role="img"
      aria-label={`${name}${province ? ' · ' + province.label : ''}`}
    >
      {ec ? (
        <ReactEChartsCore
          echarts={ec}
          option={option}
          style={{ height: '100%', width: '100%' }}
          opts={{ renderer: 'canvas' }}
          notMerge
          lazyUpdate
        />
      ) : (
        // 加载中：保持同样的高度，避免布局跳动
        <div className="flex h-full items-center justify-center">
          <span className="h-6 w-6 animate-spin rounded-full border-2 border-glaze/25 border-t-glaze/70" />
        </div>
      )}

      {/* 缩放提示：未启用时显示，点击地图后消失 */}
      {roam !== true ? (
        <span className="pointer-events-none absolute bottom-2 start-2 rounded-md bg-white/85 px-1.5 py-0.5 text-[10px] text-gray-500 shadow-sm backdrop-blur-sm">
          {t('map_zoom_hint')}
        </span>
      ) : null}
    </div>
  );
}

/** 兜底示意图：纯本地 SVG，无任何外部请求 */
function FallbackSvg({ name, coord }: { name: string; coord: [number, number] | null }) {
  return (
    <div className="relative mx-auto h-[320px] w-full max-w-[620px] overflow-hidden rounded-xl border border-gray-200 bg-gradient-to-br from-[#FBF9F5] to-[#F0EBDD]">
      <svg
        viewBox="0 0 400 280"
        preserveAspectRatio="none"
        aria-hidden="true"
        className="absolute inset-0 h-full w-full opacity-[0.55]"
      >
        <defs>
          <pattern id="tt-grid2" width="40" height="40" patternUnits="userSpaceOnUse">
            <path d="M40 0H0V40" fill="none" stroke="#2B5B84" strokeOpacity="0.08" strokeWidth="1" />
          </pattern>
        </defs>
        <rect width="400" height="280" fill="url(#tt-grid2)" />
        <circle cx="200" cy="140" r="64" fill="none" stroke="#2B5B84" strokeOpacity="0.14" strokeWidth="1" />
        <circle cx="200" cy="140" r="38" fill="none" stroke="#2B5B84" strokeOpacity="0.2" strokeWidth="1" />
        <circle cx="200" cy="140" r="104" fill="none" stroke="#2B5B84" strokeOpacity="0.08" strokeWidth="1" />
      </svg>

      <div className="relative flex h-full flex-col items-center justify-center gap-1.5 px-4 text-center">
        <svg
          viewBox="0 0 24 24"
          className="h-6 w-6 text-glaze"
          fill="none"
          stroke="currentColor"
          strokeWidth={1.7}
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M12 21s7-6.1 7-11a7 7 0 1 0-14 0c0 4.9 7 11 7 11Z" />
          <circle cx="12" cy="10" r="2.6" />
        </svg>
        <p className="max-w-full truncate text-sm font-semibold text-ink">{name}</p>
        {coord ? (
          <p className="font-mono text-[11px] tabular-nums text-gray-500">
            {coord[0].toFixed(3)}, {coord[1].toFixed(3)}
          </p>
        ) : null}
      </div>
    </div>
  );
}
