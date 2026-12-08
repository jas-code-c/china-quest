'use client';

// components/ExplorePanel.tsx —— Tab A（探索与计划）
//
// 顺序：搜索 → 主 CTA → 筛选（可折叠 + 已选条件 chips）→ 排序 → 卡片列表（12 + Load more）
//
// 筛选语义（2026-11 修正）：
//   · **所有偏好条件是并集（OR）**：命中任一所选主类 或 任一所选二级标签即通过。
//     旧实现里「某主类选了二级就不再按主类兜底」会造成 Culture+Nature 时结果不对称
//     （Culture 的二级被手风琴收起后看不见，却仍在生效），这是用户反馈「取消不掉/结果乱」的根因。
//   · 已选条件一律渲染成可点 × 的 chip（含被手风琴隐藏的二级标签），
//     所以任何一条筛选都能被看见、被单独取消。
//
// 卡片格式：`[天数] · [代表性标签] · [难度]`，例：`4 Days · Culture · Easy`。
// 代表性标签 = 该城 tags 里第一个能在偏好表里取到译文的 code（tags 本身按主次排序）。
//
// SEO：可见列表只渲染 12 张，底部放 `sr-only` 的 全量城市内链（用户点 Load more 可全部看到）。

import { useEffect, useMemo, useRef, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useTranslations } from 'next-intl';
import { CircleHelp, MapPin, X } from 'lucide-react';
import { gradientOf, proxiedImageOf } from '@/lib/city-images';
import { useCheckins, cityIdOf } from '@/lib/checkins';
import { scrollIntoCenter } from '@/lib/scroll';
import { SearchIcon } from './HomeIcons';
import { DIM_ICON } from './DimIcon';
import { DIM_STYLE } from '@/lib/dimension-style';
import { entryCity, entryLabel, type SearchEntry } from '@/lib/poi-search';
import { sortCities, type SortType } from '@/lib/sort-utils';
import type { Dim } from '@/lib/level';
import PlanTripModal from './PlanTripModal';
import TravelGuidesCard from './TravelGuidesCard';
import { clearFilters, countFilters, matchFilters, type FilterState } from '@/lib/home-filters';
import type { HomeCard } from './types';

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

const PAGE = 12;

