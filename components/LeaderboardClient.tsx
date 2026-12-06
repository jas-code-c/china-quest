'use client';

// components/LeaderboardClient.tsx —— 全球排行榜（数据来自云函数 getLeaderboard）
//
// 五维度 Tab 各自调用一次云函数（同维度结果在会话内缓存）。
// 四态：loading 骨架屏 / signin 未登录引导 / error 技术故障可重试 / empty 空状态。
// 游客访问时仍照常请求（排名是公开数据）；只有匿名调用被 CloudBase 拒绝才降级成登录引导，
// 绝不把红色技术报错丢给游客。
//
// 视觉（2026-11 重构）：
//   · 标题用金属桂冠/皇冠线描 SVG，不用 Emoji；
//   · 五个 Tab 各带维度专属图标（综合=皇冠，其余=lib/dimension-style 的城市/景点/美食/文化）；
//   · 前三名头像外圈金/银/铜金属高光描边 + 金属渐变名次数字；
//   · Tab 与列表之间是「维度展示区」：极淡维度底色 + 金属渐变大徽章 + 该维度 Slogan，
//     切 Tab 时底色/徽章/Slogan 一起交叉淡入（不再用看不见的全屏暗纹）。
import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useTranslations } from 'next-intl';
import { useAuthUser } from '@/lib/cloudbase';
import { valueOf, type LeaderDim } from '@/lib/leaderboard';
import { calcScore, getDimLevel, getOverallLevel, type Dim, type LevelStats } from '@/lib/level';
import { useCheckins, countByType } from '@/lib/checkins';
import { fetchPublicRows, fetchRank, guestUuid, rankMessage, type AnonRankInfo, type PublicLeaderRow } from '@/lib/anonymous-rank';
import { DIM_ICON } from './DimIcon';
import { DIM_STYLE } from '@/lib/dimension-style';

const TABS: LeaderDim[] = ['overall', 'cities', 'attractions', 'food', 'culture'];

/** 维度 → 文案 key（综合榜单独一条） */
const TAB_LABEL: Record<LeaderDim, string> = {
  overall: 'rank_overall',
  cities: 'rank_cities',
  attractions: 'rank_attractions',
  food: 'rank_food',
  culture: 'rank_culture'
};

/** 金 / 银 / 铜：环、数字渐变、文字色、外发光（两端加深，浅底上也立得住） */
const METAL = [
  {
    ring: 'linear-gradient(140deg,#C79B37 0%,#F9EDC0 42%,#A87C24 64%,#E9CF86 100%)',
    text: 'linear-gradient(180deg,#8A651B 0%,#EBCB74 48%,#8A651B 100%)',
    ink: '#8A651B',
    glow: 'rgba(212,168,67,0.50)'
  },
  {
    ring: 'linear-gradient(140deg,#9AA1AC 0%,#F4F6F9 44%,#7E868F 64%,#D8DDE3 100%)',
    text: 'linear-gradient(180deg,#5F6771 0%,#C4CAD2 48%,#5F6771 100%)',
    ink: '#5F6771',
    glow: 'rgba(120,128,138,0.45)'
  },
  {
    ring: 'linear-gradient(140deg,#A9764A 0%,#F2CCA9 44%,#7A4522 64%,#D9A473 100%)',
    text: 'linear-gradient(180deg,#6B3A1A 0%,#D09A6B 48%,#6B3A1A 100%)',
    ink: '#6B3A1A',
    glow: 'rgba(160,82,45,0.45)'
  }
];

/** 皇冠线描（标题与综合榜 Tab/暗纹共用，避免引整套 lavishly 图形库） */
function CrownGlyph({ size = 20, strokeWidth = 1.6, className = '' }: { size?: number; strokeWidth?: number; className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d="M3 8.5 7.6 11 12 4.8 16.4 11 21 8.5l-1.7 9.2a1 1 0 0 1-1 .8H5.7a1 1 0 0 1-1-.8L3 8.5Z" />
      <path d="M5.2 20.2h13.6" />
    </svg>
  );
}

/** Tab 图标：综合榜用皇冠，其余用维度图标；颜色由父级 currentColor 决定 */
function TabIcon({ dim }: { dim: LeaderDim }) {
  if (dim === 'overall') return <CrownGlyph size={14} strokeWidth={1.8} />;
  const Icon = DIM_ICON[dim];
  return <Icon size={14} strokeWidth={1.9} aria-hidden="true" />;
}

