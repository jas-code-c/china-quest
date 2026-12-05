'use client';

// lib/leaderboard.ts —— 排行榜数据层（方案 A：云函数聚合）
//
// 客户端**不再直连数据库**拉全量打卡（在「仅创建者可读写」下本来就只能读到自己），
// 改为调用云函数 getLeaderboard —— 云函数以管理员权限读全量、聚合、排序后只回 Top 50。
// 好处：打卡明细不出服务端，隐私安全；客户端也不用下载几万条记录。
//
// 调用链：app.callFunction({ name:'getLeaderboard', data:{ dimension } }) → { result: payload }
// 失败分类：
//   · 匿名调用被 CloudBase 拒绝（最常见）→ NEED_SIGNIN，UI 给「去登录」，不暴露红色技术报错
//   · 配置缺失 / 超时 / 空响应 → 技术错误，UI 才显示「加载失败 + 重试」
import { getCachedUser, getCloudbaseApp, isCloudBaseConfigured } from './cloudbase';
import type { Counts } from './level';

/** 未登录或登录态失效：UI 显示优雅的登录引导，而不是报错 */
export const NEED_SIGNIN = 'NEED_SIGNIN';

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

/** CloudBase SDK / 云函数抛回来的鉴权类错误文案 */
const AUTH_ERROR_RE = /unauth|credential|login|sign[_\s-]?in|permission|forbidden|not\s+authorized|登录|鉴权|权限/i;

function authErrorText(raw: unknown): string {
  const x: any = raw ?? {};
  return [x.code, x.message, x.error, x.errorMessage, typeof raw === 'string' ? raw : '']
    .filter(Boolean)
    .join(' ');
}

/**
 * 这次失败该不该归为「先登录」。
 * 云函数本身用管理员权限读全量、不需要 openid，但 Web SDK 的 callFunction 在**匿名态**下
 * 会被网关直接拒（unauthenticated / MISSING_CREDENTIALS）—— 这是游客访问排行榜失败的真正原因。
 * 排序数据本身公开，所以仍然先发请求；只有失败时才做这个归因。
 */
function shouldPromptSignIn(raw: unknown, code: string, wasSignedIn: boolean): boolean {
  // 明确离线时不伪装成登录问题：网络故障/服务器宕机要让用户看到真实的加载失败
  if (typeof navigator !== 'undefined' && navigator.onLine === false) return false;
  // SDK 或云函数明说鉴权失败 → 一定是登录态问题（幽灵登录态也算）
  if (AUTH_ERROR_RE.test(authErrorText(raw))) return true;
  // 请求发出时没有登录态，通用调用失败 / ok:false 绝大多数就是匿名被拒；
  // 统一按「去登录」处理，不把技术错误暴露给游客
  if (!wasSignedIn && (code === 'CALL_FAILED' || code === 'FUNCTION_ERROR')) return true;
  return false;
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

    // 请求发出前先检查登录态（游客也照常请求，排名本身是公开数据）；
    // 用快照而不是失败时再读，避免请求期间刚好登录导致归因漂移。
    const wasSignedIn = !!getCachedUser();

    let res: any;
    try {
      res = await withTimeout(
        app.callFunction({ name: FUNCTION_NAME, data: { dimension } })
      );
    } catch (err: any) {
      if (err?.message === 'TIMEOUT') throw new Error('TIMEOUT');
      if (shouldPromptSignIn(err, 'CALL_FAILED', wasSignedIn)) throw new Error(NEED_SIGNIN);
      throw new Error('CALL_FAILED');
    }

    const payload: RawPayload | undefined = res?.result;
    if (!payload) {
      // 匿名被拒时 SDK 可能只给一个空 result，同样按登录引导处理
      if (shouldPromptSignIn(res, 'CALL_FAILED', wasSignedIn)) throw new Error(NEED_SIGNIN);
      throw new Error('EMPTY_RESULT');
    }
    if (payload.ok === false) {
      // 云函数把鉴权失败包在 ok:false 里返回时，同样走登录引导
      if (shouldPromptSignIn(payload.message || payload, 'FUNCTION_ERROR', wasSignedIn)) {
        throw new Error(NEED_SIGNIN);
      }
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
