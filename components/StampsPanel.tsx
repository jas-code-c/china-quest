'use client';

// components/StampsPanel.tsx —— Tab B（打卡与足迹）
//
// 结构：
//   ① 登录促活条（未登录 + 本地有打卡）
//   ② 进度卡：已点亮 X/110 + 百分比 + 进度条，右侧「记事本图标 + 打卡记录」入口（右侧抽屉）
//   ③ 排行榜入口（地图入口统一由 FilterBar 手机端 / HomeSplit 桌面端提供）
//   ④ 城市折叠卡列表：默认全量 110 城，受共享搜索 + 筛选器 + POI 命中控制；
//      点击原地展开该城条目，右侧为精致打卡按钮。
//   ⑤ 历史足迹抽屉：按时间倒序（不常驻页面底部，避免被 110 城淹没）。
//
// 联动口径（与探索 Tab 完全一致，2026-11 全链路拉齐）：
//   · 过滤：`matchFilters` + 城市名/拼音 + **命中 POI 的城市**（poiCityIds 由 HomeSplit 下发）。
//   · 排序：同一份 `sortCities`（lib/sort-utils），默认编辑榜 → 综合分，**绝不把已打卡的排前面**。
//   · 搜索/筛选生效且命中 ≤8 城时自动全部展开；地图点选时定位并展开该城（被过滤挡住则先清条件）。
//   · 打卡满 100% 触发城市大师弹窗（与详情页同一套 `tt_badge_seen_<cityId>` 去重）。

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import Image from 'next/image';
import Link from 'next/link';
import { useLocale, useTranslations } from 'next-intl';
import { CloudUpload, X, ChevronDown, Notebook } from 'lucide-react';
import ItemTypeIcon from './ItemTypeIcon';
import { useAuthUser } from '@/lib/cloudbase';
import { cityIdOf, toggleCheckin, getCheckins, type Checkin } from '@/lib/checkins';
import { rankMessage, reportGuestScore } from '@/lib/anonymous-rank';
import { showToast } from '@/lib/toast';
import { gradientOf, proxiedImageOf } from '@/lib/city-images';
import {
  EMPTY_FILTERS,
  countFilters,
  matchFilters,
  type FilterState,
  type PrefLike
} from '@/lib/home-filters';
import { sortCities, type SortType } from '@/lib/sort-utils';
import { claimCityBadge, milestoneOf } from '@/lib/city-badge-trigger';
import { scrollIntoCenter } from '@/lib/scroll';
import { TrophyIcon } from './NavIcons';
import CityBadgeModal from './CityBadgeModal';
import type { HomeCard, StampItem } from './types';

/**
 * 轻量打卡圈：110 城 × ~13 条 ≈ 1300 个实例，不能每个都跑 useCheckins/useAuthUser。
 * 订阅提到 StampsPanel 顶层，这里只接收 checked 与回调。
 */
function QuickCheckButton({
  checked,
  label,
  onToggle
}: {
  checked: boolean;
  label: string;
  onToggle: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-label={label}
      title={label}
      dir="ltr"
      className={
        'flex h-5 w-5 shrink-0 items-center justify-center rounded-full transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-glaze/40 ' +
        (checked ? 'text-glaze' : 'text-stone-300 hover:bg-glaze/[0.07] hover:text-glaze')
      }
    >
      <svg viewBox="0 0 24 24" className="h-full w-full" aria-hidden="true">
        {checked ? (
          <>
            <circle cx="12" cy="12" r="10" fill="currentColor" />
            <path d="M7.4 12.4l3.1 3.1 6.2-6.6" fill="none" stroke="#fff" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
          </>
        ) : (
          <circle cx="12" cy="12" r="9.2" fill="none" stroke="currentColor" strokeWidth="1.7" />
        )}
      </svg>
    </button>
  );
}

/** 打卡条目按类型分组的展示顺序（与详情页分组一致） */
const QUICK_GROUPS = ['attractions', 'food', 'culture', 'shopping', 'tech'] as const;

