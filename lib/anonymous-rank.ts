'use client';

// lib/anonymous-rank.ts —— 访客排行榜客户端封装
// 打卡后静默上报最高分；Profile / 排行榜查 Top X%；登录成功后认领匿名排名。

import { calcScore } from './level';
import { countByType, type Checkin } from './checkins';
import { clearAnonymousUuid, getAnonymousUuid } from './anonymous-id';

export interface AnonRankInfo {
  ok?: boolean;
  /** Top X% */
  percentile: number;
  /** 击败 Y% */
  beat: number;
  rank: number;
  total: number;
  score: number;
}

export interface PublicLeaderRow {
  uuid: string;
  openid: string;
  nickname: string;
  score: number;
  counts: { cities: number; attractions: number; food: number; culture: number };
  isNpc: boolean;
  isAnon: boolean;
  updatedAt: number;
}

/** 公开榜单：未登录也能读，非敏感字段 */
export async function fetchPublicRows(): Promise<PublicLeaderRow[]> {
  try {
    const res = await fetch('/api/leaderboard/rows', { cache: 'no-store' });
    if (!res.ok) return [];
    const payload = (await res.json()) as { ok?: boolean; rows?: PublicLeaderRow[] };
    return Array.isArray(payload.rows) ? payload.rows : [];
  } catch {
    return [];
  }
}

/** 当前访客匿名 UUID，用于高亮自己在榜单中的行 */
export function guestUuid(): string {
  return getAnonymousUuid();
}

/**
 * 小样本心理补偿：总人数 <= 50 且进入前十时，直接亮排名，不用「Top 50%」打击用户。
 * 总人数超过 50 或排名靠后时，才回到真实的 Top X%。
 */
export function rankMessage(
  t: (key: string, values?: Record<string, string | number>) => string,
  info: AnonRankInfo
): string {
  // 排名 + Top X% + 击败 Y% 三值同时给出，且分别绑定不同数据源，杜绝中英文语义错位。
  return `${t('rank_world_hot', { n: info.rank })} · ${t('top_percent_travelers', { x: info.percentile })} · ${t('beat_percent_travelers', { x: info.beat })}`;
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
