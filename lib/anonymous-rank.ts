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
