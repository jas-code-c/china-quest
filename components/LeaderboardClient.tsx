'use client';

// components/LeaderboardClient.tsx —— 全球排行榜（数据来自云函数 getLeaderboard）
//
// 四维度 Tab 各自调用一次云函数（同维度结果在会话内缓存），
// 三态：loading 骨架屏 / error 可重试 / empty 空状态。
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useTranslations } from 'next-intl';
import { useAuthUser } from '@/lib/cloudbase';
import { fetchLeaderboard, valueOf, type LeaderDim, type LeaderboardPayload } from '@/lib/leaderboard';
import { getDimLevel, getOverallLevel, type Dim, type LevelStats } from '@/lib/level';

const TABS: LeaderDim[] = ['overall', 'cities', 'food', 'culture'];

const MEDALS = ['🥇', '🥈', '🥉'];
/** 前三名名次配色：金 / 银 / 铜 */
const RANK_COLOR = ['#B8860B', '#8A8A8A', '#A0522D'];

type Status = 'loading' | 'ready' | 'error';

export default function LeaderboardClient({
  stats,
  locale
}: {
  stats: LevelStats;
  locale: string;
}) {
  const t = useTranslations();
  const user = useAuthUser();

  const [tab, setTab] = useState<LeaderDim>('overall');
  const [status, setStatus] = useState<Status>('loading');
  const [data, setData] = useState<LeaderboardPayload | null>(null);
  const [errCode, setErrCode] = useState('');
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let cancelled = false;
    setStatus('loading');
    setErrCode('');

    fetchLeaderboard(tab, reloadKey > 0)
      .then((payload) => {
        if (cancelled) return;
        setData(payload);
        setStatus('ready');
      })
      .catch((err: Error) => {
        if (cancelled) return;
        setData(null);
        setErrCode(err?.message || 'UNKNOWN');
        setStatus('error');
      });

    return () => {
      cancelled = true;
    };
  }, [tab, reloadKey]);

  const rows = data?.rows ?? [];

  /** 错误码 → 可读提示 */
  function errorText(code: string) {
    if (code === 'NOT_CONFIGURED' || code === 'EMPTY_RESULT') return t('leaderboard_err_config');
    if (code === 'TIMEOUT') return t('leaderboard_err_timeout');
    return t('leaderboard_err_function');
  }

  /** 名次徽标 */
  function rankCell(rank: number) {
    if (rank <= 3) {
      return (
        <span className="text-lg leading-none" aria-label={String(rank)}>
          {MEDALS[rank - 1]}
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

  return (
    <main className="mx-auto max-w-3xl px-4 pb-16">
      <Link
        href={`/${locale}`}
        className="mb-4 inline-flex items-center gap-1 text-sm text-glaze hover:underline"
      >
        <span className="rtl:rotate-180">←</span> {t('web_back')}
      </Link>

      <h1 className="mb-1 flex items-center gap-2 text-2xl font-bold text-ink">
        <span aria-hidden="true">🏆</span>
        {t('leaderboard')}
      </h1>
      <p className="mb-1 text-xs text-gray-500">{t('leaderboard_sub')}</p>
      {status === 'ready' && data && data.totalUsers > 0 ? (
        <p className="mb-3 text-[11px] text-gray-400">
          {t('leaderboard_total_users', { n: data.totalUsers })}
        </p>
      ) : (
        <div className="mb-3" />
      )}

      {/* Tab 切换 */}
      <div className="mb-4 flex flex-wrap gap-2">
        {TABS.map((k) => {
          const active = tab === k;
          const label =
            k === 'overall'
              ? t('rank_overall')
              : k === 'cities'
                ? t('rank_cities')
                : k === 'food'
                  ? t('rank_food')
                  : t('rank_culture');
          return (
            <button
              key={k}
              type="button"
              onClick={() => setTab(k)}
              className={
                'max-w-full break-words rounded-full border px-4 py-1.5 text-sm leading-snug transition ' +
                (active
                  ? 'border-glaze bg-glaze text-white shadow-sm'
                  : 'border-gray-300 bg-white text-gray-600 hover:border-glaze hover:text-glaze')
              }
            >
              {label}
            </button>
          );
        })}
      </div>

      {/* 未登录提示 */}
      {!user ? (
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
            {rows.map((row, i) => {
              const rank = i + 1;
              const isMe = !!user && (row.openid === user.uid || row.openid === user.email);
              return (
                <li
                  key={row.openid}
                  className={
                    'flex items-center gap-3 px-3 py-2.5 sm:px-4 ' + (isMe ? 'bg-blue-50' : '')
                  }
                >
                  <span className="flex w-7 shrink-0 justify-center">{rankCell(rank)}</span>

                  <div className="min-w-0 flex-1">
                    <p
                      className={
                        'truncate text-sm ' + (rank <= 3 ? 'font-bold' : 'font-medium text-ink')
                      }
                      style={rank <= 3 ? { color: RANK_COLOR[rank - 1] } : undefined}
                    >
                      {row.nickname}
                      {isMe ? (
                        <span className="ms-1.5 rounded bg-glaze/10 px-1.5 py-0.5 text-[10px] font-medium text-glaze">
                          {t('rank_you')}
                        </span>
                      ) : null}
                    </p>
                    <p className="truncate text-[11px] text-gray-400">{titleOf(row)}</p>
                  </div>

                  <span className="shrink-0 text-sm font-semibold tabular-nums text-glaze">
                    {valueOf(row, tab)}
                  </span>
                </li>
              );
            })}
          </ul>
        )}
      </section>

      <p className="mt-3 text-center text-[11px] text-gray-400">{t('leaderboard_footnote')}</p>
    </main>
  );
}
