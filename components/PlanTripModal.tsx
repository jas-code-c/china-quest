'use client';

// components/PlanTripModal.tsx —— 「规划我的行程」= 行程调度中心
//
// 为什么重构：旧弹窗只是 6 条经典路线的列表，点进去是城市详情页，
// 既看不到用户已经建过的行程，也没法搜城市 —— 按了「规划」却什么都没规划成。
//
// 现在的层级（从上到下就是用户的心智顺序）：
//   ① 我的行程（最近 3 条）→ [继续编辑] 直接进 /my-trip?trip=xxx
//   ② [ + 从零开始规划 ]     → 建空行程进编辑器
//   ③ 搜索 全量城市（中/英/拼音）→ 选中即以该城市开一份新行程
//   ④ 经典路线 → 后台取 seed，一键导入「我的行程」，Toast 带「前往查看」
//   ⑤ 底部轻提示：不知道去哪？让 AI 帮你规划 → 唤起悬浮球面板
//
// 关键点：
//   · seed 按需取（/api/route-seed），首页 RSC 不背 全量路线种子的体积
//   · 同一路线只导入一次；重复点击不生成副本，直接带去已有行程
//   · 所有写入都走 writeTrips()，它会派发 tt-trips-updated，列表与「已规划」标记同步刷新

import { useCallback, useEffect, useMemo, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useTranslations } from 'next-intl';
import { gradientOf, proxiedImageOf } from '@/lib/city-images';
import {
  createTrip,
  readTrips,
  tripFromRoute,
  tripTitle,
  writeTrips,
  type RouteSeed,
  type Trip
} from '@/lib/my-trips';
import { tripsCloudEnabled, upsertCloudTrip } from '@/lib/trips-cloud';
import { showToast } from '@/lib/toast';
import { SearchIcon } from './HomeIcons';
import ModalCloseButton from './ModalCloseButton';
import MultiCityPlanner from './MultiCityPlanner';
import { MultiCityIcon } from './NavIcons';
import type { HomeCard } from './types';

/** 顶部只列最近 3 条，再多就去 /my-trip */
const RECENT = 3;
/** 搜索结果最多 8 条，够精确命中又不把弹窗撑满 */
const MAX_HIT = 8;

const norm = (s: string) => String(s || '').toLowerCase().replace(/\s+/g, '');

