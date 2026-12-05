'use client';

// components/FilterBar.tsx —— 双 Tab 共用的筛选器（置顶在 Tab 上方）
//
// 从 ExplorePanel 抽出（2026-11 层级重构）：filters state 自持，通过 onChange 吐给 HomeSplit，
// HomeSplit 再传给 ExplorePanel 做列表过滤。这样筛选器 DOM 在 Tab 外，两个 Tab 都能看到同一份。
// 语义与 lib/home-filters 保持一致（偏好并集 / 地域层级优先 / chips 幂等删除）。

import { useEffect, useMemo, useState } from 'react';
import { useTranslations } from 'next-intl';
import { Map as MapIcon } from 'lucide-react';
import {
  EMPTY_FILTERS,
  clearFilters,
  countFilters,
  removeMain,
  removeProvince,
  removeRegion,
  removeSub,
  toggleMain as toggleMainSel,
  toggleProvince as toggleProvinceSel,
  toggleRegion as toggleRegionSel,
  toggleSub as toggleSubSel,
  type FilterState
} from '@/lib/home-filters';

interface Pref { code: string; label: string; subs: { code: string; label: string }[] }
interface RegionGroup { code: string; label: string; provinces: { code: string; label: string }[] }

export default function FilterBar({
  prefs,
  regionGroups,
  onChange,
  onOpenMap
}: {
  prefs: Pref[];
  regionGroups: RegionGroup[];
  /** filters 变化时通知父级（HomeSplit 转给 ExplorePanel） */
  onChange: (f: FilterState) => void;
  onOpenMap: () => void;
}) {
  const t = useTranslations();
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [filters, setFilters] = useState<FilterState>(EMPTY_FILTERS);
  const { mains: mainSel, subs: subSel, regions: regionSel, provs: provSel } = filters;
  const [expandedMains, setExpandedMains] = useState<string[]>([]);
  const [expandedRegion, setExpandedRegion] = useState<string | null>(null);

  // filters 变化上报父级（挂载时同步一次初始空值）
  useEffect(() => { onChange(filters); }, [filters, onChange]);

  const prefByCode = useMemo(() => {
    const m: Record<string, Pref> = {};
    prefs.forEach((p) => (m[p.code] = p));
    return m;
  }, [prefs]);
  const subLabelOf = (code: string) => {
    for (const p of prefs) {
      const s = p.subs.find((x) => x.code === code);
      if (s) return s.label;
    }
    return code;
  };
  const regionLabelOf = (code: string) => regionGroups.find((g) => g.code === code)?.label || code;
  const provLabelOf = (code: string) => {
    for (const g of regionGroups) {
      const p = g.provinces.find((x) => x.code === code);
      if (p) return p.label;
    }
    return code;
  };
  const mainOfSub = (code: string) => prefs.find((p) => p.subs.some((s) => s.code === code));
  const subsOfMainSel = (code: string) =>
    (prefByCode[code]?.subs || []).filter((s) => subSel.indexOf(s.code) >= 0);
  const expandedGroups = expandedMains.map((c) => prefByCode[c]).filter(Boolean);
  const expandedGroup = expandedRegion ? regionGroups.find((g) => g.code === expandedRegion) : null;
  const chip = (active: boolean) =>
    'shrink-0 whitespace-nowrap rounded-full border px-3 py-1 text-xs leading-snug transition ' +
    (active
      ? 'border-glaze bg-glaze text-white shadow-sm'
      : 'border-gray-300 bg-white text-gray-600 hover:border-glaze hover:text-glaze');

  function toggleMain(code: string) {
    const wasSelected = mainSel.indexOf(code) >= 0;
    setFilters((s) => toggleMainSel(s, code, prefs));
    setExpandedMains((prev) =>
      wasSelected ? prev.filter((c) => c !== code) : prev.indexOf(code) >= 0 ? prev : [...prev, code]
    );
  }
  function toggleExpandMain(code: string) {
    setExpandedMains((prev) =>
      prev.indexOf(code) >= 0 ? prev.filter((c) => c !== code) : [...prev, code]
    );
  }
  function toggleSub(code: string) { setFilters((s) => toggleSubSel(s, code)); }
  function toggleRegion(code: string) {
    const willUnselect = regionSel.indexOf(code) >= 0;
    setFilters((s) => toggleRegionSel(s, code, regionGroups));
    setExpandedRegion(willUnselect ? null : code);
  }
  function toggleProvince(code: string) { setFilters((s) => toggleProvinceSel(s, code)); }
  function dropMain(code: string) {
    setFilters((s) => removeMain(s, code, prefs));
    setExpandedMains((prev) => prev.filter((c) => c !== code));
  }
  function dropSub(code: string) { setFilters((s) => removeSub(s, code)); }
  function dropRegion(code: string) {
    setFilters((s) => removeRegion(s, code, regionGroups));
    setExpandedRegion((cur) => (cur === code ? null : cur));
  }
  function dropProvince(code: string) { setFilters((s) => removeProvince(s, code)); }
  function clearAll() {
    setFilters(clearFilters());
    setExpandedMains([]);
    setExpandedRegion(null);
  }
  const activeFilterCount = countFilters(filters);

  return (
    <>
      {/* 筛选 */}
      <div className="mt-2">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setFiltersOpen((v) => !v)}
            aria-expanded={filtersOpen}
            className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-gray-200 bg-white px-2.5 py-1 text-[11.5px] font-medium text-gray-600 transition hover:border-glaze hover:text-glaze"
          >
            {t('web_filter_title')}
            {activeFilterCount > 0 ? (
              <span className="rounded-full bg-glaze px-1.5 py-0.5 text-[10px] font-semibold text-white">{activeFilterCount}</span>
            ) : null}
            <span aria-hidden="true" className={'transition-transform ' + (filtersOpen ? 'rotate-180' : '')}>
              ▾
            </span>
          </button>

          <div className="ms-auto flex items-center gap-1.5">
            {activeFilterCount > 0 ? (
              <button
                type="button"
                onClick={clearAll}
                className="shrink-0 rounded-full border border-red-200 bg-red-50 px-2.5 py-1 text-[11px] font-medium text-red-600 transition hover:bg-red-100"
              >
                ✕ {t('clear_all')}
              </button>
            ) : null}

            {/* 手机端地图入口：桌面地图常驻右栏，不需要这个按钮 */}
            <button
              type="button"
              onClick={onOpenMap}
              aria-label={t('home_map_view')}
              className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-glaze/45 bg-glaze/[0.07] px-3 py-1.5 text-xs font-semibold text-glaze transition hover:bg-glaze hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-glaze/40 lg:hidden"
            >
              <MapIcon className="h-3.5 w-3.5" strokeWidth={1.8} aria-hidden="true" />
              <span>{t('home_map_view')}</span>
            </button>
          </div>
        </div>

        {/* 已选条件：任何一条都能被看见、被单独取消（含被手风琴隐藏的二级标签） */}
        {activeFilterCount > 0 ? (
          <ul className="mt-2 flex flex-wrap gap-1.5">
            {mainSel.map((code) => {
              const n = subsOfMainSel(code).length;
              return (
                <li key={'m-' + code}>
                  <button
                    type="button"
                    onClick={() => dropMain(code)}
                    className="inline-flex items-center gap-1 rounded-full bg-glaze/10 px-2.5 py-1 text-[11px] font-medium text-glaze transition hover:bg-glaze/20"
                  >
                    {prefByCode[code]?.label || code}
                    {n > 0 ? (
                      <span className="rounded-full bg-glaze/20 px-1.5 text-[10px] font-semibold leading-4">{n}</span>
                    ) : null}
                    <span aria-hidden="true">✕</span>
                  </button>
                </li>
              );
            })}
            {subSel.map((code) => (
              <li key={'s-' + code}>
                <button
                  type="button"
                  onClick={() => dropSub(code)}
                  className="inline-flex items-center gap-1 rounded-full bg-glaze/10 px-2.5 py-1 text-[11px] font-medium text-glaze transition hover:bg-glaze/20"
                >
                  {/* 树形：Culture › Opera（父类只是为了看清楚归属，✕ 只删二级） */}
                  {mainOfSub(code) ? (
                    <>
                      <span className="text-glaze/60">{mainOfSub(code)!.label}</span>
                      <span aria-hidden="true" className="text-glaze/40 rtl:rotate-180">
                        ›
                      </span>
                    </>
                  ) : null}
                  <span>{subLabelOf(code)}</span>
                  <span aria-hidden="true">✕</span>
                </button>
              </li>
            ))}
            {regionSel.map((code) => (
              <li key={'r-' + code}>
                <button
                  type="button"
                  onClick={() => dropRegion(code)}
                  className="inline-flex items-center gap-1 rounded-full bg-glaze/10 px-2.5 py-1 text-[11px] font-medium text-glaze transition hover:bg-glaze/20"
                >
                  {regionLabelOf(code)}
                  <span aria-hidden="true">✕</span>
                </button>
              </li>
            ))}
            {provSel.map((code) => (
              <li key={'p-' + code}>
                <button
                  type="button"
                  onClick={() => dropProvince(code)}
                  className="inline-flex items-center gap-1 rounded-full bg-glaze/10 px-2.5 py-1 text-[11px] font-medium text-glaze transition hover:bg-glaze/20"
                >
                  {provLabelOf(code)}
                  <span aria-hidden="true">✕</span>
                </button>
              </li>
            ))}
          </ul>
        ) : null}

        {filtersOpen ? (
          <div className="mt-2.5 space-y-3 rounded-2xl bg-white/70 p-3 ring-1 ring-black/[0.03]">
            <div>
              <h3 className="mb-1.5 text-[10.5px] font-semibold uppercase tracking-wide text-gray-400">
                {t('filter_pref_title')}
              </h3>
              <div className="-mx-3 flex gap-1.5 overflow-x-auto px-3 pb-1">
                {prefs.map((p) => {
                  const active = mainSel.indexOf(p.code) >= 0;
                  const open = expandedMains.indexOf(p.code) >= 0;
                  const nSel = subsOfMainSel(p.code).length;
                  return (
                    <div
                      key={p.code}
                      className={
                        'flex shrink-0 items-stretch overflow-hidden rounded-full border transition ' +
                        (active
                          ? 'border-glaze bg-glaze text-white shadow-sm'
                          : 'border-gray-300 bg-white text-gray-600 hover:border-glaze hover:text-glaze')
                      }
                    >
                      <button
                        type="button"
                        onClick={() => toggleMain(p.code)}
                        aria-pressed={active}
                        className="whitespace-nowrap px-3 py-1 text-xs leading-snug"
                      >
                        {p.label}
                        {nSel > 0 ? (
                          <span
                            className={
                              'ms-1 rounded-full px-1.5 text-[10px] font-semibold ' +
                              (active ? 'bg-white/20' : 'bg-glaze/10 text-glaze')
                            }
                          >
                            {nSel}
                          </span>
                        ) : null}
                      </button>
                      {p.subs.length > 0 ? (
                        <button
                          type="button"
                          onClick={() => toggleExpandMain(p.code)}
                          aria-expanded={open}
                          aria-label={p.label}
                          className={
                            'border-s px-1.5 text-[10px] transition ' +
                            (active ? 'border-white/25 text-white/80 hover:bg-white/10' : 'border-gray-200 text-gray-400 hover:text-glaze')
                          }
                        >
                          <span aria-hidden="true" className={'inline-block transition-transform ' + (open ? 'rotate-180' : '')}>
                            ▾
                          </span>
                        </button>
                      ) : null}
                    </div>
                  );
                })}
              </div>

              {/* 可同时展开多个主类：多选时各自二级都看得见、都能勾 */}
              {expandedGroups.map((p) => (
                <div
                  key={p.code}
                  className="mt-1.5 flex flex-wrap items-center gap-1.5 border-s-2 border-glaze/20 ps-2.5"
                >
                  <span className="me-0.5 shrink-0 text-[10px] font-semibold uppercase tracking-wide text-gray-400">
                    {p.label}
                  </span>
                  {p.subs.map((s) => (
                    <button
                      key={s.code}
                      type="button"
                      onClick={() => toggleSub(s.code)}
                      aria-pressed={subSel.indexOf(s.code) >= 0}
                      className={
                        'shrink-0 rounded-full border px-2.5 py-0.5 text-[11px] transition ' +
                        (subSel.indexOf(s.code) >= 0
                          ? 'border-glaze bg-glaze/10 font-medium text-glaze'
                          : 'border-gray-200 bg-white text-gray-500 hover:border-glaze/50 hover:text-glaze')
                      }
                    >
                      {s.label}
                    </button>
                  ))}
                </div>
              ))}
            </div>

            <div>
              <h3 className="mb-1.5 text-[10.5px] font-semibold uppercase tracking-wide text-gray-400">
                {t('filter_geo_title')}
              </h3>
              <div className="-mx-3 flex gap-1.5 overflow-x-auto px-3 pb-1">
                {regionGroups.map((g) => {
                  const active = regionSel.indexOf(g.code) >= 0;
                  return (
                    <button
                      key={g.code}
                      type="button"
                      onClick={() => toggleRegion(g.code)}
                      aria-pressed={active}
                      className={chip(active)}
                    >
                      {g.label}
                    </button>
                  );
                })}
              </div>
              {expandedGroup ? (
                <div className="mt-1.5 flex flex-wrap gap-1.5 border-s-2 border-glaze/20 ps-2.5">
                  {expandedGroup.provinces.map((p) => (
                    <button
                      key={p.code}
                      type="button"
                      onClick={() => toggleProvince(p.code)}
                      aria-pressed={provSel.indexOf(p.code) >= 0}
                      className={
                        'shrink-0 rounded-full border px-2.5 py-0.5 text-[11px] transition ' +
                        (provSel.indexOf(p.code) >= 0
                          ? 'border-glaze bg-glaze/10 font-medium text-glaze'
                          : 'border-gray-200 bg-white text-gray-500 hover:border-glaze/50 hover:text-glaze')
                      }
                    >
                      {p.label}
                    </button>
                  ))}
                </div>
              ) : null}
            </div>
          </div>
        ) : null}
      </div>
    </>
  );
}