/** 类型 → 既有文案 key（这几条 17 语种都有，避免为一个分组标题再加 17 条新文案） */
const TYPE_LABEL: Record<string, string> = {
  attractions: 'attractions',
  food: 'food',
  culture: 'culture',
  shopping: 'shopping',
  tech: 'type_tech'
};

/** 自动展开上限：命中过多（如筛选「美食」80 城）时只展开首个，保持列表可扫读 */
const AUTO_EXPAND_MAX = 8;

function ymd(ts: number): string {
  if (!ts) return '';
  const d = new Date(ts);
  const p = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}

export default function StampsPanel({
  routes,
  checkins,
  locale,
  q,
  onQueryChange,
  filters,
  onFiltersChange,
  prefs,
  poiCityIds,
  sort,
  onSortChange,
  focus
}: {
  routes: HomeCard[];
  /** 服务端一次性下发的全城精简条目索引（展开零请求） */
  checkins: Checkin[];
  locale: string;
  /** 两 Tab 共用的共享搜索框输入 */
  q: string;
  onQueryChange: (v: string) => void;
  /** 置顶 FilterBar 的筛选条件（与探索 Tab 同一份） */
  filters: FilterState;
  onFiltersChange: (f: FilterState) => void;
  /** 偏好表（matchFilters 需要） */
  prefs: PrefLike[];
  /** 命中 POI 的城市集合（搜索「故宫」→ 北京/沈阳） */
  poiCityIds: Set<string>;
  /** 双面板共享排序口径 */
  sort: SortType;
  onSortChange: (s: SortType) => void;
  /** 地图点选产生的定位请求（nonce 递增） */
  focus: { cityId: string; n: number } | null;
}) {
  const t = useTranslations();
  const uiLocale = useLocale();
  const user = useAuthUser();

  // 按城市聚合已打卡数（route 与 city 一一对应）
  const checkedByCity = useMemo(() => {
    const m = new Map<string, number>();
    checkins.forEach((c) => {
      const id = cityIdOf(c);
      if (id) m.set(id, (m.get(id) || 0) + 1);
    });
    return m;
  }, [checkins]);

  // 城市列表：默认全量 110；搜索（含 POI 命中城市）+ 筛选 + 统一排序
  const cityList = useMemo(() => {
    const kw = q.trim().toLowerCase();
    const hit = routes.filter((r) => {
      if (
        !matchFilters(
          { tags: r.tags, subTags: r.subTags, region: r.region, province: r.province },
          filters,
          prefs
        )
      ) {
        return false;
      }
      if (!kw) return true;
      const nameHit = [r.city, r.cityZh, r.cityEn, r.pinyin, r.id, r.cityId].some((f) =>
        String(f || '').toLowerCase().includes(kw)
      );
      // 城市名命中 OR 该城有 POI（景点/美食/文化）命中
      return nameHit || poiCityIds.has(r.cityId) || poiCityIds.has(r.id);
    });
    return sortCities(hit, sort);
  }, [routes, q, filters, prefs, poiCityIds, sort]);

  // 多城手风琴：Set 支持「搜索命中多城时全部展开」
  const [expanded, setExpanded] = useState<Set<string>>(new Set());
  const cityRefs = useRef<Record<string, HTMLLIElement | null>>({});
  /** 地图点选/显式定位的优先展开目标：清条件会连续触发自动展开逻辑，必须让它短期让位 */
  const pinnedRef = useRef<{ id: string; at: number } | null>(null);
  const filterKey = JSON.stringify(filters);
  const poiKey = useMemo(() => [...poiCityIds].sort().join(','), [poiCityIds]);

  // 搜索/筛选生效时自动展开命中城市（≤ AUTO_EXPAND_MAX 全展开，过多只展开第一个）
  useEffect(() => {
    // 地图点选优先：q 与 poiKey 会先后各触发一次，1.5s 内都保留该城，避免被「无条件→清空」覆盖
    const pin = pinnedRef.current;
    if (pin && Date.now() - pin.at < 1500) {
      setExpanded(new Set([pin.id]));
      return;
    }
    pinnedRef.current = null;
    const hasCond = !!q.trim() || countFilters(filters) > 0 || !!poiKey;
    if (!hasCond) {
      setExpanded(new Set());
      return;
    }
    if (!cityList.length) {
      setExpanded(new Set());
      return;
    }
    if (cityList.length <= AUTO_EXPAND_MAX) {
      setExpanded(new Set(cityList.map((c) => c.id)));
    } else {
      setExpanded(new Set([cityList[0].id]));
    }
    // 仅在条件变化时重判，用户手动收起不会被反向打开
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [q, filterKey, poiKey]);

  // 地图点选：定位 + 展开；若被搜索/筛选挡住，先清条件再定位
  const focusN = focus?.n ?? 0;
  useEffect(() => {
    if (!focus) return;
    const { cityId } = focus;
    const hit = cityList.find((c) => c.cityId === cityId || c.id === cityId);
    const target = hit || routes.find((c) => c.cityId === cityId || c.id === cityId);
    if (!target) return;

    if (!hit) {
      // 条件挡住了目标城市：清空搜索与筛选，全量列表渲染后再定位
      onQueryChange('');
      onFiltersChange(EMPTY_FILTERS);
    }
    pinnedRef.current = { id: target.id, at: Date.now() };
    setExpanded(new Set([target.id]));
    window.setTimeout(() => scrollIntoCenter(cityRefs.current[target.id] || null), 160);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [focusN]);

  // 条目明细只在用户展开某城时按需拉取，绝不随首页 RSC 一次性下发 110 城全量数据
  const [loadedItems, setLoadedItems] = useState<Record<string, StampItem[]>>({});
  const loadingRef = useRef<Set<string>>(new Set());
  const ensureItems = useCallback(
    async (routeId: string) => {
      if (loadedItems[routeId] || loadingRef.current.has(routeId)) return;
      loadingRef.current.add(routeId);
      try {
        const res = await fetch(`/api/city-items?routeId=${encodeURIComponent(routeId)}&locale=${encodeURIComponent(locale)}`);
        const data = await res.json().catch(() => ({}));
        setLoadedItems((prev) => ({ ...prev, [routeId]: Array.isArray(data.items) ? data.items : [] }));
      } catch {
        setLoadedItems((prev) => ({ ...prev, [routeId]: [] }));
      } finally {
        loadingRef.current.delete(routeId);
      }
    },
    [loadedItems, locale]
  );
  const byTypeIndex = useMemo(() => {
    const index: Record<string, Record<string, StampItem[]>> = {};
    for (const [id, list] of Object.entries(loadedItems)) {
      const byType: Record<string, StampItem[]> = {};
      for (const it of list) (byType[it.type] ||= []).push(it);
      index[id] = byType;
    }
    return index;
  }, [loadedItems]);

  const checkedKeys = useMemo(() => new Set(checkins.map((c) => c.itemKey)), [checkins]);

  /** 打卡动作与 CheckinButton 同口径，但订阅提到面板顶层（1300 个轻量按钮不各跑 hook） */
  function quickToggle(r: HomeCard, it: StampItem) {
    const item = { id: `${r.id}|${it.key}`, itemKey: it.key, type: it.type };
    const checked = checkedKeys.has(it.key);
    // 访客模式：未登录也直接写本地；首次打卡只出轻提示
    const firstGuestCheckin = !user && !checked && checkins.length === 0;
    const now = toggleCheckin(item);
    const cityId = r.cityId || cityIdOf(item as any) || r.id;
    window.dispatchEvent(
      new CustomEvent('tt-checkin-user', {
        detail: { cityId, itemKey: it.key, type: it.type, checked: now, checkedAt: Date.now() }
      })
    );
    if (now) {
      const total = r.total || loadedItems[r.id]?.length || 0;
      const done = (checkedByCity.get(cityId) || 0) + 1;
      if (firstGuestCheckin) {
        showToast(t('guest_first_checkin_toast'), 4200, {
          label: t('guest_signin_short'),
          event: 'tt-open-signin'
        });
      } else {
        showToast(t('checkin_success', { a: done, b: total }));
      }
      if (!user && total > 0 && done >= total) {
        window.dispatchEvent(
          new CustomEvent('tt-open-badge-lock', {
            detail: {
              cityId,
              cityName: t(`route_${cityId}_city` as any) || r.city,
              message: t('guest_master_signin_msg')
            }
          })
        );
      }
      void reportGuestScore(getCheckins()).then((info) => {
        if (info && Number.isFinite(info.percentile)) {
          showToast(rankMessage(t, info), 5000);
        }
      });
    }
  }

  /** 等 useAuthUser 的 effect 把缓存登录态读出来再判断，避免已登录用户闪一下提醒 */
  const [authChecked, setAuthChecked] = useState(false);
  useEffect(() => setAuthChecked(true), []);

  const total = routes.length;
  const litCount = useMemo(
    () => routes.filter((r) => checkedByCity.has(r.cityId)).length,
    [routes, checkedByCity]
  );
  const pct = total ? Math.round((litCount / total) * 100) : 0;

  /** 时间轴：按打卡时间倒序 */
  const timeline = useMemo(
    () => [...checkins].sort((a, b) => (b.checkedAt || 0) - (a.checkedAt || 0)),
    [checkins]
  );

  const tierOf = (r: HomeCard, count: number) =>
    r.total > 0 && count >= r.total ? 'mastered' : count > 0 ? 'explored' : 'locked';

  // ── 城市大师徽章：首次打卡（1★）与全部打卡（3★）各弹一次，与详情页共用去重键 ──
  const [badgeCity, setBadgeCity] = useState<HomeCard | null>(null);
  const [lastCheckin, setLastCheckin] = useState<{ cityId: string; n: number } | null>(null);
  useEffect(() => {
    const onUser = (e: Event) => {
      const d = (e as CustomEvent).detail as
        | { cityId?: string; itemKey?: string; checked?: boolean }
        | undefined;
      if (d?.checked === false) return; // 取消打卡不弹
      let cityId = d?.cityId || '';
      if (!cityId && d?.itemKey) cityId = d.itemKey.match(/^route_([a-z0-9]+)_/)?.[1] || '';
      if (cityId) setLastCheckin({ cityId, n: Date.now() });
    };
    window.addEventListener('tt-checkin-user', onUser);
    return () => window.removeEventListener('tt-checkin-user', onUser);
  }, []);

  useEffect(() => {
    if (!lastCheckin) return;
    const r = routes.find((x) => x.cityId === lastCheckin.cityId || x.id === lastCheckin.cityId);
    if (!r) return;
    const count = checkedByCity.get(r.cityId) || 0;
    const milestone = milestoneOf(count, r.total);
    if (!milestone) return;
    // 事件比 React 状态早一帧：首条打卡时这里可能还是 0，等 checkins 更新后本 effect 会重跑
    if (!claimCityBadge(r.cityId, milestone)) return;
    // 访客模式：徽章照常领取，但首次探索徽章不再弹庆祝 Modal；
    // 100% 大师徽章由 CheckinButton/quickToggle 的强制登录 Modal 承接。
    if (!user) return;
    setBadgeCity(r);
  }, [lastCheckin, checkedByCity, routes, user]);

  const badgeDate = useMemo(() => {
    if (!badgeCity) return '';
    let latest = 0;
    checkins.forEach((c) => {
      if (cityIdOf(c) === badgeCity.cityId) latest = Math.max(latest, c.checkedAt || 0);
    });
    return ymd(latest || Date.now());
  }, [badgeCity, checkins]);

  // ── 历史足迹抽屉：右侧滑出（RTL 自动镜像到左侧），Esc / 遮罩关闭 ──
  const [drawerMounted, setDrawerMounted] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const drawerTimer = useRef<number | null>(null);
  const openDrawer = () => {
    if (drawerTimer.current) window.clearTimeout(drawerTimer.current);
    setDrawerMounted(true);
    requestAnimationFrame(() => requestAnimationFrame(() => setDrawerOpen(true)));
  };
  const closeDrawer = () => {
    setDrawerOpen(false);
    if (drawerTimer.current) window.clearTimeout(drawerTimer.current);
    drawerTimer.current = window.setTimeout(() => setDrawerMounted(false), 300);
  };
  useEffect(() => {
    if (!drawerMounted) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeDrawer();
    };
    document.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prev;
      document.removeEventListener('keydown', onKey);
    };
  }, [drawerMounted]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(
    () => () => {
      if (drawerTimer.current) window.clearTimeout(drawerTimer.current);
    },
    []
  );

  const timelineBody =
    timeline.length === 0 ? (
      <div className="rounded-2xl border border-dashed border-[#E3D3A6] bg-[#FCFAF3] px-4 py-8 text-center">
        <svg
          width="132"
          height="96"
          viewBox="0 0 132 96"
          fill="none"
          aria-hidden="true"
          className="mx-auto text-[#D4A843]"
        >
          <rect x="10" y="10" width="112" height="76" rx="12" stroke="currentColor" strokeOpacity="0.4" strokeDasharray="5 5" />
          <path d="M24 68c14-6 18-24 32-26s18 16 32 8 8-22 20-24" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeDasharray="4 5" />
          <circle cx="24" cy="68" r="3.4" fill="currentColor" />
          <path d="M96 18c0-5-4-8-8-8s-8 3-8 8c0 5.2 8 12 8 12s8-6.8 8-12Z" stroke="currentColor" strokeWidth="1.6" />
          <circle cx="88" cy="18" r="2.4" fill="currentColor" />
          <circle cx="46" cy="34" r="2.2" fill="currentColor" fillOpacity="0.55" />
          <circle cx="64" cy="52" r="2.2" fill="currentColor" fillOpacity="0.55" />
        </svg>
        <p className="mt-3 font-serif-cn text-[15px] font-semibold leading-snug text-ink">{t('timeline_empty')}</p>
        <p className="mx-auto mt-1.5 max-w-[19rem] text-[12px] leading-relaxed text-gray-500">{t('home_empty_desc')}</p>
      </div>
    ) : (
      <ol className="relative space-y-0 border-s border-[#E3D3A6] ps-4 ms-2">
        {timeline.map((c, idx) => {
          const cid = cityIdOf(c);
          const cityName = cid ? t(`route_${cid}_city` as any) : cid || '';
          const itemName = t(c.itemKey as any);
          const name = itemName && itemName !== c.itemKey ? itemName : c.itemKey;
          return (
            <li key={`${c.id}-${idx}`} className="relative py-2">
              <span className="absolute -start-[21px] top-3 h-2.5 w-2.5 rounded-full border-2 border-white bg-gold shadow-sm" aria-hidden="true" />
              <p className="text-[11px] tabular-nums text-[#A89154]" dir="ltr">{ymd(c.checkedAt)}</p>
              <p className="mt-0.5 text-[12.5px] leading-snug text-ink">
                {t('timeline_entry', { city: cityName, item: name })}
              </p>
            </li>
          );
        })}
      </ol>
    );

  return (
    <div className="mt-2.5">
      {/* 未登录 + 本地有打卡：促活留存位 */}
      {authChecked && !user && checkins.length > 0 ? (
        <div className="mb-2.5 flex flex-wrap items-center gap-x-2.5 gap-y-2 rounded-xl border border-[#D4A843]/30 bg-[#D4A843]/10 px-3 py-2.5">
          <CloudUpload className="h-5 w-5 shrink-0 text-[#A87C24]" strokeWidth={1.8} aria-hidden="true" />
          <div className="min-w-0 flex-1">
            <p className="text-[12px] font-semibold leading-snug text-[#7A5B1E]">{t('stamps_sync_title')}</p>
            <p className="mt-0.5 text-[10.5px] leading-snug text-[#8A6A22]/85">{t('stamps_sync_sub')}</p>
          </div>
          <button
            type="button"
            onClick={() => window.dispatchEvent(new CustomEvent('tt-open-signin'))}
            className="shrink-0 rounded-full bg-glaze px-3.5 py-1.5 text-[11.5px] font-semibold text-white shadow-[0_2px_8px_rgba(43,91,132,0.28)] transition hover:bg-glaze-dark focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-glaze/40"
          >
            {t('stamps_sync_action')}
          </button>
        </div>
      ) : null}

      {/* 进度 + 历史足迹入口 */}
      <div className="rounded-2xl bg-white/80 p-3.5 ring-1 ring-black/[0.04]">
        <div className="flex items-center justify-between gap-2">
          <span className="min-w-0 truncate text-[12.5px] font-semibold text-ink">
            {t('home_unlocked', { a: litCount, b: total })}
          </span>
          <div className="flex shrink-0 items-center gap-2">
            <span className="text-[11px] font-semibold tabular-nums text-[#8A6A22]" dir="ltr">
              {pct}%
            </span>
            <button
              type="button"
              onClick={openDrawer}
              className="inline-flex items-center gap-1 rounded-full border border-[#E3D3A6] bg-[#FBF6E7] px-2.5 py-1 text-[11px] font-semibold text-[#8A6A22] transition hover:border-gold hover:bg-[#F7EFD8] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold/40"
            >
              <Notebook className="h-3.5 w-3.5" strokeWidth={1.8} aria-hidden="true" />
              {t('checkin_page_title')}
            </button>
          </div>
        </div>
        <div
          className="mt-2 h-2 w-full overflow-hidden rounded-full bg-[#EFE9DA]"
          role="progressbar"
          aria-valuemin={0}
          aria-valuemax={total}
          aria-valuenow={litCount}
        >
          <div
            className="h-full rounded-full bg-gradient-to-r from-[#C79B37] to-[#E7C572] transition-all duration-500"
            style={{ width: pct + '%' }}
          />
        </div>
      </div>

      {/* 排行榜入口 */}
      <Link
        href={`/${locale}/leaderboard`}
        className="mt-2.5 flex items-center justify-between gap-2 rounded-xl border border-[#E3D3A6] bg-[#FBF6E7] px-3.5 py-2.5 text-[12.5px] font-semibold text-[#8A6A22] transition hover:-translate-y-0.5 hover:border-gold hover:shadow-sm"
      >
        <span className="inline-flex items-center gap-1.5">
          <TrophyIcon className="h-4 w-4" />
          {t('home_view_leaderboard')}
        </span>
        <span aria-hidden="true" className="rtl:rotate-180">
          →
        </span>
      </Link>

      {/* 城市折叠打卡卡列表 */}
      <div className="mt-3.5">
        <div className="mb-1.5 flex items-center justify-between gap-2 px-1">
          <p className="text-[11px] font-semibold uppercase tracking-wide text-gray-400">
            {t('home_tab_stamps')}
          </p>
          <div className="flex shrink-0 items-center gap-2">
            <span className="text-[10.5px] tabular-nums text-gray-400" dir="ltr">
              {cityList.length}/{total}
            </span>
            {/* 与探索面板同一份 sortType：这里切换会同步影响两个 Tab */}
            <div className="flex items-center gap-0.5 rounded-full bg-black/[0.04] p-0.5">
              {(
                [
                  ['score', t('home_sort_score')],
                  ['az', t('home_sort_az')]
                ] as const
              ).map(([key, label]) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => onSortChange(key)}
                  aria-pressed={sort === key}
                  className={
                    'rounded-full px-1.5 py-0.5 text-[10px] font-medium transition ' +
                    (sort === key ? 'bg-white text-ink shadow-sm' : 'text-gray-500 hover:text-glaze')
                  }
                >
                  {label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {cityList.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-[#E3D3A6] bg-[#FCFAF3] px-4 py-8 text-center">
            <p className="text-[12.5px] text-gray-500">{t('stamps_no_city')}</p>
            {q.trim() || countFilters(filters) > 0 ? (
              <button
                type="button"
                onClick={() => {
                  onQueryChange('');
                  onFiltersChange(EMPTY_FILTERS);
                }}
                className="mt-3 rounded-full bg-glaze px-4 py-1.5 text-xs font-semibold text-white transition hover:opacity-90"
              >
                {t('clear_all')}
              </button>
            ) : null}
          </div>
        ) : (
          <ul className="space-y-1.5">
            {cityList.map((r) => {
              const count = checkedByCity.get(r.cityId) || 0;
              const ratio = r.total ? Math.round((count / r.total) * 100) : 0;
              const photo = proxiedImageOf(r.cityId);
              const isExpanded = expanded.has(r.id);
              return (
                <li
                  key={r.id}
                  ref={(el) => {
                    cityRefs.current[r.id] = el;
                  }}
                  data-city-id={r.cityId}
                >
                  <div
                    className={
                      'overflow-hidden rounded-2xl bg-white ring-1 transition ' +
                      (isExpanded ? 'ring-glaze/30 shadow-sm' : 'ring-black/5')
                    }
                  >
                    <button
                      type="button"
                      onClick={() => {
                        setExpanded((prev) => {
                          const n = new Set(prev);
                          if (n.has(r.id)) n.delete(r.id);
                          else n.add(r.id);
                          return n;
                        });
                        void ensureItems(r.id);
                      }}
                      aria-expanded={isExpanded}
                      className="flex w-full items-center gap-2.5 p-2.5 text-start transition hover:bg-black/[0.015] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-glaze/30"
                    >
                      {/* 城市缩略图 + 专属小徽章角标 */}
                      <span
                        className="relative h-11 w-11 shrink-0 overflow-hidden rounded-xl"
                        style={{ backgroundImage: gradientOf(r.cityId, r.region) }}
                        aria-hidden="true"
                      >
                        {photo ? (
                          <Image
                            src={photo}
                            alt=""
                            fill
                            sizes="44px"
                            loading="lazy"
                            className="object-cover"
                          />
                        ) : null}
                        <span className="absolute -bottom-0.5 -end-0.5 flex h-5 w-5 items-center justify-center rounded-full border border-white/80 bg-[#0B1F2E]/90 shadow-sm">
                          {/* 列表角标用轻量字形，避免 110 套巨型 SVG 内联进首屏 HTML */}
                          <span
                            aria-hidden="true"
                            className={
                              'text-[11px] leading-none ' +
                              (r.total > 0 && count >= r.total
                                ? 'text-gold tt-badge-unlocked'
                                : count > 0
                                  ? 'text-[#D4A843]'
                                  : 'text-white/45')
                            }
                          >
                            {r.total > 0 && count >= r.total ? '★' : count > 0 ? '✦' : '·'}
                          </span>
                        </span>
                      </span>

                      <span className="flex min-w-0 flex-1 flex-col">
                        <span className="truncate text-[13.5px] font-semibold text-ink">{r.city}</span>
                        <span className="mt-1 flex items-center gap-2">
                          <span className="h-1 w-16 shrink-0 overflow-hidden rounded-full bg-gray-100">
                            <span
                              className="block h-full rounded-full bg-glaze transition-all"
                              style={{ width: ratio + '%' }}
                            />
                          </span>
                          <span className="shrink-0 text-[10.5px] tabular-nums text-gray-400" dir="ltr">
                            {count}/{r.total}
                          </span>
                        </span>
                      </span>

                      <ChevronDown
                        className={
                          'h-4 w-4 shrink-0 text-gray-400 transition-transform duration-300 ' +
                          (isExpanded ? 'rotate-180 text-glaze' : '')
                        }
                        strokeWidth={2}
                        aria-hidden="true"
                      />
                    </button>

                    {/* 条目仅在展开时挂载，避免 1287 行隐藏 DOM 把首屏 HTML 撑大 */}
                    <div
                      aria-hidden={!isExpanded}
                      className={
                        'grid transition-[grid-template-rows,opacity] duration-300 ease-out ' +
                        (isExpanded
                          ? 'grid-rows-[1fr] opacity-100'
                          : 'grid-rows-[0fr] opacity-0 pointer-events-none')
                      }
                    >
                      <div className="overflow-hidden">
                        {isExpanded ? (
                        <div className="stamps-expand border-t border-black/[0.05] px-2.5 pb-2.5 pt-2">
                          {(loadedItems[r.id] || []).length ? (
                            <div className="no-scrollbar max-h-[320px] space-y-1 overflow-y-auto pe-1">
                              {QUICK_GROUPS.map((g) => {
                                const list = byTypeIndex[r.id]?.[g] || [];
                                if (!list.length) return null;
                                return (
                                  <div key={g}>
                                    <p className="px-1 pb-0.5 pt-1 text-[10px] font-semibold uppercase tracking-wide text-gray-400">
                                      {t(TYPE_LABEL[g] as any)}
                                    </p>
                                    <ul>
                                      {list.map((it) => (
                                        <li
                                          key={it.key}
                                          className="flex items-center gap-2 rounded-lg px-1 py-1 transition hover:bg-[#FBF8F0]"
                                        >
                                          <ItemTypeIcon type={it.type} size="sm" />
                                          <span className="min-w-0 flex-1 truncate text-[12px] text-ink">
                                            {it.name}
                                          </span>
                                          <QuickCheckButton
                                            checked={checkedKeys.has(it.key)}
                                            label={checkedKeys.has(it.key) ? t('web_checked') : t('web_checkin')}
                                            onToggle={() => quickToggle(r, it)}
                                          />
                                        </li>
                                      ))}
                                    </ul>
                                  </div>
                                );
                              })}
                            </div>
                          ) : (
                            <p className="py-2 text-[11px] text-gray-400">{t('stamps_no_city')}</p>
                          )}
                        </div>
                        ) : null}
                      </div>
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </div>

      {/* 历史足迹抽屉 */}
      {drawerMounted && typeof document !== 'undefined'
        ? createPortal(
            <div className="fixed inset-0 z-[1150]" role="dialog" aria-modal="true" aria-label={t('checkin_page_title')}>
              <button
                type="button"
                aria-label={t('item_detail_close')}
                onClick={closeDrawer}
                className={
                  'absolute inset-0 h-full w-full cursor-default bg-black/40 transition-opacity duration-300 ' +
                  (drawerOpen ? 'opacity-100' : 'opacity-0')
                }
              />
              <aside
                className={
                  'absolute inset-y-0 end-0 flex w-[min(92vw,400px)] flex-col bg-[#FBFAF6] shadow-[0_0_40px_rgba(23,43,63,0.25)] transition-transform duration-300 ease-out ' +
                  (drawerOpen ? 'translate-x-0' : 'translate-x-full rtl:-translate-x-full')
                }
              >
                <header className="flex shrink-0 items-center justify-between gap-3 border-b border-black/5 bg-white/85 px-4 py-3">
                  <div className="min-w-0">
                    <h2 className="flex items-center gap-1.5 text-sm font-semibold text-ink">
                      <Notebook className="h-4 w-4 text-[#A87C24]" strokeWidth={1.8} aria-hidden="true" />
                      {t('checkin_page_title')}
                    </h2>
                    <p className="mt-0.5 truncate text-[11px] text-gray-500">{t('checkin_page_subtitle')}</p>
                  </div>
                  <button
                    type="button"
                    onClick={closeDrawer}
                    aria-label={t('item_detail_close')}
                    className="shrink-0 rounded-full p-2 text-gray-500 transition hover:bg-black/5 hover:text-ink"
                  >
                    <X className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
                  </button>
                </header>
                <div className="min-h-0 flex-1 overflow-y-auto px-4 py-3">{timelineBody}</div>
              </aside>
            </div>,
            document.body
          )
        : null}

      {/* 城市大师徽章：打卡 Tab 内凑满 100% 时也弹（与详情页同一套组件与去重） */}
      {badgeCity ? (
        <CityBadgeModal
          open
          onClose={() => setBadgeCity(null)}
          cityId={badgeCity.cityId}
          cityEn={badgeCity.cityEn || badgeCity.city}
          cityLocal={badgeCity.city}
          date={badgeDate}
          checked={checkedByCity.get(badgeCity.cityId) || 0}
          entries={badgeCity.total}
        />
      ) : null}

      {/* 读屏补充 */}
      <p className="sr-only">{`${litCount}/${total} · ${uiLocale}`}</p>
    </div>
  );
}
