'use client';

// components/ChinaFootprintMap.tsx —— 「点亮中国」省级着色地图
//
// 技术说明（重要）：
//   · 用 Leaflet 作为**纯矢量渲染器**，只画本地 GeoJSON 省界，**不加载任何在线瓦片底图**。
//     理由：① 合规 —— 境外瓦片服务（OSM 等）不在可用清单内，本组件不请求任何外部地图服务；
//           ② 视觉 —— 成就地图不需要街道/POI，深色底图反而干扰省份点亮效果；
//           ③ 性能 —— 零网络瓦片请求，弱网也能秒开。
//   · 边界数据来自 data/china-provinces.json（由 scripts/build-china-geo.mjs 生成，
//     源数据阿里云 DataV.GeoAtlas，含 34 个省级行政区 + 南海诸岛九段线，领土表述完整）。
//   · 本组件只能在浏览器里跑（Leaflet 依赖 window），
//     故在 ProfileClient 中通过 next/dynamic 且 `ssr: false` 引入，避免 "window is not defined"。
import { useEffect, useMemo, useRef } from 'react';
import { MapContainer, GeoJSON, useMap } from 'react-leaflet';
import { useRouter } from 'next/navigation';
import { useTranslations } from 'next-intl';
import L from 'leaflet';
import type { GeoJsonObject } from 'geojson';
import type { PathOptions } from 'leaflet';
import 'leaflet/dist/leaflet.css';

import chinaGeo from '@/data/china-provinces.json';
import { provinceOfCity, type CityMetaLite } from '@/lib/province-map';
import { provinceLabelOf } from '@/lib/province-i18n';

/** 未点亮 / 已点亮 配色（与站点釉蓝主色一致） */
const COLOR_OFF = '#E2E8F0';
const COLOR_OFF_BORDER = '#FFFFFF';
const COLOR_ON = '#2B5B84';

/** 弹窗里最多列几个城市 */
const MAX_CITIES_IN_POPUP = 5;

interface Props {
  /** 省份名 → 已打卡城市数 */
  lit: Record<string, number>;
  /** 城市 id → { nameKey, total }（服务端按 routes 算好） */
  cityMeta: Record<string, CityMetaLite>;
  /** 城市 id → 已打卡条目数 */
  cityProgress: Record<string, number>;
  locale: string;
}