export default function PlanTripModal({
  routes,
  templates,
  locale,
  onClose
}: {
  /** 全量 全量城市（首页 SSR 下发的瘦身卡片，已带中/英/拼音字段） */
  routes: HomeCard[];
  /** 6 条经典推荐（排序与首页列表同一套编辑榜口径） */
  templates: HomeCard[];
  locale: string;
  onClose: () => void;
}) {
  const t = useTranslations();
  const router = useRouter();

  const [trips, setTrips] = useState<Trip[]>([]);
  const [q, setQ] = useState('');
  const [busyId, setBusyId] = useState<string | null>(null);
  const [multiOpen, setMultiOpen] = useState(false);

  const tripHref = useCallback(
    (tripId: string) => `/${locale}/my-trip?trip=${encodeURIComponent(tripId)}`,
    [locale]
  );

  /** 本地行程按最近编辑排序；tt-trips-updated 让「刚导入的那条」立刻出现在顶部 */
  const reload = useCallback(() => {
    setTrips([...readTrips()].sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0)));
  }, []);

  useEffect(() => {
    reload();
    window.addEventListener('tt-trips-updated', reload);
    return () => window.removeEventListener('tt-trips-updated', reload);
  }, [reload]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [onClose]);

  const cityLabel = useMemo(() => {
    const m = new Map(routes.map((r) => [r.cityId, r.city]));
    return (id: string) => m.get(id) || id;
  }, [routes]);

  const recent = trips.slice(0, RECENT);

  /** 已导入过哪些官方路线（用于经典列表的 ✓ 标记与防重复） */
  const addedIds = useMemo(
    () => new Set(trips.map((x) => x.fromRouteId).filter((x): x is string => !!x)),
    [trips]
  );

  const hits = useMemo(() => {
    const query = norm(q);
    if (!query) return [];
    return routes
      .filter((r) =>
        [r.city, r.cityZh, r.cityEn, r.pinyin, r.cityId, r.id, r.name]
          .filter(Boolean)
          .some((v) => norm(String(v)).includes(query))
      )
      .slice(0, MAX_HIT);
  }, [q, routes]);

  /** 代表性城市标签：与首页卡片同口径，取 tags 里第一个有译文的主类 code */
  const tagOf = (r: HomeCard) => {
    for (const code of r.tags || []) {
      const key = `pref_${code}` as any;
      const label = t(key);
      if (label && label !== String(key)) return label;
    }
    return '';
  };

  const searchMeta = (r: HomeCard) => {
    // 当前语种名已在主行，副行补「天数 · 标签 · 另一种写法」
    const alt = locale.startsWith('zh') ? r.cityEn : r.cityZh;
    return [r.daysText, tagOf(r), alt && alt !== r.city ? alt : ''].filter(Boolean).join(' · ');
  };

  const tripMeta = (tr: Trip) => {
    const cities = (tr.cities || []).map(cityLabel).filter(Boolean);
    const days = t('route_days', { n: Math.max(1, tr.days.length) });
    return [...(cities.length ? [cities.slice(0, 3).join(' · ')] : []), days].join(' · ');
  };

  /** ② 从零开始：没有城市的空白行程，进编辑器再挑城市 / 加条目 */
  const startScratch = () => {
    const trip = createTrip('', 1, t('trip_new_title'));
    writeTrips([trip, ...readTrips()]);
    onClose();
    router.push(tripHref(trip.tripId));
  };

  /** ③ 搜索命中城市：以它为起点开一份新行程（口袋区会自动带上该城 POI） */
  const startWithCity = (r: HomeCard) => {
    const trip = createTrip(r.cityId, 1, r.city);
    writeTrips([trip, ...readTrips()]);
    onClose();
    router.push(tripHref(trip.tripId));
  };

  /** ④ 经典路线：取 seed → 深拷贝成个人行程 → 写本地（登录则顺手同步）→ Toast */
  const addTemplate = async (r: HomeCard) => {
    if (busyId) return;

    // 已导入过：不生成副本，直接把用户带到那份行程
    const existing = readTrips().find((x) => x.fromRouteId === r.id);
    if (existing) {
      showToast(`${r.name} · ${t('plan_exists')}`, 6000, {
        label: t('plan_open_trip'),
        href: tripHref(existing.tripId)
      });
      return;
    }

    setBusyId(r.id);
    try {
      const res = await fetch(
        `/api/route-seed?routeId=${encodeURIComponent(r.id)}&locale=${encodeURIComponent(locale)}`,
        { cache: 'no-store' }
      );
      if (!res.ok) throw new Error(String(res.status));
      const data = await res.json();
      const seed = data?.seed as RouteSeed | undefined;
      if (!seed || !seed.days?.length) throw new Error('EMPTY_SEED');

      const trip = tripFromRoute(seed);
      writeTrips([trip, ...readTrips()]);
      reload();

      showToast(t('plan_added'), 7000, { label: t('plan_open_trip'), href: tripHref(trip.tripId) });

      // 弹窗不跳走，用户可能一直不打开 /my-trip：已登录时在这里就把行程同步到云端
      if (tripsCloudEnabled()) {
        void upsertCloudTrip(trip)
          .then((cloudId) => {
            if (!cloudId) return;
            writeTrips(readTrips().map((x) => (x.tripId === trip.tripId ? { ...x, cloudId } : x)));
          })
          .catch(() => {
            /* 云端失败不影响本地可用 */
          });
      }
    } catch {
      showToast(t('generate_fail_hint'));
    } finally {
      setBusyId(null);
    }
  };

  const openAi = () => {
    onClose();
    window.dispatchEvent(new CustomEvent('tt-open-ai'));
  };

  return (
    <div
      className="fixed inset-0 z-[1200] flex items-end justify-center bg-black/45 p-0 sm:items-center sm:p-6"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <button
        type="button"
        aria-label={t('item_detail_close')}
        onClick={onClose}
        className="absolute inset-0 h-full w-full cursor-default"
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="plan-title"
        className="relative max-h-[90dvh] w-full max-w-[90vw] sm:max-w-md overflow-y-auto rounded-t-3xl bg-[#FDFCF9] p-5 shadow-2xl sm:rounded-3xl"
      >
        {/* 头部 */}
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h2 id="plan-title" className="font-serif-cn text-lg font-semibold text-ink">
              {t('home_cta_plan')}
            </h2>
            <p className="mt-1 text-xs leading-relaxed text-gray-500">{t('plan_center_sub')}</p>
          </div>
          <ModalCloseButton onClose={onClose} className="-me-1 -mt-1 shrink-0" />
        </div>

        {/* ① 已有行程 */}
        <section className="mt-4">
          <div className="flex items-baseline justify-between gap-2">
            <h3 className="text-[10.5px] font-semibold uppercase tracking-[0.14em] text-gray-400">
              {t('mytrip_title')}
            </h3>
            {trips.length > RECENT ? (
              <Link
                href={`/${locale}/my-trip`}
                onClick={onClose}
                className="shrink-0 text-[11px] font-medium text-glaze underline-offset-2 hover:underline"
              >
                {t('plan_open_trip')}
              </Link>
            ) : null}
          </div>

          {recent.length ? (
            <ul className="mt-2 space-y-1.5">
              {recent.map((tr) => (
                <li key={tr.tripId}>
                  <div className="flex items-center gap-2 rounded-xl bg-white p-2.5 ring-1 ring-black/5">
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-[13.5px] font-semibold text-ink">
                        {tripTitle(tr, t('trip_untitled'))}
                      </span>
                      <span className="mt-0.5 block truncate text-[11px] text-gray-500">{tripMeta(tr)}</span>
                    </span>
                    <Link
                      href={tripHref(tr.tripId)}
                      onClick={onClose}
                      className="shrink-0 rounded-full bg-glaze px-3 py-1.5 text-[11.5px] font-semibold text-white transition hover:bg-glaze-dark"
                    >
                      {t('plan_continue')}
                    </Link>
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-2 rounded-xl border border-dashed border-gray-300 px-3 py-3 text-[11.5px] leading-relaxed text-gray-400">
              {t('trip_empty')}
            </p>
          )}
        </section>

        {/* ② 从零开始（主按钮） */}
        <button
          type="button"
          onClick={startScratch}
          className="mt-3 flex w-full items-center justify-center gap-2 rounded-2xl bg-glaze px-4 py-3.5 text-sm font-bold text-white shadow-[0_6px_18px_rgba(43,91,132,0.26)] transition duration-200 hover:-translate-y-0.5 hover:bg-glaze-dark hover:shadow-[0_10px_26px_rgba(43,91,132,0.34)] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-glaze/30 active:translate-y-0"
        >
          <span aria-hidden="true" className="text-base leading-none">
            +
          </span>
          {t('plan_start_scratch')}
        </button>

        {/* ②-b 多城串联：首页直接唤起同一个规划面板 */}
        <button
          type="button"
          onClick={() => setMultiOpen(true)}
          className="mt-2 flex w-full items-center justify-center gap-2 whitespace-nowrap rounded-2xl border border-[#D4A843] bg-[#FBF3DD] px-4 py-3 text-sm font-semibold text-[#8A6A25] transition hover:bg-[#F6E9C8] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#D4A843]/25"
        >
          <MultiCityIcon className="h-4 w-4 shrink-0" />
          {t('multi_city_button')}
        </button>

        {/* ③ 城市搜索 */}
        <div className="relative mt-3">
          <span className="pointer-events-none absolute start-3.5 top-1/2 -translate-y-1/2 text-gray-400" aria-hidden="true">
            <SearchIcon className="h-4 w-4" />
          </span>
          <input
            type="search"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder={t('mytrip_search_city')}
            aria-label={t('mytrip_search_city')}
            className="w-full rounded-full border border-gray-200 bg-white py-2.5 pe-9 ps-10 text-sm text-ink shadow-sm outline-none transition placeholder:text-gray-400 focus:border-glaze focus:ring-4 focus:ring-glaze/15"
          />
          {q ? (
            <button
              type="button"
              onClick={() => setQ('')}
              aria-label={t('item_detail_close')}
              className="absolute end-2 top-1/2 -translate-y-1/2 rounded-full p-1.5 text-gray-400 transition hover:bg-gray-100 hover:text-ink"
            >
              ✕
            </button>
          ) : null}
        </div>

        {q.trim() ? (
          hits.length ? (
            <ul className="mt-2 space-y-1">
              {hits.map((r) => (
                <li key={r.id}>
                  <button
                    type="button"
                    onClick={() => startWithCity(r)}
                    aria-label={`${t('plan_start_scratch')}: ${r.city}`}
                    className="flex w-full items-center gap-2 rounded-xl bg-white px-3 py-2 text-start ring-1 ring-black/5 transition hover:ring-glaze/40"
                  >
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-[13px] font-semibold text-ink">{r.city}</span>
                      <span className="mt-0.5 block truncate text-[10.5px] text-gray-400">{searchMeta(r)}</span>
                    </span>
                    <span aria-hidden="true" className="shrink-0 text-[15px] font-semibold text-glaze">
                      +
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          ) : (
            /* 搜不到不等于没得玩：直接把 AI 补位到搜索结果的位置，缩短转化路径 */
            <button
              type="button"
              onClick={openAi}
              className="mt-2 flex w-full items-center gap-2.5 rounded-xl border border-glaze/20 bg-glaze/[0.06] px-3 py-3 text-start transition hover:border-glaze/40 hover:bg-glaze/10"
            >
              <span aria-hidden="true" className="text-base leading-none">
                ✨
              </span>
              <span className="min-w-0 flex-1 text-[11.5px] leading-snug text-glaze">{t('plan_ai_no_city')}</span>
              <span aria-hidden="true" className="shrink-0 text-glaze/60">
                →
              </span>
            </button>
          )
        ) : (
          /* ④ 经典路线：搜索时让位，避免两套列表抢注意力 */
          <section className="mt-4">
            <div className="flex flex-wrap items-baseline justify-between gap-x-2 gap-y-0.5">
              <h3 className="text-[10.5px] font-semibold uppercase tracking-[0.14em] text-gray-400">
                {t('home_templates_title')}
              </h3>
              <span className="text-[10.5px] text-gray-400">{t('home_templates_hint')}</span>
            </div>

            <ul className="mt-2 space-y-1.5">
              {templates.map((r) => {
                const added = addedIds.has(r.id);
                const busy = busyId === r.id;
                const photo = proxiedImageOf(r.cityId);
                return (
                  <li key={r.id}>
                    <button
                      type="button"
                      onClick={() => void addTemplate(r)}
                      disabled={!!busyId}
                      aria-label={`${t('route_add_to_trip')}: ${r.name}`}
                      className="group flex w-full items-center gap-2.5 rounded-xl bg-white p-2 text-start ring-1 ring-black/5 transition hover:-translate-y-0.5 hover:shadow-md disabled:cursor-progress disabled:opacity-60"
                    >
                      <span
                        className="relative h-11 w-11 shrink-0 overflow-hidden rounded-lg"
                        style={{ backgroundImage: gradientOf(r.cityId, r.region) }}
                        aria-hidden="true"
                      >
                        {photo ? (
                          <Image
                            src={photo}
                            alt={t('home_city_alt', { city: r.city })}
                            fill
                            sizes="44px"
                            className="object-cover transition-transform duration-500 group-hover:scale-105"
                          />
                        ) : null}
                      </span>

                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-[13px] font-semibold text-ink">{r.city}</span>
                        <span className="mt-0.5 block truncate text-[10.5px] text-gray-500">
                          {/* tagText 本身就是「{n} Days · {level}」，再拼 daysText/difficulty 会重复。
                              这里按首页口径拼：天数 · 代表性标签 · 难度 */}
                          {[r.daysText, tagOf(r), r.difficulty].filter(Boolean).join(' · ')}
                        </span>
                      </span>

                      <span
                        className={
                          'shrink-0 rounded-full border px-2 py-1 text-[10.5px] font-semibold ' +
                          (added
                            ? 'border-glaze/40 bg-glaze/[0.07] text-glaze'
                            : 'border-gray-200 bg-white text-gray-500 group-hover:border-glaze group-hover:text-glaze')
                        }
                        aria-hidden="true"
                      >
                        {busy ? '···' : added ? `✓ ${t('mytrip_city_added')}` : '＋'}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </section>
        )}

        {/* ⑤ AI 轻提示 */}
        <button
          type="button"
          onClick={openAi}
          className="mt-3 flex w-full items-center justify-center gap-1.5 border-t border-black/[0.06] pt-3 text-[11px] text-gray-400 transition hover:text-glaze"
        >
          <span aria-hidden="true" className="text-[11px] opacity-70">
            ✨
          </span>
          {t('plan_ai_hint')}
          <span aria-hidden="true" className="rtl:rotate-180">
            →
          </span>
        </button>
      </div>
      <MultiCityPlanner
        open={multiOpen}
        cities={routes.map((r) => ({
          id: r.id,
          city: r.city,
          cityZh: r.cityZh,
          cityEn: r.cityEn,
          pinyin: r.pinyin,
          region: r.region
        }))}
        locale={locale}
        onClose={() => setMultiOpen(false)}
        onCreated={(trip) => {
          writeTrips([trip, ...readTrips().filter((x) => x.tripId !== trip.tripId)]);
          onClose();
          router.push(tripHref(trip.tripId));
        }}
      />
    </div>
  );
}