export default function ExplorePanel({
  routes,
  prefs,
  regionGroups,
  locale,
  q,
  onQueryChange,
  filters,
  onFiltersChange,
  poiResults,
  poiReady,
  poiCityIds,
  sort,
  onSortChange,
  activeCity,
  focus,
  onActivateCity,
  onOpenMap
}: {
  routes: HomeCard[];
  prefs: Pref[];
  regionGroups: RegionGroup[];
  locale: string;
  /** 搜索词由 HomeSplit 的共享搜索框提供（两 Tab 共用同一个框） */
  q: string;
  onQueryChange: (v: string) => void;
  /** 置顶 FilterBar 的筛选条件（两 Tab 共用） */
  filters: FilterState;
  onFiltersChange: (f: FilterState) => void;
  /** POI 命中结果（由 HomeSplit 统一加载，两个面板共用） */
  poiResults: SearchEntry[];
  poiReady: boolean;
  /** 命中 POI 的城市集合：城市名命中 OR 该城有 POI 命中 */
  poiCityIds: Set<string>;
  /** 双面板共享排序口径 */
  sort: SortType;
  onSortChange: (s: SortType) => void;
  activeCity: string | null;
  /** 地图点选产生的定位请求（nonce 递增）；与 activeCity 分开，避免 hover 也触发滚动 */
  focus: { cityId: string; n: number } | null;
  onActivateCity: (cityId: string) => void;
  /** 移动端点开 Bottom Sheet 地图；桌面端不会渲染这个按钮 */
  onOpenMap: () => void;
}) {
  const t = useTranslations();
  const router = useRouter();
  const checkins = useCheckins();
  const itemRefs = useRef<Record<string, HTMLLIElement | null>>({});

  // POI 索引与排序由 HomeSplit 统一持有，两个面板共用（这里只消费 props）
  const poiQuery = q.trim();
  /** POI 索引尚未就绪：此时不能判定「没有符合兴趣的路线」，否则输入瞬间会误报空状态 */
  const poiPending = poiQuery.length >= 2 && !poiReady;
  // 筛选条件由置顶 FilterBar 持有，通过 props 传入（两 Tab 共用）
  const { mains: mainSel, subs: subSel, regions: regionSel, provs: provSel } = filters;
  const [visible, setVisible] = useState(PAGE);
  const [tplOpen, setTplOpen] = useState(false);
  const [ctaTip, setCtaTip] = useState(false);

  // 首次访问的 CTA 提示：只弹一次，localStorage 记录后永不再骚扰
  useEffect(() => {
    const KEY = 'travel_trace_cta_tip_shown';
    try {
      if (window.localStorage.getItem(KEY)) return;
    } catch {
      return;
    }
    const timer = window.setTimeout(() => {
      setCtaTip(true);
      try {
        window.localStorage.setItem(KEY, 'true');
      } catch {
        /* 隐私模式：本次会话只显示一次 */
      }
    }, 2600);
    return () => window.clearTimeout(timer);
  }, []);

  // 打卡数按城市聚合（route 与 city 一一对应，故不需要下发 15 个 itemKey）
  const checkedByCity = useMemo(() => {
    const m = new Map<string, number>();
    checkins.forEach((c) => {
      const id = cityIdOf(c);
      if (id) m.set(id, (m.get(id) || 0) + 1);
    });
    return m;
  }, [checkins]);


  // 模板弹窗：Esc 由 PlanTripModal 自己处理（弹窗内还有搜索框，键盘焦点在里面）

  const prefByCode = useMemo(() => {
    const m: Record<string, Pref> = {};
    prefs.forEach((p) => (m[p.code] = p));
    return m;
  }, [prefs]);

  // 标签反查（用于已选 chips）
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

  /** 卡片的代表性标签：tags 按主次排序，取第一个有译文的 */
  const tagOf = (r: HomeCard) => {
    for (const code of r.tags || []) {
      const label = prefByCode[code]?.label;
      if (label) return label;
    }
    return '';
  };

  const metaOf = (r: HomeCard) => [r.daysText, tagOf(r), r.difficulty].filter(Boolean).join(' · ');

  // 空状态/pending 里的「清空」：清父级 filters（FilterBar 自持 state 会随 onChange 同步）
  const clearAll = () => onFiltersChange(clearFilters());
  const activeFilterCount = countFilters(filters);

  const filtered = useMemo(() => {
    const query = q.trim().toLowerCase();

    const hit = routes.filter((r) => {
      // ① 偏好 + ② 地域：语义在 lib/home-filters 里（层级优先），可单测
      if (
        !matchFilters(
          { tags: r.tags, subTags: r.subTags, region: r.region, province: r.province },
          filters,
          prefs
        )
      ) {
        return false;
      }
      // ③ 关键词：城市名（中文 / 拼音 / 英文）命中，或该城有 POI（景点/美食/文化）命中
      if (!query) return true;
      const hay = [r.city, r.cityZh, r.cityEn, r.pinyin, r.name]
        .filter(Boolean)
        .map((s) => String(s).toLowerCase());
      if (hay.some((s) => s.indexOf(query) >= 0)) return true;
      return poiCityIds.has(r.cityId) || poiCityIds.has(r.id);
    });

    // 与打卡面板同一套排序（lib/sort-utils），避免两个 Tab 前 5 名不一致
    return sortCities(hit, sort);
  }, [routes, q, filters, sort, prefs, poiCityIds]);

  // 条件变化后回到第一页
  useEffect(() => {
    setVisible(PAGE);
  }, [q, mainSel, subSel, regionSel, provSel, sort]);

  const shown = filtered.slice(0, visible);

  // 地图点选 → 列表滚动定位（pending 二次确认：先清筛选/展开分页，等状态落定再滚）
  const [pending, setPending] = useState<string | null>(null);
  useEffect(() => {
    if (focus) setPending(focus.cityId);
  }, [focus]);

  useEffect(() => {
    if (!pending) return;
    const idx = filtered.findIndex((r) => r.cityId === pending);
    if (idx < 0) {
      if (activeFilterCount > 0 || q.trim()) {
        clearAll();
        onQueryChange('');
      }
      return;
    }
    if (idx >= visible) {
      setVisible(idx + 1);
      return;
    }
    scrollIntoCenter(itemRefs.current[filtered[idx].id]);
    setPending(null);
  }, [pending, filtered, visible, activeFilterCount, q]);

  // 与首页同一套排序（编辑榜 → 综合分），避免「首页北京第一、弹窗深圳第一」的割裂感
  const templates = useMemo(() => sortCities(routes, 'score').slice(0, 6), [routes]);

  return (
    <div className="mt-2.5">
      {/* 搜索 + 主 CTA 两行：搜索全宽，占位文字完整可见；分屏区已固定 800px，空间充足 */}
      <div className="flex flex-col gap-2">
        {/* POI 命中（美食 / 景点 / 文化）：与城市列表同一份索引，输入即出，点一条直达对应城市详情并高亮该条目 */}
        {poiQuery.length >= 2 && poiReady ? (
          <div className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm">
            <p className="flex items-center gap-1.5 border-b border-black/[0.05] px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.08em] text-gray-400">
              <MapPin size={12} strokeWidth={2} aria-hidden="true" />
              {t('search_poi_heading')}
            </p>
            {poiResults.length ? (
              <ul className="max-h-[232px] overflow-y-auto p-1">
                {poiResults.map((en) => {
                  const Icon = en.kind === 'city' ? MapPin : DIM_ICON[en.type as Dim] || MapPin;
                  return (
                    <li key={`${en.kind}-${en.id}`}>
                      <button
                        type="button"
                        onClick={() =>
                          router.push(
                            `/${locale}/route/${en.cityId}` +
                              (en.kind === 'poi' ? `?highlight=${encodeURIComponent(en.id)}` : '')
                          )
                        }
                        className="flex w-full items-center gap-2 rounded-xl px-2 py-1.5 text-start transition hover:bg-glaze/[0.07] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-glaze/30"
                      >
                        <span
                          className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md"
                          style={{
                            color: en.type === 'city' ? '#2B5B84' : DIM_STYLE[en.type as Dim]?.color || '#2B5B84',
                            backgroundColor:
                              en.type === 'city' ? '#E8F0F6' : DIM_STYLE[en.type as Dim]?.soft || '#E8F0F6'
                          }}
                          aria-hidden="true"
                        >
                          <Icon size={13} />
                        </span>
                        <span className="min-w-0 flex-1 truncate text-[12.5px] font-medium text-ink">
                          {entryLabel(en, locale)}
                        </span>
                        <span className="shrink-0 text-[10.5px] text-gray-400" dir="ltr">
                          {entryCity(en, locale)}
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            ) : (
              <p className="px-3 py-3 text-[11.5px] text-gray-400">{t('gsearch_empty')}</p>
            )}
          </div>
        ) : null}

        {/* 主 CTA + 首次访问提示 + 极小 (?) 指南入口：按钮全宽，图标贴右侧 */}
        <div className="relative flex items-center gap-2">
          {ctaTip ? (
            <div
              role="status"
              className="absolute inset-x-0 -top-10 z-10 mx-auto flex w-max max-w-[92%] items-center gap-1.5 rounded-full bg-ink px-3 py-1.5 text-[11px] font-medium text-white shadow-lg"
            >
              <span>{t('home_cta_tip')}</span>
              <button
                type="button"
                onClick={() => setCtaTip(false)}
                aria-label={t('item_detail_close')}
                className="ms-0.5 rounded-full px-1 text-white/60 transition hover:text-white"
              >
                ×
              </button>
              <span
                aria-hidden="true"
                className="absolute left-1/2 top-full h-2 w-2 -translate-x-1/2 -translate-y-1 rotate-45 bg-ink"
              />
            </div>
          ) : null}

          <button
            type="button"
            onClick={() => setTplOpen(true)}
            className="flex min-w-0 flex-1 items-center justify-center gap-1.5 rounded-xl bg-glaze px-3 py-2.5 text-[13px] font-bold text-gold shadow-[0_5px_14px_rgba(43,91,132,0.26)] transition duration-200 hover:-translate-y-0.5 hover:bg-glaze-dark hover:shadow-[0_8px_20px_rgba(43,91,132,0.34)] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-gold/40 active:translate-y-0"
          >
            <span aria-hidden="true" className="text-sm leading-none">
              +
            </span>
            {t('home_cta_plan')}
          </button>

          <Link
            href={`/${locale}/how-it-works`}
            title={t('home_how_it_works')}
            aria-label={t('home_how_it_works')}
            className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-gray-200 bg-white text-gray-500 transition hover:border-glaze hover:text-glaze focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-glaze/40"
          >
            <CircleHelp size={15} strokeWidth={2} aria-hidden="true" />
          </Link>
        </div>
      </div>


      {/* 结果计数 + 排序 */}
      <div className="mt-2 flex items-center justify-between gap-2">
        <span className="text-[11px] text-gray-400" dir="ltr">
          {shown.length}/{filtered.length}
        </span>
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
                'rounded-full px-2 py-0.5 text-[10.5px] font-medium transition ' +
                (sort === key ? 'bg-white text-ink shadow-sm' : 'text-gray-500 hover:text-glaze')
              }
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* 列表 */}
      {filtered.length === 0 ? (
        <div className="py-14 text-center">
          {poiPending ? (
            /* POI 索引还在加载：不能据此判定「没有符合兴趣的路线」 */
            <div className="mx-auto flex flex-col items-center gap-2" aria-hidden="true">
              <span className="h-3 w-28 animate-pulse rounded bg-gray-100" />
              <span className="h-3 w-20 animate-pulse rounded bg-gray-100" />
            </div>
          ) : (
            <>
              <p className="text-sm text-gray-500">{t('web_no_route')}</p>
              {activeFilterCount > 0 ? (
                <button
                  type="button"
                  onClick={clearAll}
                  className="mt-3 rounded-full bg-glaze px-4 py-1.5 text-xs font-semibold text-white transition hover:opacity-90"
                >
                  {t('clear_all')}
                </button>
              ) : null}
            </>
          )}
        </div>
      ) : (
        <>
          {/* 桌面列表变宽后走两列网格：一屏看到更多城市，卡片不会被拉成细长条 */}
          <ul className="mt-2 grid grid-cols-1 gap-2 lg:grid-cols-2 lg:gap-3">
            {shown.map((r, i) => {
              const checkedCount = checkedByCity.get(r.cityId) || 0;
              const pct = r.total ? Math.round((checkedCount / r.total) * 100) : 0;
              const photo = proxiedImageOf(r.cityId);
              const isActive = activeCity === r.cityId;

              return (
                <li
                  key={r.id}
                  ref={(el) => {
                    itemRefs.current[r.id] = el;
                  }}
                >
                  <button
                    type="button"
                    onClick={() => {
                      onActivateCity(r.cityId);
                      router.push(`/${locale}/route/${r.id}`);
                    }}
                    onMouseEnter={() => onActivateCity(r.cityId)}
                    className={
                      'group flex w-full items-stretch gap-2.5 rounded-2xl bg-white p-2.5 text-start ring-1 transition duration-200 hover:-translate-y-0.5 hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-glaze ' +
                      (isActive ? 'ring-glaze/50 shadow-sm' : 'ring-black/5')
                    }
                  >
                    <span
                      className="relative h-[62px] w-[62px] shrink-0 overflow-hidden rounded-xl"
                      style={{ backgroundImage: gradientOf(r.cityId, r.region) }}
                      aria-hidden="true"
                    >
                      {photo ? (
                        <Image
                          src={photo}
                          alt={t('home_city_alt', { city: r.city })}
                          fill
                          sizes="62px"
                          loading={i < 6 ? 'eager' : 'lazy'}
                          className="object-cover transition-transform duration-500 group-hover:scale-105"
                        />
                      ) : null}
                      {/* 战利品角标：100% 解锁=烫金微光，否则灰色未解锁 */}
                      <span
                        className="absolute bottom-0 end-0 flex h-7 w-7 items-center justify-center rounded-full border border-white/80 bg-[#0B1F2E]/90 shadow-sm"
                        title={
                          r.total > 0 && pct >= 100
                            ? t('trophy_unlocked')
                            : checkedCount > 0
                              ? t('trophy_explored')
                              : t('trophy_locked')
                        }
                      >
                        {/* 首屏卡片不渲染 110 套巨型城市勋章 SVG：用轻量字形代替，详情页仍保留完整勋章 */}
                        <span
                          aria-hidden="true"
                          className={
                            'text-sm leading-none ' +
                            (r.total > 0 && pct >= 100
                              ? 'text-gold tt-badge-unlocked'
                              : checkedCount > 0
                                ? 'text-[#D4A843]'
                                : 'text-white/45')
                          }
                        >
                          {r.total > 0 && pct >= 100 ? '★' : checkedCount > 0 ? '✦' : '·'}
                        </span>
                      </span>
                    </span>

                    <span className="flex min-w-0 flex-1 flex-col justify-between">
                      <span className="flex items-start gap-2">
                        <span className="min-w-0 flex-1 truncate text-[14.5px] font-semibold text-ink">{r.city}</span>
                      </span>

                      <span className="mt-0.5 truncate text-[11.5px] text-gray-500">{metaOf(r)}</span>

                      <span className="mt-1 flex items-center gap-2">
                        <span className="h-1 flex-1 overflow-hidden rounded-full bg-gray-100">
                          <span className="block h-full rounded-full bg-glaze transition-all" style={{ width: pct + '%' }} />
                        </span>
                        <span className="shrink-0 text-[10.5px] tabular-nums text-gray-400" dir="ltr">
                          {checkedCount}/{r.total}
                        </span>
                      </span>
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>

          {visible < filtered.length ? (
            <button
              type="button"
              onClick={() => setVisible((v) => v + PAGE)}
              className="mt-3 w-full rounded-xl border border-gray-200 bg-white py-2.5 text-xs font-semibold text-glaze transition hover:border-glaze hover:bg-glaze/5"
            >
              {t('home_load_more')} ({filtered.length - visible})
            </button>
          ) : null}

          {/* SEO/读屏索引：可视列表只到 12 条，这里给出全部城市内链 */}
          <nav aria-label={t('home_tab_explore')} className="sr-only">
            <ul>
              {filtered.map((r) => (
                <li key={r.id}>
                  <a href={`/${locale}/route/${r.id}`}>{r.city}</a>
                </li>
              ))}
            </ul>
          </nav>
        </>
      )}

      {/* 行前必看：把藏在 FAQ / 独立指南里的深度攻略提到首页，解决「用户不知道有攻略」的痛点 */}
      <TravelGuidesCard locale={locale} />

      {/* 行程调度中心：已有行程 / 从零开始 / 城市搜索 / 经典路线 / AI 入口 */}
      {tplOpen ? (
        <PlanTripModal
          routes={routes}
          templates={templates}
          locale={locale}
          onClose={() => setTplOpen(false)}
        />
      ) : null}
    </div>
  );
}
