'use client';

// components/ProfileClient.tsx —— 个人中心：用户卡 / 总进度 / 四维雷达 / 成就墙
//
// 数据来源：
//   · 打卡记录统一走 useCheckins()（登录后自动是云端的合并结果，未登录是 localStorage）
//   · 等级阈值等静态统计由服务端按 routes 数据算好后通过 props 传入（避免客户端打包 170KB 路线数据）
import { useEffect, useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import dynamic from 'next/dynamic';
import Link from 'next/link';
import { useTranslations } from 'next-intl';
import ModalCloseButton from './ModalCloseButton';
import { useCheckins, countByType, cityIdOf } from '@/lib/checkins';
import { useAuthUser } from '@/lib/cloudbase';
import { fetchMyProfile, saveMyProfile } from '@/lib/profile-store';
import { fetchRank, type AnonRankInfo } from '@/lib/anonymous-rank';
import { readTrips } from '@/lib/my-trips';
import { provinceOfCity, type CityMetaLite } from '@/lib/province-map';

// Leaflet 依赖 window，必须禁用 SSR 动态引入，否则 build/首屏会报 "window is not defined"
const ChinaFootprintMap = dynamic(() => import('./ChinaFootprintMap'), {
  ssr: false,
  loading: () => (
    <div className="flex h-[460px] animate-pulse items-center justify-center rounded-xl bg-gray-100 text-xs text-gray-400">
      Loading map…
    </div>
  )
});
import {
  calcScore,
  getDimLevel,
  getOverallLevel,
  getRadarData,
  DIMENSIONS,
  type Dim,
  type LevelStats
} from '@/lib/level';
import LevelRadar from './LevelRadar';
import LevelBadge from './LevelBadge';
import DimensionGlyph from './DimIcon';
import TravelPoster from './TravelPoster';
import CityBadgeShelf from './CityBadgeShelf';
import CategoryHonors from './CategoryHonors';
import { DIM_STYLE } from '@/lib/dimension-style';
import { levelStyle } from '@/lib/level-style';

export default function ProfileClient({
  stats,
  cityMeta,
  locale
}: {
  stats: LevelStats;
  cityMeta: Record<string, CityMetaLite>;
  locale: string;
}) {
  const t = useTranslations();
  const checkins = useCheckins();
  const user = useAuthUser();

  // ---- 昵称资料（仅登录用户可编辑）----
  const [mounted, setMounted] = useState(false);
  const [nickname, setNickname] = useState('');
  /** 我的行程数量（快捷卡片上的小角标）；首帧不渲染，避免 SSR 不一致 */
  const [tripCount, setTripCount] = useState<number | null>(null);
  const [editOpen, setEditOpen] = useState(false);
  const [draft, setDraft] = useState('');
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState('');

  useEffect(() => setMounted(true), []);

  // 登录后读取已保存的昵称
  useEffect(() => {
    if (!user) {
      setNickname('');
      return;
    }
    let cancelled = false;
    (async () => {
      try {
        const p = await fetchMyProfile();
        if (!cancelled && p?.nickname) setNickname(p.nickname);
      } catch {
        /* 读不到就用邮箱兜底 */
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [user]);

  useEffect(() => {
    if (!toast) return;
    const id = setTimeout(() => setToast(''), 2600);
    return () => clearTimeout(id);
  }, [toast]);

  // Modal 打开时禁止背景滚动 + Esc 关闭
  useEffect(() => {
    if (!editOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setEditOpen(false);
    };
    window.addEventListener('keydown', onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = prev;
    };
  }, [editOpen]);

  useEffect(() => {
    const read = () => setTripCount(readTrips().length);
    read();
    window.addEventListener('tt-trips-updated', read);
    window.addEventListener('focus', read);
    return () => {
      window.removeEventListener('tt-trips-updated', read);
      window.removeEventListener('focus', read);
    };
  }, []);

  const displayName = nickname || (user ? user.email : t('auth_guest'));

  async function handleSave() {
    const name = draft.trim();
    if (!name) return;
    setSaving(true);
    const ok = await saveMyProfile(name);
    setSaving(false);
    if (ok) {
      setNickname(name);
      setEditOpen(false);
      setToast(t('profile_saved'));
      // 通知其它组件（留言区等）重新读取昵称，避免改名后还要刷新页面
      window.dispatchEvent(new CustomEvent('tt-profile-updated'));
    } else {
      setToast(t('profile_save_failed'));
    }
  }

  const { counts, total } = useMemo(() => countByType(checkins), [checkins]);

  // 省份点亮统计：省份名 → 已打卡城市数（同省多城市只算该省 1 次点亮，但计数要显示全部）
  const litProvinces = useMemo(() => {
    const byProvince = new Map<string, Set<string>>();
    checkins.forEach((c) => {
      const cityId = cityIdOf(c);
      if (!cityId) return;
      const prov = provinceOfCity(cityId);
      if (!prov) return;
      if (!byProvince.has(prov)) byProvince.set(prov, new Set());
      byProvince.get(prov)!.add(cityId);
    });
    const out: Record<string, number> = {};
    byProvince.forEach((cities, prov) => {
      out[prov] = cities.size;
    });
    return out;
  }, [checkins]);

  const litCount = Object.keys(litProvinces).length;
  const TOTAL_PROVINCES = 34;

  // 每个城市的已打卡条目数（地图弹窗里的 "3/15" 分子）
  const cityProgress = useMemo(() => {
    const out: Record<string, number> = {};
    checkins.forEach((c) => {
      const cityId = cityIdOf(c);
      if (!cityId) return;
      out[cityId] = (out[cityId] || 0) + 1;
    });
    return out;
  }, [checkins]);

  // 城市勋章货架：每城打卡数 + 最近打卡时间（基础解锁 ≥1 条，大师解锁 100%）
  const cityLastAt = useMemo(() => {
    const out: Record<string, number> = {};
    checkins.forEach((c) => {
      const id = cityIdOf(c);
      if (id && c.checkedAt > (out[id] || 0)) out[id] = c.checkedAt;
    });
    return out;
  }, [checkins]);

  const cityBadges = useMemo(
    () =>
      Object.keys(cityProgress)
        .map((id) => ({
          id,
          checked: cityProgress[id],
          total: cityMeta[id]?.total || 0,
          lastAt: cityLastAt[id] || 0
        }))
        .filter((c) => c.total > 0),
    [cityProgress, cityMeta, cityLastAt]
  );

  const score = useMemo(() => calcScore(counts), [counts]);
  const [rankInfo, setRankInfo] = useState<AnonRankInfo | null>(null);
  useEffect(() => {
    let alive = true;
    void fetchRank(score).then((info) => {
      if (alive) setRankInfo(info);
    });
    return () => {
      alive = false;
    };
  }, [score]);
  const overall = useMemo(() => getOverallLevel(score, stats), [score, stats]);
  const radar = useMemo(() => getRadarData(counts, stats), [counts, stats]);
  const dims = useMemo(
    () => DIMENSIONS.map((dim) => getDimLevel(dim, counts[dim], stats)),
    [counts, stats]
  );

  const labels: Record<Dim, string> = {
    cities: t('cities'),
    attractions: t('attractions'),
    food: t('food'),
    culture: t('culture')
  };

  // 海报用的雷达数据（与页面雷达同源，避免两套口径）
  const posterRadar = useMemo(
    () => radar.map((p) => ({ label: labels[p.dim], value: p.value, ratio: p.ratio })),
    [radar, labels]
  );
  /** 点亮的**城市数**（不是省份数）—— 海报主视觉的「12 Cities Explored」 */
  const citiesLit = Object.keys(cityProgress).length;

  // 总进度：已打卡 / 全部条目（含 tech 与 shopping）
  // 分母是 全量城市的 1000+ 条目，只打几卡时不足 1%，视觉上像没渲染；
  // 有打卡就至少给 2% 可见宽度，避免用户以为进度条坏了。
  const totalAll = Math.max(stats.grandTotal || 0, total);
  const rawTotalPct = totalAll > 0 ? Math.round((total / totalAll) * 100) : 0;
  const totalPct = total > 0 ? Math.min(100, Math.max(2, rawTotalPct)) : 0;

  const overallTitle = t(overall.badgeKey as any);

  const currentStyle = levelStyle(overall.index + 1);
  const nearNext = overall.bandPercent >= 80;

  function openSignIn() {
    window.dispatchEvent(new CustomEvent('tt-open-signin'));
  }

  return (
    <main className="mx-auto max-w-7xl px-4 pb-16">
      <Link
        href={`/${locale}`}
        className="mb-4 inline-flex items-center gap-1 text-sm text-glaze hover:underline"
      >
        <span className="rtl:rotate-180">←</span> {t('web_back')}
      </Link>

      <h1 className="mb-4 text-2xl font-bold text-ink">{t('profile_page_title')}</h1>

      {/* ---------- 0. 快捷操作：我的行程（从页脚沉底提到最顶部） ---------- */}
      <Link
        href={`/${locale}/my-trip`}
        className="group mb-4 flex items-center gap-3 rounded-2xl border border-glaze/20 bg-gradient-to-br from-glaze/[0.07] to-transparent px-4 py-3.5 transition hover:border-glaze/40 hover:from-glaze/[0.12]"
      >
        <span
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-glaze text-[18px] text-white shadow-[0_4px_12px_rgba(43,91,132,0.28)]"
          aria-hidden="true"
        >
          ✈️
        </span>
        <span className="min-w-0 flex-1">
          <span className="flex items-center gap-1.5 text-sm font-semibold text-ink">
            {t('mytrip_title')}
            {tripCount ? (
              <span className="rounded-full bg-glaze/10 px-1.5 py-0.5 text-[10px] font-bold tabular-nums text-glaze">
                {tripCount}
              </span>
            ) : null}
          </span>
          <span className="mt-0.5 block truncate text-[11px] text-gray-500">{t('mytrip_sub')}</span>
        </span>
        <span
          aria-hidden="true"
          className="shrink-0 text-sm text-glaze opacity-50 transition group-hover:translate-x-0.5 group-hover:opacity-100 rtl:rotate-180 rtl:group-hover:-translate-x-0.5"
        >
          →
        </span>
      </Link>

      {/* ---------- 1. 用户信息卡 ---------- */}
      <section className="mb-5 rounded-2xl bg-white p-5 shadow-sm">
        <div className="flex items-center gap-4">
          <span
            className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-glaze text-xl font-semibold text-white"
            aria-hidden="true"
          >
            {user?.email ? user.email.trim().charAt(0).toUpperCase() : 'G'}
          </span>

          <div className="min-w-0 flex-1">
            <div className="flex min-w-0 items-center gap-2">
              <p className="truncate text-base font-semibold text-ink">{displayName}</p>
              {user ? (
                <button
                  type="button"
                  onClick={() => {
                    setDraft(nickname);
                    setEditOpen(true);
                  }}
                  className="shrink-0 rounded-full border border-gray-300 px-2 py-0.5 text-[10px] font-medium text-gray-600 transition hover:border-glaze hover:text-glaze"
                >
                  {t('edit_profile')}
                </button>
              ) : null}
            </div>

            {/* 设了昵称时，邮箱降为辅助信息显示 */}
            {user && nickname ? (
              <p className="mt-0.5 truncate text-[11px] text-gray-400">{user.email}</p>
            ) : null}

            <p className="mt-1 flex flex-wrap items-center gap-1.5 text-xs text-gray-500">
              <span>{t('level_badge_label')}</span>
              <span className="font-semibold text-glaze">{overallTitle}</span>
              {overall.available ? (
                <span className="tabular-nums text-gray-400">
                  · {t('level_score')} {score}
                </span>
              ) : null}
              {rankInfo && Number.isFinite(rankInfo.percentile) ? (
                <span className="rounded-full bg-[#FBF1D8] px-2 py-0.5 text-[11px] font-semibold text-[#8A6A22]">
                  {t('top_percent_travelers', { x: rankInfo.percentile })}
                </span>
              ) : null}
            </p>
          </div>

          <LevelBadge tier={overall.index + 1} />
        </div>

        {/* 未登录提示 */}
        {!user ? (
          <div className="mt-4 flex flex-wrap items-center gap-x-2 gap-y-1 rounded-xl bg-amber-50 px-3 py-2.5 text-xs text-amber-800">
            <span>{t('profile_signin_hint')}</span>
            <button
              type="button"
              onClick={openSignIn}
              className="font-semibold text-glaze underline decoration-glaze/40 underline-offset-2"
            >
              {t('auth_sign_in')}
            </button>
          </div>
        ) : null}
      </section>

      {/* ---------- 2. 宽屏双栏：左主视觉 / 右成就列表 ---------- */}
      <div className="mb-5 grid items-stretch gap-5 lg:grid-cols-2 xl:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)]">
        {/* 左：等级徽章 + 综合分 + 升级差距 + 进度条 + 雷达 */}
        <div className="space-y-5">
          <section className="relative overflow-hidden rounded-3xl bg-white p-6 shadow-sm">
            <div className="flex items-center gap-5">
              <div className="group">
                <LevelBadge tier={overall.index + 1} size={96} halo />
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-gray-400">
                  {t('level_badge_label')}
                </p>
                <p className="mt-0.5 truncate font-serif-cn text-2xl font-bold text-ink">{overallTitle}</p>
                <p className="mt-1 text-xs text-gray-500">
                  {t('level_score')}{' '}
                  <span className="font-bold tabular-nums" dir="ltr" style={{ color: currentStyle.color }}>
                    {score}
                  </span>
                  <span className="text-gray-400"> / {overall.maxScore}</span>
                </p>
                <p className="mt-1 text-[11px] leading-snug text-gray-400">
                  {overall.isMax
                    ? t('level_max_hint')
                    : t('level_next_hint', { name: t(overall.nextBadgeKey as any), n: overall.need })}
                </p>
              </div>
            </div>

            {/* 距下一档 <20% 时进度条转古铜金 + 流光 */}
            <div className="mt-6">
              <div className="mb-1.5 flex items-baseline justify-between gap-2 text-[11px]">
                <span className="font-medium text-gray-500">
                  Lv.{overall.index + 1}
                  {overall.isMax ? '' : ` → ${t(overall.nextBadgeKey as any)}`}
                </span>
                <span className="tabular-nums text-gray-400" dir="ltr">
                  {overall.bandPercent}%
                </span>
              </div>
              <div className="relative h-3 w-full overflow-hidden rounded-full bg-gray-100">
                <div
                  className={
                    'relative h-full overflow-hidden rounded-full transition-all duration-700 ' +
                    (nearNext ? 'tt-shimmer' : '')
                  }
                  style={{
                    width: `${overall.bandPercent}%`,
                    background: nearNext ? 'linear-gradient(90deg,#B98A2E,#E7C572)' : currentStyle.color
                  }}
                />
              </div>
            </div>

            {/* 总打卡进度 */}
            <div className="mt-5 border-t border-black/[0.05] pt-4">
              <div className="mb-1.5 flex items-baseline justify-between gap-2">
                <h2 className="text-xs font-semibold text-ink">{t('profile_progress')}</h2>
                <span className="text-[11px] tabular-nums text-gray-500" dir="ltr">
                  {t('profile_checked', { n: total })} / {totalAll}
                </span>
              </div>
              <div className="h-2 w-full overflow-hidden rounded-full bg-gray-100">
                <div
                  className="h-full rounded-full bg-glaze transition-all duration-500"
                  style={{ width: `${totalPct}%` }}
                />
              </div>
              <p className="mt-2 text-[10.5px] text-gray-400">{t('level_page_subtitle')}</p>
            </div>

            {/* 海报生成：把整页成就压成一张 1080×1920 手机壁纸 */}
            <div className="mt-5 rounded-2xl border border-[#EADFC6] bg-[#FBF8F0] p-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-[12.5px] font-semibold text-ink">{t('poster_title')}</p>
                  <p className="mt-0.5 text-[10.5px] leading-relaxed text-gray-500">{t('poster_desc')}</p>
                </div>
                <TravelPoster
                  cities={citiesLit}
                  score={score}
                  levelLabel={overallTitle}
                  levelIndex={overall.index + 1}
                  radar={posterRadar}
                />
              </div>
            </div>
          </section>

          <section className="rounded-3xl bg-white p-5 shadow-sm">
            <h2 className="mb-2 text-sm font-semibold text-ink">{t('level_radar_title')}</h2>
            <div className="grid gap-4 sm:grid-cols-2 sm:items-center">
              <LevelRadar data={radar} labels={labels} color={currentStyle.color} />
              <div className="space-y-3">
                {dims.map((d) => (
                  <div key={d.dim}>
                    <div className="mb-1 flex items-baseline justify-between gap-2">
                      <span className="flex min-w-0 items-center gap-1.5 text-xs font-medium text-ink">
                        <span
                          className="h-2 w-2 shrink-0 rounded-full"
                          style={{ backgroundColor: DIM_STYLE[d.dim].color }}
                        />
                        <span className="truncate">{labels[d.dim]}</span>
                      </span>
                      <span className="shrink-0 text-[11px] tabular-nums text-gray-400" dir="ltr">
                        {d.value}
                        {d.isMax ? '' : ` / ${d.next}`}
                      </span>
                    </div>
                    <div className="h-1.5 w-full overflow-hidden rounded-full bg-gray-100">
                      <div
                        className="h-full rounded-full transition-all duration-500"
                        style={{ width: `${d.percent}%`, backgroundColor: DIM_STYLE[d.dim].color }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>
        </div>

        {/* 右：四维成就卡 + 类别荣誉册。桌面 lg:h-full 撑满 grid cell，
            Achievements 用 flex-1 吸收剩余高度、卡片 h-full 拉伸填满；Honors 自然高度贴底。
            移动端不设 h-full/flex-1，保持自然堆叠。 */}
        <div className="flex flex-col gap-5 lg:h-full">
        <section className="flex flex-col rounded-3xl bg-white p-5 shadow-sm lg:flex-[443]">
          <h2 className="text-sm font-semibold text-ink">{t('achievement_wall')}</h2>
          {/* 外框高度由 section 的 flex-[443] 固定；卡片用自然高度，grid 垂直居中 → 卡片上下留白、内容不拉散 */}
          <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:my-auto">
            {dims.map((d) => (
              <div
                key={d.dim}
                className="group rounded-2xl border border-black/[0.04] bg-[#FDFCF9] p-4 shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-md"
                /* 逻辑属性：RTL（阿拉伯语）下色条自动镜像到右侧 */
                style={{ borderInlineStart: `3px solid ${DIM_STYLE[d.dim].color}` }}
              >
                <div className="flex items-center gap-3">
                  <DimensionGlyph dim={d.dim} value={d.value} size={44} />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[11px] text-gray-500">{labels[d.dim]}</p>
                    <div className="flex min-w-0 items-center gap-1.5">
                      <p className="truncate text-sm font-semibold text-ink">{t(d.titleKey as any)}</p>
                      <span
                        className="shrink-0 rounded-full px-1.5 py-0.5 text-[9px] font-semibold"
                        style={{
                          color: DIM_STYLE[d.dim].color,
                          backgroundColor: DIM_STYLE[d.dim].soft
                        }}
                      >
                        {t('achievement_tier', { n: d.tier })}
                      </span>
                    </div>
                  </div>
                  <span className="shrink-0 text-xs tabular-nums text-gray-400" dir="ltr">
                    {d.value}
                    {d.isMax ? '' : `/${d.next}`}
                  </span>
                </div>

                <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-gray-100">
                  <div
                    className="h-full rounded-full transition-all duration-500"
                    style={{ width: `${d.percent}%`, backgroundColor: DIM_STYLE[d.dim].color }}
                  />
                </div>

                <p className="mt-2 text-[11px] text-gray-400">
                  {d.isMax ? t('level_max_hint') : t('profile_next_tier', { n: d.next ?? 0 })}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* 类别荣誉册：按 flex-[362] 与左栏雷达图等高，分界线贴齐左栏第一块 */}
        <CategoryHonors counts={counts} className="lg:flex-[362]" />
        </div>
      </div>

      {/* ---------- 4.5 城市勋章货架（基础 / 大师两级）：全宽底栏 ---------- */}
      <CityBadgeShelf cities={cityBadges} />

      {/* ---------- 5. 我的中国足迹（省级点亮地图）---------- */}
      <section className="mb-5 rounded-2xl bg-white p-5 shadow-sm">
        <div className="mb-1 flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="text-sm font-semibold text-ink">{t('footprint_title')}</h2>
          <span className="text-[11px] tabular-nums text-gray-500">
            {t('footprint_provinces', { lit: litCount, total: TOTAL_PROVINCES })}
          </span>
        </div>
        <p className="mb-3 text-xs text-gray-500">{t('footprint_sub')}</p>

        {/* 图例 */}
        <div className="mb-3 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[11px] text-gray-600">
          <span className="flex items-center gap-1.5">
            <span
              className="inline-block h-3 w-3 rounded-[3px] border"
              style={{ backgroundColor: '#2B5B84', borderColor: '#1E4460', opacity: 0.85 }}
            />
            {t('footprint_lit')}
          </span>
          <span className="flex items-center gap-1.5">
            <span
              className="inline-block h-3 w-3 rounded-[3px] border border-gray-200"
              style={{ backgroundColor: '#E2E8F0' }}
            />
            {t('footprint_unlit')}
          </span>
        </div>

        <div className="relative">
          <ChinaFootprintMap
            lit={litProvinces}
            cityMeta={cityMeta}
            cityProgress={cityProgress}
            locale={locale}
          />

          {/* 一个城市都没打卡：地图全灰 + 居中提示
              z-[500] 必须高于 Leaflet 的 overlayPane(400)/tilePane(200)，否则会被地图盖住 */}
          {litCount === 0 ? (
            <div className="pointer-events-none absolute inset-0 z-[500] flex items-center justify-center px-6">
              <p className="rounded-lg bg-white/92 px-3.5 py-2 text-center text-xs font-medium text-gray-500 shadow-sm">
                {t('footprint_empty')}
              </p>
            </div>
          ) : null}
        </div>
      </section>

      {/* 综合分说明 */}
      <p className="text-center text-[11px] text-gray-400">
        {t('level_score')} {score}
        {overall.available && !overall.isMax && overall.nextBadgeKey
          ? ` · ${t('level_next_hint', { name: t(overall.nextBadgeKey as any), n: overall.need })}`
          : overall.available && overall.isMax
            ? ` · ${t('level_max_hint')}`
            : ''}
      </p>

      {/* Toast —— Portal 到 body，避免 header 的 backdrop-blur 形成包含块 */}
      {mounted && toast
        ? createPortal(
            <div
              role="status"
              className="fixed left-1/2 top-20 z-[60] w-[min(92vw,22rem)] -translate-x-1/2 rounded-xl bg-ink px-4 py-2.5 text-center text-sm text-white shadow-lg"
            >
              {toast}
            </div>,
            document.body
          )
        : null}

      {/* 编辑资料 Modal */}
      {mounted && editOpen
        ? createPortal(
            <div
              className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 px-4"
              onClick={() => setEditOpen(false)}
              role="presentation"
            >
              <div
                className="tt-modal-panel relative rounded-2xl bg-white p-6 pt-8 shadow-2xl"
                onClick={(e) => e.stopPropagation()}
                role="dialog"
                aria-modal="true"
              >
                <ModalCloseButton onClose={() => setEditOpen(false)} className="absolute end-3 top-3" />
                <h2 className="mb-1 text-lg font-semibold text-ink">{t('edit_profile')}</h2>
                <p className="mb-4 text-xs text-gray-500">{t('nickname_hint')}</p>

                <label className="mb-1.5 block text-xs font-medium text-gray-600" htmlFor="nickname">
                  {t('nickname')}
                </label>
                <input
                  id="nickname"
                  type="text"
                  maxLength={32}
                  autoFocus
                  value={draft}
                  onChange={(e) => setDraft(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') void handleSave();
                  }}
                  placeholder={t('nickname_ph')}
                  className="mb-4 w-full rounded-xl border border-gray-300 px-3.5 py-2.5 text-sm text-ink outline-none transition focus:border-glaze"
                />

                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setEditOpen(false)}
                    className="flex-1 rounded-xl border border-gray-200 px-4 py-2.5 text-sm text-gray-600 transition hover:bg-gray-50"
                  >
                    {t('auth_cancel')}
                  </button>
                  <button
                    type="button"
                    disabled={saving || !draft.trim()}
                    onClick={() => void handleSave()}
                    className="flex-1 rounded-xl bg-glaze px-4 py-2.5 text-sm font-semibold text-white transition hover:opacity-90 disabled:opacity-50"
                  >
                    {saving ? t('profile_saving') : t('save')}
                  </button>
                </div>
              </div>
            </div>,
            document.body
          )
        : null}
    </main>
  );
}
