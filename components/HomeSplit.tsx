'use client';

// components/HomeSplit.tsx —— 首页「列表优先」布局（2026-12 重构）
//
// 结构：
//   · 全断点统一：单列列表（max-w-5xl 居中），**不再有桌面左右分栏**。
//     GA 数据显示桌面分栏（带巨大地图）跳出率 69%，移动端纯列表仅 35% —— 桌面对齐移动端体验。
//   · 地图默认完全不挂载（不只 display:none）：只有点「View Map」后才 mount HomeMap，
//     关掉后卸载，首屏省掉 ECharts + 134KB GeoJSON。
//   · 地图以弹窗呈现：移动端 h-[80dvh] 底部抽屉，桌面 lg 80vw×80vh 居中 Modal；
//     点城市 → 关弹窗 → 延迟 focus 列表滚动定位（body overflow 解锁后再滚）。
//
// 联动（第三步）：
//   activeCity —— 仅高亮（卡片 hover / 地图 hover 都会写）
//   focus      —— 「请把列表滚到这个城市」，只由地图点选产生（带 nonce，可重复点同一城）
//   两者分开，避免鼠标划过卡片时列表被反复滚动。

import { useEffect, useMemo, useRef, useState } from 'react';
import Image from 'next/image';
import { useTranslations } from 'next-intl';
import { Map as MapIcon, X } from 'lucide-react';
import { useCheckins, cityIdOf } from '@/lib/checkins';
import ExplorePanel from './ExplorePanel';
import StampsPanel from './StampsPanel';
import FilterBar from './FilterBar';
import { EMPTY_FILTERS, type FilterState } from '@/lib/home-filters';
import { usePoiSearch, type SearchEntry } from '@/lib/poi-search';
import type { SortType } from '@/lib/sort-utils';
import TrophyShowcase from './TrophyShowcase';
import HomeMap from './HomeMap';
import { ExploreIcon, StampsIcon, SearchIcon } from './HomeIcons';
import type { HomeCard, StampItemIndex } from './types';

type TabId = 'explore' | 'stamps';

interface Pref {
  code: string;
  label: string;
  subs: { code: string; label: string }[];
}

interface RegionGroup {
  code: string;
  label: string;
  provinces: { code: string; label: string }[];
}