/** 维度主色（展示区文字色 / 描边 / 装饰） */
const EMBLEM_INK: Record<LeaderDim, string> = {
  overall: '#8A6A22',
  cities: '#2B5B84',
  attractions: '#A87C24',
  food: '#C9652B',
  culture: '#6B4F8C'
};

/** 极淡底色（展示区背景，与 DIM_STYLE.soft 同源，综合榜用古铜金浅底） */
const EMBLEM_TINT: Record<LeaderDim, string> = {
  overall: '#FBF4E2',
  cities: '#E8F0F6',
  attractions: '#FBF4E2',
  food: '#FCEEE4',
  culture: '#F0EBF6'
};

/** 金属渐变四段：暗 → 主色 → 高光 → 中（保证浅底上也立得住） */
const EMBLEM_GRAD: Record<LeaderDim, [string, string, string, string]> = {
  overall: ['#7C5A16', '#D4A843', '#FBF0CB', '#9C7220'],
  cities: ['#153B54', '#3B739E', '#BBD8EA', '#20506E'],
  attractions: ['#7C5A16', '#D4A843', '#F7E3B0', '#9C7220'],
  food: ['#8A3B12', '#D97736', '#F8CFAC', '#B25720'],
  culture: ['#3B2A50', '#7B5E9B', '#D4C1E8', '#543C70']
};

/**
 * 维度大徽章：手写 24 栅格线稿 + 金属渐变描边。
 * 不用 lucide 是因为它的 stroke 写死 currentColor，拿不到渐变质感。
 */
function EmblemGlyph({ dim, size = 48 }: { dim: LeaderDim; size?: number }) {
  const id = `lb-emblem-${dim}`;
  const g = EMBLEM_GRAD[dim];
  const s = {
    fill: 'none',
    stroke: `url(#${id})`,
    strokeWidth: 1.28,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const
  };

  return (
    <svg viewBox="0 0 24 24" width={size} height={size} aria-hidden="true" className="relative">
      <defs>
        <linearGradient id={id} x1="3" y1="21" x2="21" y2="3" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor={g[0]} />
          <stop offset="38%" stopColor={g[1]} />
          <stop offset="56%" stopColor={g[2]} />
          <stop offset="100%" stopColor={g[3]} />
        </linearGradient>
      </defs>

      {dim === 'overall' ? (
        <>
          <path d="M3 8.5 7.6 11 12 4.8 16.4 11 21 8.5l-1.7 9.2a1 1 0 0 1-1 .8H5.7a1 1 0 0 1-1-.8L3 8.5Z" {...s} />
          <path d="M5.2 20.2h13.6" {...s} />
        </>
      ) : dim === 'cities' ? (
        <>
          <path d="M3 20.4h18" {...s} />
          <path d="M5.4 20.4V10.4h5.1v10" {...s} />
          <path d="M7.2 13.2h1.5M7.2 16.3h1.5" {...s} />
          <path d="M13.3 20.4V5.6h5.3v14.8" {...s} />
          <path d="M15.3 8.6h1.3M15.3 11.7h1.3M15.3 14.8h1.3" {...s} />
          <path d="M15.9 5.6V3" {...s} />
        </>
      ) : dim === 'attractions' ? (
        <>
          <path d="M2.8 19.6h18.4" {...s} />
          <path d="M3.2 19.6 9.5 7.9l2.9 5.2 2.3-3.7 6 10.2" {...s} />
          <path d="M7.9 10.8 9.5 12.2l1.6-1.4" {...s} />
          <circle cx="18.2" cy="6.4" r="2" {...s} />
        </>
      ) : dim === 'food' ? (
        <>
          <path d="M3.6 11.9h16.8c0 4.9-3.7 8.4-8.4 8.4s-8.4-3.5-8.4-8.4Z" {...s} />
          <path d="M11.6 11.6 10.2 2.9" {...s} />
          <path d="M14.6 11.6 15.8 2.7" {...s} />
        </>
      ) : (
        <>
          <path d="M12 2.2v1.6" {...s} />
          <path d="M12 3.8 8.2 8.6h7.6L12 3.8Z" {...s} />
          <path d="M9.6 8.6v2.6h4.8V8.6" {...s} />
          <path d="M12 11.2 5.4 16.3h13.2L12 11.2Z" {...s} />
          <path d="M8.4 16.3v2.9h7.2v-2.9" {...s} />
          <path d="M5 19.2h14" {...s} />
        </>
      )}
    </svg>
  );
}

