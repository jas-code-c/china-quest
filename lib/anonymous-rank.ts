'use client';

// lib/anonymous-rank.ts —— 访客排行榜客户端封装
// 打卡后静默上报最高分；Profile / 排行榜查 Top X%；登录成功后认领匿名排名。

import { calcScore } from './level';
import { countByType, type Checkin } from './checkins';
import { clearAnonymousUuid, getAnonymousUuid } from './anonymous-id';

export interface AnonRankInfo {
  ok?: boolean;
  percentile: number;
  rank: number;
  total: number;
  score: number;
}

/**
 * 小样本心理补偿：总人数 <= 50 且进入前十时，直接亮排名，不用「Top 50%」打击用户。
 * 总人数超过 50 或排名靠后时，才回到真实的 Top X%。
 */
export function rankMessage(
  t: (key: string, values?: Record<string, string | number>) => string,
  info: AnonRankInfo
): string {
  if (info.total <= 50 && info.rank <= 10) return t('rank_world_hot', { n: info.rank });
  return t('top_percent_travelers', { x: info.percentile });
}

async function post(path: string, body: Record<string, unknown>): Promise<AnonRankInfo | null> {
  try {
    const res = await fetch(path, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
      cache: 'no-store'
    });
    if (!res.ok) return null;
    return (await res.json()) as AnonRankInfo;
  } catch {
    return null;
  }
}

/** 打卡后调用：用当前本地打卡算分并静默上报，返回 Top X% 信息 */
export async function reportGuestScore(checkins: Checkin[]): Promise<AnonRankInfo | null> {
  const uuid = getAnonymousUuid();
  if (!uuid || typeof checkins.length !== 'number') return null;
  const { counts } = countByType(checkins);
  const score = calcScore(counts);
  return post('/api/leaderboard/anonymous', { uuid, score });
}

/** Profile / 排行榜查询任意分数的排名 */
export async function fetchRank(score: number): Promise<AnonRankInfo | null> {
  if (!Number.isFinite(score) || score < 0) return null;
  try {
    const res = await fetch(`/api/leaderboard/percentile?score=${encodeURIComponent(String(score))}`, {
      cache: 'no-store'
    });
    if (!res.ok) return null;
    return (await res.json()) as AnonRankInfo;
  } catch {
    return null;
  }
}

/** 登录成功后认领匿名分数：Math.max 合并并由云端删除匿名记录 */
export async function claimAnonymousRank(userId: string): Promise<AnonRankInfo | null> {
  const uuid = getAnonymousUuid();
  if (!uuid || !userId) return null;
  const info = await post('/api/leaderboard/claim', { anonymousUuid: uuid, userId });
  if (info?.ok !== false) clearAnonymousUuid();
  return info;
}