export default function HomeSplit({
  locale,
  routes,
  cityItems,
  prefs,
  regionGroups
}: {
  locale: string;
  routes: HomeCard[];
  cityItems: StampItemIndex;
  prefs: Pref[];
  regionGroups: RegionGroup[];
}) {
  const t = useTranslations();
  const [tab, setTab] = useState<TabId>('explore');
  /** 两个 Tab 共用的搜索词：搜索框 DOM 在 HomeSplit 公共区，输入即驱动 Explore 过滤 / Stamps 快速打卡 */
  const [q, setQ] = useState('');
  /** 置顶筛选条件：FilterBar 是唯一 UI，这里存值供两个面板共用 */
  const [filters, setFilters] = useState<FilterState>(EMPTY_FILTERS);
  /** 双面板共享排序口径（默认与探索一致：编辑榜 → 综合分） */
  const [sort, setSort] = useState<SortType>('score');

  // POI 索引提到这一层：一次加载，两个面板共用（避免 StampsPanel 再拉一遍 Fuse + 索引）
  const poi = usePoiSearch();
  const [poiResults, setPoiResults] = useState<SearchEntry[]>([]);
  const poiQuery = q.trim();
  /** 命中 POI 的城市集合：搜索「故宫」时探索列表与打卡列表都并入北京/沈阳 */
  const poiCityIds = useMemo(() => {
    const s = new Set<string>();
    for (const e of poiResults) if (e.kind === 'poi') s.add(e.cityId);
    return s;
  }, [poiResults]);

  useEffect(() => {
    if (poiQuery.length < 2) {
      setPoiResults([]);
      return;
    }
    void poi.load();
  }, [poiQuery, poi.load]);

  useEffect(() => {
    if (!poi.ready || poiQuery.length < 2) return;
    setPoiResults(poi.search(poiQuery, 6));
  }, [poiQuery, poi.ready, poi.search]);

  const [activeCity, setActiveCity] = useState<string | null>(null);
  const [focus, setFocus] = useState<{ cityId: string; n: number } | null>(null);

  /**
   * 窄屏（<640）用短版占位符：完整文案带「（中文/拼音/英文）」在 390px 下必然截断，
   * 俄语/德语尤甚。桌面与平板仍显示完整版（含多语言提示）。
   */
  const [narrow, setNarrow] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia('(min-width: 640px)');
    const sync = () => setNarrow(!mq.matches);
    sync();
    mq.addEventListener('change', sync);
    return () => mq.removeEventListener('change', sync);
  }, []);

  /**
   * 地图弹窗（移动端底部抽屉 / 桌面居中 Modal）：首屏**不渲染** ECharts（省 134KB GeoJSON + 图表包）。
   * 只有点「View Map」后才挂载 HomeMap；sheetMounted 管挂载（退出动画后才卸载），
   * sheetOpen 管滑入/滑出 transform，两者分离才能两头都有过渡。
   */
  const [sheetMounted, setSheetMounted] = useState(false);
  const [sheetOpen, setSheetOpen] = useState(false);
  const sheetTimer = useRef<number | null>(null);
  /** 地图点选后暂存的定位目标：等弹窗真正卸载、body 解锁后再发 focus */
  const pendingFocusCity = useRef<string | null>(null);

  const openMapSheet = () => {
    if (sheetTimer.current) window.clearTimeout(sheetTimer.current);
    setSheetMounted(true);
    // 双 rAF：先让 translate-y-full 真正画一帧，再加 translate-y-0，才有滑入动画
    requestAnimationFrame(() => requestAnimationFrame(() => setSheetOpen(true)));
  };

  const closeMapSheet = () => {
    setSheetOpen(false);
    if (sheetTimer.current) window.clearTimeout(sheetTimer.current);
    sheetTimer.current = window.setTimeout(() => setSheetMounted(false), 320);
  };

  useEffect(
    () => () => {
      if (sheetTimer.current) window.clearTimeout(sheetTimer.current);
    },
    []
  );

  // Sheet 打开时锁住背景滚动；Esc 关闭
  useEffect(() => {
    if (!sheetMounted) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeMapSheet();
    };
    document.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prev;
      document.removeEventListener('keydown', onKey);
    };
  }, [sheetMounted]); // eslint-disable-line react-hooks/exhaustive-deps

  // 弹窗卸载后才发定位请求：固定 360ms 定时器在大列表重渲染时可能早于 body 解锁，
  // scrollIntoView 会在 overflow:hidden 下静默失效（实测固定延时漏滚）。
  useEffect(() => {
    if (sheetMounted || !pendingFocusCity.current) return;
    const cityId = pendingFocusCity.current;
    pendingFocusCity.current = null;
    requestAnimationFrame(() => setFocus((f) => ({ cityId, n: (f?.n || 0) + 1 })));
  }, [sheetMounted]);

  const checkins = useCheckins();
  const checkedCityIds = useMemo(() => {
    const set = new Set<string>();
    checkins.forEach((c) => {
      const id = cityIdOf(c);
      if (id) set.add(id);
    });
    return set;
  }, [checkins]);

  /** 地图点选：点亮城市 + 关弹窗；滚动定位交给上面的「卸载后」effect，确保 body 已解锁 */
  function selectFromMap(cityId: string) {
    setActiveCity(cityId);
    pendingFocusCity.current = cityId;
    closeMapSheet();
  }

  // 全局搜索合并：Header 图标 / Cmd+K 在首页把焦点交给左侧搜索框
  // （可能在「打卡与足迹」Tab 下，先切回探索 Tab，等一帧再聚焦，避免落到 hidden 面板里）
  useEffect(() => {
    const onFocusSearch = () => {
      // 搜索框已提升为两 Tab 共用，无需再切回探索页；在当前 Tab 直接聚焦即可
      window.setTimeout(() => {
        const el = document.getElementById('home-search-input') as HTMLInputElement | null;
        if (!el) return;
        el.scrollIntoView({ block: 'center', behavior: 'smooth' });
        el.focus({ preventScroll: true });
      }, 60);
    };
    window.addEventListener('tt-focus-home-search', onFocusSearch);
    return () => window.removeEventListener('tt-focus-home-search', onFocusSearch);
  }, []);

  // 图标用线性 SVG（不用 Emoji）：字形/颜色/基线跨平台一致，颜色随 `text-*` 走
  const TABS: { id: TabId; Icon: typeof ExploreIcon; label: string }[] = [
    { id: 'explore', Icon: ExploreIcon, label: t('home_tab_explore') },
    { id: 'stamps', Icon: StampsIcon, label: t('home_tab_stamps') }
  ];

  return (
    <div className="relative flex flex-col">
      {/* ── 全宽 Hero：横跨左右（面板 + 地图），桌面 260px / 移动 180px ──
          黄山云海图 object-cover + 黑色渐变遮罩，正中放唯一 H1 Slogan + 副标题。
          图在导航下方（body 已 pt-14/pt-16），因此这里从 0 起算即可。 */}
      <div className="relative h-[180px] w-full shrink-0 overflow-hidden bg-glaze sm:h-[220px] lg:h-[260px]">
        <Image
          src="/huangshan-cloudsea.jpg"
          alt={t('home_banner_alt')}
          fill
          priority
          sizes="100vw"
          className="object-cover object-center"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-black/50 via-black/25 to-black/60" aria-hidden="true" />
        <div className="relative flex h-full flex-col items-center justify-center px-4 text-center">
          <h1 className="font-serif-cn text-[26px] font-semibold leading-tight text-white drop-shadow-[0_2px_10px_rgba(0,0,0,0.55)] sm:text-4xl lg:text-[40px]">
            {t('app_slogan')}
          </h1>
          <p className="mt-1.5 text-xs font-medium tracking-wide text-white/85 drop-shadow sm:text-sm">
            {t('home_banner_tagline')}
          </p>
        </div>
      </div>

      {/* ── 应用区：全断点单列列表，不限高、不做左右分栏 ──
          桌面不再常驻地图（GA 跳出率 69% → 对齐移动端纯列表）；地图由「View Map」按钮按需开弹窗。 */}
      <div className="relative flex flex-col">
        <section className="min-w-0">
          {/* 内容列：限宽居中，避免超宽屏卡片被拉成一条长带；桌面卡片走两列网格 */}
          <div className="mx-auto w-full max-w-5xl px-4 pb-10 pt-3 sm:px-5">

          {/* 置顶搜索 + 筛选：双 Tab 共用，放在 Tab 上方。搜索框 Tab A 过滤城市+POI、Tab B 匹配城市；筛选器同时作用于探索列表与打卡城市列表。 */}
          <div className="relative mt-2.5">
            <span className="pointer-events-none absolute start-3 top-1/2 -translate-y-1/2 text-gray-400" aria-hidden="true">
              <SearchIcon className="h-4 w-4" />
            </span>
            <input
              id="home-search-input"
              type="search"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder={t(narrow ? 'web_search_placeholder_short' : 'web_search_placeholder')}
              aria-label={t('web_search_placeholder')}
              className="w-full rounded-full border border-gray-200 bg-white py-2 pe-8 ps-9 text-[13px] text-ink shadow-sm outline-none transition placeholder:text-[10px] placeholder:text-gray-400 focus:border-glaze focus:ring-4 focus:ring-glaze/15"
            />
            {q ? (
              <button
                type="button"
                onClick={() => setQ('')}
                aria-label={t('item_detail_close')}
                className="absolute end-1.5 top-1/2 -translate-y-1/2 rounded-full p-1 text-gray-400 transition hover:bg-gray-100 hover:text-ink"
              >
                <X className="h-3.5 w-3.5" strokeWidth={2} aria-hidden="true" />
              </button>
            ) : null}
          </div>

          {/* 桌面地图入口：移动端在 FilterBar / StampsPanel 已有按钮，这里只给 lg 显示。
              釉蓝实心 + 地图线性图标，搜索框下方第一眼可见；点击后才挂载 ECharts。 */}
          <button
            type="button"
            onClick={openMapSheet}
            aria-label={t('home_view_map')}
            aria-haspopup="dialog"
            className="mt-2.5 hidden w-full items-center justify-center gap-2 rounded-xl bg-glaze px-4 py-2.5 text-[13px] font-bold text-gold shadow-[0_5px_14px_rgba(43,91,132,0.26)] transition duration-200 hover:-translate-y-0.5 hover:bg-glaze-dark hover:shadow-[0_8px_20px_rgba(43,91,132,0.34)] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-gold/40 active:translate-y-0 lg:inline-flex"
          >
            <MapIcon className="h-4 w-4" strokeWidth={1.9} aria-hidden="true" />
            <span>{t('home_view_map')}</span>
          </button>

          <FilterBar
            prefs={prefs}
            regionGroups={regionGroups}
            onChange={setFilters}
            onOpenMap={openMapSheet}
          />

          {/* 双 Tab 分段控件 */}
          <div
            role="tablist"
            aria-label={t('app_name')}
            className="mt-1 flex gap-1 rounded-full bg-black/[0.045] p-1"
          >
            {TABS.map((item) => {
              const selected = tab === item.id;
              return (
                <button
                  key={item.id}
                  role="tab"
                  id={`home-tab-${item.id}`}
                  aria-selected={selected}
                  aria-controls={`home-panel-${item.id}`}
                  tabIndex={selected ? 0 : -1}
                  onClick={() => {
                    setTab(item.id);
                    // 切 Tab 时清掉地图上的高亮：另一个 Tab 的列表里未必有这座城市，留着会出现孤立的城市标签
                    setActiveCity(null);
                  }}
                  onKeyDown={(e) => {
                    if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
                    e.preventDefault();
                    setTab(item.id === 'explore' ? 'stamps' : 'explore');
                    setActiveCity(null);
                  }}
                  className={
                    'group flex min-w-0 flex-1 items-center justify-center gap-1.5 rounded-full px-2 py-2 text-xs font-semibold transition sm:text-[13px] ' +
                    (selected
                      ? 'bg-white text-ink shadow-[0_1px_4px_rgba(0,0,0,0.08)]'
                      : 'text-gray-500 hover:text-glaze')
                  }
                >
                  <item.Icon
                    aria-hidden="true"
                    className={
                      'h-4 w-4 transition-colors ' +
                      (selected ? 'text-glaze' : 'text-stone-400 group-hover:text-glaze/70')
                    }
                  />
                  <span className="truncate">{item.label}</span>
                </button>
              );
            })}
          </div>

          {/* 战利品橱窗：未解锁勋章的滚动横幅，点进收集挑战页 */}
          <TrophyShowcase locale={locale} />

          {/* 两个面板常驻、只切 hidden：切走再切回时搜索/筛选/滚动位置都还在 */}
          <div
            role="tabpanel"
            id="home-panel-explore"
            aria-labelledby="home-tab-explore"
            hidden={tab !== 'explore'}
          >
            <ExplorePanel
              routes={routes}
              prefs={prefs}
              regionGroups={regionGroups}
              locale={locale}
              q={q}
              onQueryChange={setQ}
              filters={filters}
              onFiltersChange={setFilters}
              poiResults={poiResults}
              poiReady={poi.ready}
              poiCityIds={poiCityIds}
              sort={sort}
              onSortChange={setSort}
              activeCity={activeCity}
              focus={focus}
              onActivateCity={setActiveCity}
              onOpenMap={openMapSheet}
            />
          </div>

          <div
            role="tabpanel"
            id="home-panel-stamps"
            aria-labelledby="home-tab-stamps"
            hidden={tab !== 'stamps'}
          >
            <StampsPanel
              routes={routes}
              cityItems={cityItems}
              checkins={checkins}
              locale={locale}
              q={q}
              onQueryChange={setQ}
              filters={filters}
              onFiltersChange={setFilters}
              prefs={prefs}
              poiCityIds={poiCityIds}
              sort={sort}
              onSortChange={setSort}
              focus={focus}
              onOpenMap={openMapSheet}
            />
          </div>
        </div>
      </section>

      {/* ── 地图弹窗：移动端底部抽屉 / 桌面居中 Modal，只在点「View Map」后才挂载。
          z-1150 压住问 AI 悬浮球（1100），但仍低于全局 Toast（1300）── */}
      {sheetMounted ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={t('home_map_label')}
          className="fixed inset-0 z-[1150]"
        >
          <button
            type="button"
            aria-label={t('item_detail_close')}
            onClick={closeMapSheet}
            className={
              'absolute inset-0 h-full w-full cursor-default bg-black/45 transition-opacity duration-300 ' +
              (sheetOpen ? 'opacity-100' : 'opacity-0')
            }
          />
          <div
            className={
              'absolute inset-x-0 bottom-0 flex h-[80dvh] flex-col overflow-hidden rounded-t-3xl bg-[#F6F4EF] shadow-[0_-8px_30px_rgba(23,43,63,0.2)] transition-[transform,opacity] duration-300 ease-out ' +
              // 桌面：80vw × 80vh 居中 Modal（覆盖上面的移动端抽屉尺寸）
              'lg:inset-0 lg:m-auto lg:h-[80vh] lg:w-[80vw] lg:max-w-[1200px] lg:rounded-3xl lg:border lg:border-black/5 lg:shadow-[0_24px_70px_rgba(11,31,46,0.32)] ' +
              (sheetOpen
                ? 'translate-y-0 opacity-100 lg:scale-100'
                : 'translate-y-full opacity-0 lg:translate-y-0 lg:scale-[0.97]')
            }
          >
            <header className="flex shrink-0 items-center justify-between gap-3 border-b border-black/5 bg-white/85 px-4 py-3">
              <div className="min-w-0">
                <h2 className="truncate text-sm font-semibold text-ink">{t('home_map_label')}</h2>
                <p className="mt-0.5 truncate text-[11px] text-gray-500">{t('home_map_sheet_hint')}</p>
              </div>
              <button
                type="button"
                onClick={closeMapSheet}
                aria-label={t('item_detail_close')}
                className="shrink-0 rounded-full p-2 text-gray-500 transition hover:bg-black/5 hover:text-ink"
              >
                <X className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
              </button>
            </header>
            <div className="min-h-0 flex-1">
              <HomeMap
                routes={routes}
                tab={tab}
                activeCity={activeCity}
                checkedCityIds={checkedCityIds}
                onSelectCity={selectFromMap}
                roam
              />
            </div>
          </div>
        </div>
      ) : null}
      </div>
    </div>
  );
}