/** 头像：昵称首字 + 前三名金属描边 */
function Avatar({ name, rank }: { name: string; rank: number }) {
  const metal = rank <= 3 ? METAL[rank - 1] : null;
  const initial = String(name || '?').trim().slice(0, 1).toUpperCase() || '?';
  return (
    <span
      className="relative inline-flex shrink-0 rounded-full p-[2px]"
      style={{ background: metal ? metal.ring : '#EDE9E3' }}
      aria-hidden="true"
    >
      <span
        className="flex h-9 w-9 items-center justify-center rounded-full bg-white text-[13px] font-bold"
        style={{ color: metal ? metal.ink : '#78716C' }}
      >
        {initial}
      </span>
      {metal ? (
        <span
          className="pointer-events-none absolute inset-0 rounded-full"
          style={{ boxShadow: `inset 0 1px 1px rgba(255,255,255,0.7), 0 2px 8px ${metal.glow}` }}
        />
      ) : null}
    </span>
  );
}

type Status = 'loading' | 'ready' | 'signin' | 'error';

export default function LeaderboardClient({
  stats,
  locale
}: {
  stats: LevelStats;
  locale: string;
}) {
  const t = useTranslations();
  const user = useAuthUser();
  const checkins = useCheckins();
  const guestScore = useMemo(() => calcScore(countByType(checkins).counts), [checkins]);
  const [guestRank, setGuestRank] = useState<AnonRankInfo | null>(null);
  useEffect(() => {
    if (user) return;
    let alive = true;
    void fetchRank(guestScore).then((info) => {
      if (alive) setGuestRank(info);
    });
    return () => {
      alive = false;
    };
  }, [user, guestScore]);

  const [tab, setTab] = useState<LeaderDim>('overall');
  const [status, setStatus] = useState<Status>('loading');
  const [publicRows, setPublicRows] = useState<PublicLeaderRow[]>([]);
  const [errCode, setErrCode] = useState('');
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let cancelled = false;
    setStatus('loading');
    setErrCode('');

    fetchPublicRows()
      .then((list) => {
        if (cancelled) return;
        setPublicRows(list);
        setErrCode(list.length ? '' : 'EMPTY_RESULT');
        setStatus(list.length ? 'ready' : 'error');
      })
      .catch((err: Error) => {
        if (cancelled) return;
        setPublicRows([]);
        setErrCode(err?.message || 'UNKNOWN');
        setStatus('error');
      });

    return () => {
      cancelled = true;
    };
    // 带上 user?.uid：登录弹窗登录成功后不必刷新页面，会自动重新拉一次榜单
  }, [tab, reloadKey, user?.uid]);

  // 云函数按综合分排序；各维度榜必须在客户端按该维度重新排序，否则切 Tab 前列不变
  const rows = useMemo(
    () =>
      [...publicRows].sort((a, b) => {
        const av = tab === 'overall' ? a.score : a.counts[tab as Dim];
        const bv = tab === 'overall' ? b.score : b.counts[tab as Dim];
        return bv - av;
      }),
    [publicRows, tab]
  );
  const currentGuestId = guestUuid();
  const TOP_LIMIT = 50;
  const isMine = (row: PublicLeaderRow) =>
    (!!user && (row.openid === user.uid || row.openid === user.email)) ||
    (!user && !!currentGuestId && row.uuid === currentGuestId);
  const myIndex = rows.findIndex(isMine);
  const topRows = rows.slice(0, TOP_LIMIT);
  const outsideMe = myIndex >= TOP_LIMIT ? { row: rows[myIndex], rank: myIndex + 1 } : null;

  /** 错误码 → 可读提示 */
  function errorText(code: string) {
    if (code === 'NOT_CONFIGURED' || code === 'EMPTY_RESULT') return t('leaderboard_err_config');
    if (code === 'TIMEOUT') return t('leaderboard_err_timeout');
    return t('leaderboard_err_function');
  }

  /** 名次：前三名金属渐变数字，其余灰色数字 */
  function rankCell(rank: number) {
    if (rank <= 3) {
      const metal = METAL[rank - 1];
      return (
        <span
          className="inline-block text-[17px] font-black leading-none tabular-nums"
          style={{
            backgroundImage: metal.text,
            WebkitBackgroundClip: 'text',
            backgroundClip: 'text',
            color: 'transparent',
            filter: `drop-shadow(0 1px 0 ${metal.glow})`
          }}
          aria-label={String(rank)}
        >
          {rank}
        </span>
      );
    }
    return <span className="text-xs tabular-nums text-gray-400">{rank}</span>;
  }

  /** 该行称号：综合榜用 level_badge_*，其余用 title_<dim>_<tier> */
  function titleOf(row: (typeof rows)[number]) {
    if (tab === 'overall') {
      return t(getOverallLevel(row.score, stats).badgeKey as any);
    }
    return t(getDimLevel(tab as Dim, row.counts[tab as Dim], stats).titleKey as any);
  }

  /** 统一渲染一行：榜外自己的行也复用它，保证高亮/认领逻辑一致 */
  function renderRow(row: PublicLeaderRow, rank: number) {
    const mine = isMine(row);
    return (
      <li
        key={`${row.openid || row.uuid}-${rank}`}
        className={
          'flex items-center gap-3 px-3 py-2.5 sm:px-4 ' +
          (mine ? 'bg-[#FFF8E6] ring-2 ring-inset ring-[#D4A843]/50' : '')
        }
      >
        <span className="flex w-6 shrink-0 justify-center">{rankCell(rank)}</span>
        <Avatar name={row.nickname} rank={rank} />
        <div className="min-w-0 flex-1">
          <p
            className={'truncate text-sm ' + (rank <= 3 ? 'font-bold' : 'font-medium text-ink')}
            style={rank <= 3 ? { color: METAL[rank - 1].ink } : undefined}
          >
            {row.nickname}
            {mine ? (
              <span className="ms-1.5 rounded bg-glaze/10 px-1.5 py-0.5 text-[10px] font-medium text-glaze">
                {!user ? t('you_anonymous_rank', { n: rank }) : t('rank_you')}
              </span>
            ) : null}
          </p>
          <p className="truncate text-[11px] text-gray-400">{titleOf(row)}</p>
        </div>
        <span className="shrink-0 text-sm font-semibold tabular-nums text-glaze">
          {valueOf(row as any, tab)}
        </span>
      </li>
    );
  }

  return (
    <main className="relative mx-auto max-w-3xl px-4 pb-28">
      <Link
        href={`/${locale}`}
        className="mb-4 inline-flex items-center gap-1 text-sm text-glaze hover:underline"
      >
        <span className="rtl:rotate-180">←</span> {t('web_back')}
      </Link>

      <h1 className="mb-1 flex items-center gap-2.5 text-2xl font-bold text-ink">
        {/* 金属桂冠：古铜金渐变描边，替掉原来的 🏆 Emoji */}
        <svg viewBox="0 0 24 24" width="26" height="26" fill="none" aria-hidden="true" className="shrink-0">
          <defs>
            <linearGradient id="lb-laurel" x1="4" y1="20" x2="20" y2="4" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#8A651B" />
              <stop offset="42%" stopColor="#D4A843" />
              <stop offset="62%" stopColor="#F9EDC0" />
              <stop offset="100%" stopColor="#A87C24" />
            </linearGradient>
          </defs>
          <path
            d="M12 20.4c-4.6 0-8.2-3.6-8.2-8.2 0-2.6 1.2-4.9 3-6.4M12 20.4c4.6 0 8.2-3.6 8.2-8.2 0-2.6-1.2-4.9-3-6.4"
            stroke="url(#lb-laurel)"
            strokeWidth="1.5"
            strokeLinecap="round"
          />
          <path
            d="M6.2 8.6c1.5.2 2.5 1.1 2.9 2.5M5.4 12.2c1.5 0 2.6.7 3.3 1.9M5.6 15.9c1.4-.2 2.6.3 3.5 1.3M17.8 8.6c-1.5.2-2.5 1.1-2.9 2.5M18.6 12.2c-1.5 0-2.6.7-3.3 1.9M18.4 15.9c-1.4-.2-2.6.3-3.5 1.3"
            stroke="url(#lb-laurel)"
            strokeWidth="1.3"
            strokeLinecap="round"
          />
          <path d="M12 5.2l1.05 2.13 2.35.34-1.7 1.66.4 2.34L12 10.57l-2.1 1.1.4-2.34-1.7-1.66 2.35-.34L12 5.2Z" fill="url(#lb-laurel)" />
        </svg>
        {t('leaderboard')}
      </h1>
      <p className="mb-1 text-xs text-gray-500">{t('leaderboard_sub')}</p>
      {status === 'ready' && rows.length > 0 ? (
        <p className="mb-3 text-[11px] text-gray-400">
          {rows.length <= TOP_LIMIT
            ? t('leaderboard_total_users', { n: rows.length })
            : t('leaderboard_showing_top', { n: rows.length })}
        </p>
      ) : (
        <div className="mb-3" />
      )}

      {/* Tab 切换：五个维度，各带专属单色图标 */}
      <div className="mb-4 flex flex-wrap gap-2">
        {TABS.map((k) => {
          const active = tab === k;
          const dimColor = k === 'overall' ? '#8A6A22' : DIM_STYLE[k as Dim].color;
          return (
            <button
              key={k}
              type="button"
              onClick={() => setTab(k)}
              aria-pressed={active}
              className={
                'inline-flex max-w-full items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-sm leading-snug transition ' +
                (active
                  ? 'border-glaze bg-glaze text-white shadow-sm'
                  : 'border-gray-300 bg-white text-gray-600 hover:border-glaze hover:text-glaze')
              }
            >
              <span className="shrink-0" style={{ color: active ? '#F3E7C8' : dimColor }}>
                <TabIcon dim={k} />
              </span>
              <span className="truncate">{t(TAB_LABEL[k] as any)}</span>
            </button>
          );
        })}
      </div>

      {/* 维度展示区：Tab 与列表之间。极淡维度底色 + 金属渐变大徽章 + Slogan。
          五层叠放、切 Tab 交叉淡入淡出，高度固定故不会顶跳。 */}
      <div
        className="pointer-events-none relative mb-4 h-[140px] overflow-hidden rounded-2xl border border-black/[0.05] sm:h-[158px]"
        aria-hidden="true"
      >
        {TABS.map((k) => {
          const active = tab === k;
          const ink = EMBLEM_INK[k];
          const tint = EMBLEM_TINT[k];
          return (
            <div
              key={k}
              className="absolute inset-0 flex items-center justify-center gap-5 px-6 transition-opacity duration-500 ease-out sm:gap-7"
              style={{ opacity: active ? 1 : 0 }}
            >
              {/* 底：极淡维度色 → 白 → 极淡维度色，斜向 */}
              <div
                className="absolute inset-0"
                style={{ background: `linear-gradient(128deg, ${tint} 0%, #FFFFFF 54%, ${tint} 100%)` }}
              />
              {/* 装饰：右上角淡淡的同心环，增加精致度 */}
              <svg
                className="absolute -end-14 -top-20 h-[240px] w-[240px]"
                viewBox="0 0 240 240"
                fill="none"
                style={{ color: ink, opacity: 0.11 }}
              >
                <circle cx="120" cy="120" r="118" stroke="currentColor" strokeWidth="1" />
                <circle cx="120" cy="120" r="94" stroke="currentColor" strokeWidth="1" />
                <circle cx="120" cy="120" r="70" stroke="currentColor" strokeWidth="1" />
              </svg>

              {/* 金属徽章：白瓷底 + 双层细环 + 渐变线稿，背后一圈柔光 */}
              <span
                className="relative flex h-[86px] w-[86px] shrink-0 items-center justify-center rounded-full bg-white/90 shadow-[0_12px_28px_-14px_rgba(28,25,23,0.35)] sm:h-[100px] sm:w-[100px]"
                style={{ border: `1px solid ${ink}2E` }}
              >
                <span
                  className="absolute -inset-7 rounded-full"
                  style={{ background: `radial-gradient(circle, ${ink}22 0%, ${ink}0D 46%, transparent 72%)` }}
                />
                <span
                  className="absolute inset-[6px] rounded-full"
                  style={{ border: `1px solid ${ink}1A` }}
                />
                <EmblemGlyph dim={k} size={52} />
              </span>

              {/* 徽章与文案之间的细分隔线（仅宽屏） */}
              <span
                className="hidden h-14 w-[2px] shrink-0 rounded-full sm:block"
                style={{ background: `linear-gradient(to bottom, transparent, ${ink}59, transparent)` }}
              />

              {/* 文案：维度名 + Slogan */}
              <div className="relative min-w-0 text-start">
                <p
                  className="text-[10px] font-semibold uppercase tracking-[0.22em] sm:text-[11px]"
                  style={{ color: ink }}
                >
                  {t(TAB_LABEL[k] as any)}
                </p>
                <p className="mt-2 text-balance text-[17px] font-bold leading-snug text-ink sm:text-[23px]">
                  {t(('rank_slogan_' + k) as any)}
                </p>
              </div>
            </div>
          );
        })}
      </div>

      {/* 访客匿名排名：先体验后再认领 */}
      {!user && guestRank && Number.isFinite(guestRank.percentile) ? (
        <div className="mb-3 rounded-2xl border border-[#D4A843]/40 bg-gradient-to-r from-[#FBF8F0] to-white p-4 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="min-w-0">
              <p className="text-sm font-bold text-ink">{t('anonymous_traveler')}</p>
              <p className="mt-0.5 text-[12px] font-semibold text-[#A6762A]">
                {rankMessage(t, guestRank)}
              </p>
            </div>
            <button
              type="button"
              onClick={() => window.dispatchEvent(new Event('tt-open-signin'))}
              className="rounded-full bg-glaze px-4 py-2 text-[11.5px] font-semibold text-white transition hover:bg-glaze-dark"
            >
              {t('claim_rank_button')}
            </button>
          </div>
        </div>
      ) : null}

      {/* 榜单已正常加载时只提示「登录后能上榜」；
          signin 态已有完整的登录引导卡片，这里不再重复一条横幅 */}
      {!user && status !== 'signin' ? (
        <p className="mb-3 rounded-xl bg-amber-50 px-3 py-2 text-xs text-amber-800">
          {t('leaderboard_need_login')}
        </p>
      ) : null}

      {/* 列表 */}
      <section className="overflow-hidden rounded-2xl bg-white shadow-sm">
        {status === 'loading' ? (
          <div className="space-y-2 p-4" aria-busy="true" aria-live="polite">
            {Array.from({ length: 8 }).map((_, i) => (
              <div key={i} className="h-10 animate-pulse rounded-lg bg-gray-100" />
            ))}
          </div>
        ) : status === 'error' ? (
          <div className="px-4 py-12 text-center">
            <p className="text-sm font-medium text-red-600">{t('leaderboard_error')}</p>
            <p className="mx-auto mt-1.5 max-w-sm break-words text-xs text-gray-500">
              {errorText(errCode)}
            </p>
            <button
              type="button"
              onClick={() => setReloadKey((k) => k + 1)}
              className="mt-4 rounded-full bg-glaze px-5 py-2 text-xs font-semibold text-white transition hover:opacity-90"
            >
              {t('leaderboard_retry')}
            </button>
          </div>
        ) : rows.length === 0 ? (
          <p className="px-4 py-14 text-center text-sm text-gray-500">{t('leaderboard_empty')}</p>
        ) : (
          <ul className="divide-y divide-gray-100">
            {topRows.map((row, i) => renderRow(row, i + 1))}
            {outsideMe ? (
              <>
                <li aria-hidden="true" className="px-4 py-2 text-center text-xs tracking-[0.4em] text-gray-300">
                  ···
                </li>
                {renderRow(outsideMe.row, outsideMe.rank)}
              </>
            ) : null}
          </ul>
        )}
      </section>


      {!user && guestRank ? (
        <div className="fixed inset-x-0 bottom-0 z-40 border-t border-[#D4A843]/40 bg-white/95 px-4 py-3 shadow-[0_-8px_28px_rgba(43,91,132,0.16)] backdrop-blur">
          <div className="mx-auto flex max-w-3xl flex-wrap items-center justify-between gap-3">
            <div className="min-w-0">
              <p className="truncate text-[12.5px] font-bold text-ink">{rankMessage(t, guestRank)}</p>
              <p className="mt-0.5 truncate text-[11px] text-gray-500">{t('claim_rank_button')}</p>
            </div>
            <button
              type="button"
              onClick={() => window.dispatchEvent(new Event('tt-open-signin'))}
              className="shrink-0 animate-pulse rounded-full bg-gradient-to-r from-[#D4A843] to-[#F0C96A] px-5 py-2.5 text-[12px] font-extrabold text-[#20180A] shadow-[0_6px_20px_rgba(212,168,67,0.45)] transition hover:scale-[1.03]"
            >
              {t('leaderboard_signin_action')} →
            </button>
          </div>
        </div>
      ) : null}
      <p className="mt-3 text-center text-[11px] text-gray-400">{t('leaderboard_footnote')}</p>
    </main>
  );
}