function escapeHtml(s: string): string {
  return s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/** 自动把人视野 fit 到边界（只执行一次） */
function FitBounds({ data }: { data: GeoJsonObject }) {
  const map = useMap();
  const done = useRef(false);
  useEffect(() => {
    if (done.current) return;
    done.current = true;
    try {
      const bounds = L.geoJSON(data as any).getBounds();
      if (bounds.isValid()) {
        map.fitBounds(bounds, { padding: [6, 6] });
        map.setMaxBounds(bounds.pad(0.3));
      }
    } catch {
      /* 忽略：保留默认视野 */
    }
  }, [map, data]);
  return null;
}

export default function ChinaFootprintMap({ lit, cityMeta, cityProgress, locale }: Props) {
  const t = useTranslations();
  const router = useRouter();
  const geoRef = useRef<any>(null);

  // 点亮集合（用字符串串行化做依赖，避免每次渲染都触发 setStyle）
  const litKey = useMemo(() => Object.keys(lit).sort().join('|'), [lit]);

  /** 省份 → 该省城市列表（按 cityMeta 反查） */
  const citiesByProvince = useMemo(() => {
    const map: Record<string, { id: string; labelKey: string; total: number }[]> = {};
    Object.entries(cityMeta).forEach(([id, meta]) => {
      const prov = provinceOfCity(id);
      if (!prov) return;
      (map[prov] ||= []).push({ id, labelKey: meta.labelKey, total: meta.total });
    });
    return map;
  }, [cityMeta]);

  /** 生成弹窗 HTML */
  const buildPopupHtml = (provinceName: string) => {
    const cities = (citiesByProvince[provinceName] || []).map((c) => {
      const done = cityProgress[c.id] || 0;
      return { ...c, done, pct: c.total > 0 ? Math.min(100, Math.round((done / c.total) * 100)) : 0 };
    });

    const litCities = cities.filter((c) => c.done > 0).sort((a, b) => b.pct - a.pct);
    const unlitCities = cities.filter((c) => c.done === 0).sort((a, b) => b.total - a.total);
    const ordered = [...litCities, ...unlitCities];
    const shown = ordered.slice(0, MAX_CITIES_IN_POPUP);
    const rest = ordered.length - shown.length;

    const title = escapeHtml(provinceLabelOf(locale, provinceName));
    const sub = escapeHtml(t('footprint_pop_lit_sub', { lit: litCities.length, total: cities.length }));

    let listHtml = '';
    if (cities.length === 0) {
      listHtml = `<div class="tt-pop-empty">${escapeHtml(t('footprint_pop_no_city'))}</div>`;
    } else {
      const rows = shown
        .map((c) => {
          const name = escapeHtml(t(c.labelKey as any));
          const href = `/${locale}/route/${c.id}`;
          if (c.done > 0) {
            return `
              <li class="tt-pop-city is-lit" data-city="${escapeHtml(c.id)}" data-href="${href}" role="button" tabindex="0">
                <div class="tt-pop-row">
                  <span class="tt-pop-dot"></span>
                  <span class="tt-pop-name">${name}</span>
                  <span class="tt-pop-count">${c.done}/${c.total}</span>
                </div>
                <div class="tt-pop-bar"><i style="width:${c.pct}%"></i></div>
              </li>`;
          }
          return `
            <li class="tt-pop-city" data-city="${escapeHtml(c.id)}" data-href="${href}" role="button" tabindex="0">
              <div class="tt-pop-row">
                <span class="tt-pop-dot is-off"></span>
                <span class="tt-pop-name is-off">${name}</span>
                <span class="tt-pop-count is-off">${escapeHtml(t('footprint_pop_unexplored'))}</span>
              </div>
            </li>`;
        })
        .join('');

      const moreHtml = rest > 0 ? `<div class="tt-pop-more">${escapeHtml(t('footprint_pop_more', { n: rest }))}</div>` : '';

      // 该省一个都没点亮：顶部加引导文案
      const emptyHint =
        litCities.length === 0
          ? `<div class="tt-pop-hint">${escapeHtml(t('footprint_pop_empty'))}</div>`
          : '';

      listHtml = `${emptyHint}<ul class="tt-pop-list">${rows}</ul>${moreHtml}`;
    }

    return `
      <div class="tt-pop">
        <div class="tt-pop-head">
          <div class="tt-pop-title">${title}</div>
          <div class="tt-pop-sub">${sub}</div>
        </div>
        ${listHtml}
      </div>`;
  };

  const styleFor = useMemo(() => {
    const litSet = new Set(Object.keys(lit));
    return (feature: any): PathOptions => {
      const p = feature?.properties || {};
      // 九段线：只描边、不填充、不参与点亮
      if (p.nineDash) {
        return { color: '#8A94A6', weight: 1.4, opacity: 0.9, fill: false };
      }
      const on = litSet.has(p.name);
      return {
        fillColor: on ? COLOR_ON : COLOR_OFF,
        fillOpacity: on ? 0.8 : 1,
        color: on ? '#1E4460' : COLOR_OFF_BORDER,
        weight: 1,
        opacity: 1
      };
    };
  }, [litKey]); // eslint-disable-line react-hooks/exhaustive-deps

  // 点亮状态变化时，原地更新样式（不重建图层）
  useEffect(() => {
    const layer = geoRef.current;
    if (!layer || typeof layer.setStyle !== 'function') return;
    layer.setStyle(styleFor);
  }, [styleFor]);

  return (
    <div
      role="region"
      aria-label={t('footprint_title')}
      className="overflow-hidden rounded-xl"
      // 固定高度：Leaflet 必须有确定高度的容器，否则不渲染
      // 460px：中国全图（含南海诸岛）比例接近方形，太扁的容器会让地图被迫缩到 zoom 3
      style={{ height: 460 }}
    >
      <MapContainer
        center={[35.5, 104]}
        zoom={3}
        minZoom={2}
        maxZoom={7}
        // zoomSnap=0.25：默认 1 会把 fitBounds 向下取整到整数级别，导致地图明显偏小、四周留白
        zoomSnap={0.25}
        zoomDelta={0.5}
        // 关掉滚轮缩放：否则鼠标滚过地图会劫持页面滚动，用户滚不动页面
        scrollWheelZoom={false}
        dragging
        touchZoom
        doubleClickZoom={false}
        zoomControl
        attributionControl={false}
        style={{ height: '100%', width: '100%', background: '#F7F5EF' }}
      >
        <GeoJSON
          ref={geoRef}
          data={chinaGeo as unknown as GeoJsonObject}
          style={styleFor as any}
          onEachFeature={(feature, layer) => {
            const p = (feature as any)?.properties || {};
            if (p.nineDash) return; // 九段线不加交互
            const name = String(p.name || '');

            layer.bindTooltip(provinceLabelOf(locale, name), {
              sticky: true,
              direction: 'top',
              className: 'tt-geo-tip'
            });

            /** 给弹窗里的城市行绑定点击跳转（HTML 字符串无法用 React 事件） */
            const bindCityHandlers = (root: HTMLElement | null) => {
              if (!root || root.dataset.cityBound === '1') return;
              root.dataset.cityBound = '1';
              root.querySelectorAll<HTMLElement>('[data-city]').forEach((node) => {
                const go = (ev: Event) => {
                  ev.preventDefault();
                  ev.stopPropagation();
                  const href = node.getAttribute('data-href');
                  if (href) router.push(href);
                };
                node.addEventListener('click', go);
                node.addEventListener('keydown', (ev) => {
                  if ((ev as KeyboardEvent).key === 'Enter') go(ev);
                });
              });
            };

            layer.on('click', () => {
              layer.bindPopup(buildPopupHtml(name), {
                closeButton: false,
                offset: [0, -4],
                className: 'tt-province-popup',
                minWidth: 200,
                maxWidth: 280
              });
              layer.openPopup();
              // 等 DOM 真正插入后再绑定（popupopen 在部分版本会早于内容挂载）
              requestAnimationFrame(() => {
                const el = (layer as any).getPopup?.()?.getElement?.() || null;
                bindCityHandlers(el);
              });
            });

            // 兜底：popup 被复用时再绑一次（内部有去重标志）
            layer.on('popupopen', (e: any) => {
              bindCityHandlers(e?.popup?.getElement?.() || null);
            });

            layer.on('mouseover', () => {
              const el = (layer as any).getElement?.();
              if (el) el.style.cursor = 'pointer';
            });
          }}
        />
        <FitBounds data={chinaGeo as unknown as GeoJsonObject} />
      </MapContainer>
    </div>
  );
}
