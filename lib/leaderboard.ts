'use client';

// lib/leaderboard.ts —— 排行榜数据层（方案 A：云函数聚合）
//
// 客户端**不再直连数据库**拉全量打卡（在「仅创建者可读写」下本来就只能读到自己），
// 改为调用云函数 getLeaderboard —— 云函数以管理员权限读全量、聚合、排序后只回 Top 50。
// 好处：打卡明细不出服务端，隐私安全；客户端也不用下载几万条记录。
//
// 调用链：app.callFunction({ name:'getLeaderboard', data:{ dimension } }) → { result: payload }
// 任何失败都抛出带可读信息的 Error，由 UI 展示「加载失败 + 重试」，不会白屏。
import { getCloudbaseApp, isCloudBaseConfigured } from './cloudbase';
import type { Counts } from './level';

export type LeaderDim = 'overall' | 'cities' | 'attractions' | 'food' | 'culture';

export interface LeaderRow {
  openid: string;
  nickname: string;
  counts: Counts;
  score: number;
  total: number;
}

export interface LeaderboardPayload {
  dimension: LeaderDim;
  totalUsers: number;
  truncated: boolean;
  generatedAt: string;
  rows: LeaderRow[];
}

/** 云函数原始返回（宽松类型，避免 TS 因运行时结构报错） */
interface RawPayload {
  ok?: boolean;
  dimension?: string;
  totalUsers?: number;
  truncated?: boolean;
  generatedAt?: string;
  message?: string;
  rows?: any[];
}

const FUNCTION_NAME = 'getLeaderboard';
const CALL_TIMEOUT = 12000;

/** 同一会话内按维度缓存（切 Tab 不重复请求） */
const cache = new Map<LeaderDim, LeaderboardPayload>();
const inflight = new Map<LeaderDim, Promise<LeaderboardPayload>>();

export function clearLeaderboardCache() {
  cache.clear();
  inflight.clear();
}

function normalizeCounts(c: any): Counts {
  return {
    cities: Number(c?.cities) || 0,
    attractions: Number(c?.attractions) || 0,
    food: Number(c?.food) || 0,
    culture: Number(c?.culture) || 0
  };
}

function normalizeRow(r: any): LeaderRow {
  return {
    openid: String(r?.openid ?? ''),
    nickname: String(r?.nickname ?? ''),
    counts: normalizeCounts(r?.counts),
    score: Number(r?.score) || 0,
    total: Number(r?.total) || 0
  };
}

function withTimeout<T>(p: Promise<T>, ms = CALL_TIMEOUT): Promise<T> {
  return Promise.race([
    p,
    new Promise<T>((_, reject) => setTimeout(() => reject(new Error('TIMEOUT')), ms))
  ]);
}

/**
 * 拉取指定维度的排行榜（Top 50）。
 * @param dimension 维度
 * @param force 跳过缓存强制刷新
 */
export async function fetchLeaderboard(
  dimension: LeaderDim,
  force = false
): Promise<LeaderboardPayload> {
  if (!force && cache.has(dimension)) return cache.get(dimension)!;
  if (!force && inflight.has(dimension)) return inflight.get(dimension)!;

  const task = (async (): Promise<LeaderboardPayload> => {
    if (!isCloudBaseConfigured()) {
      throw new Error('NOT_CONFIGURED');
    }

    const app = await getCloudbaseApp();
    if (!app) throw new Error('NOT_CONFIGURED');

    let res: any;
    try {
      res = await withTimeout(
        app.callFunction({ name: FUNCTION_NAME, data: { dimension } })
      );
    } catch (err: any) {
      // 区分超时 / 函数未部署，便于 UI 给出可操作提示
      if (err?.message === 'TIMEOUT') throw new Error('TIMEOUT');
      throw new Error('CALL_FAILED');
    }

    const payload: RawPayload | undefined = res?.result;
    if (!payload) throw new Error('EMPTY_RESULT');
    if (payload.ok === false) {
      throw new Error(payload.message || 'FUNCTION_ERROR');
    }

    const out: LeaderboardPayload = {
      dimension: (payload.dimension as LeaderDim) || dimension,
      totalUsers: Number(payload.totalUsers) || 0,
      truncated: !!payload.truncated,
      generatedAt: payload.generatedAt || '',
      rows: Array.isArray(payload.rows) ? payload.rows.map(normalizeRow) : []
    };

    cache.set(dimension, out);
    return out;
  })();

  inflight.set(dimension, task);
  try {
    return await task;
  } finally {
    inflight.delete(dimension);
  }
}

/** 取某行在指定维度下的数值（UI 展示用） */
export function valueOf(row: LeaderRow, dim: LeaderDim): number {
  return dim === 'overall' ? row.score : row.counts[dim as keyof Counts];
}
