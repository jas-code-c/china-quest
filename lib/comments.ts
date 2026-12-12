'use client';

// lib/comments.ts —— 行程 / 路线的旅行者留言（CloudBase web_comments）
//
// 集合字段：_openid（SDK 自动写入）、targetId、content、nickname、created_at
// 读取公开（所有用户可读）；写入需登录。限流 1 分钟 1 条，在组件侧配合 localStorage。
import { getCachedUser, getCloudbaseApp, getDB, isCloudBaseConfigured } from './cloudbase';
import { defaultNickname, fetchMyProfile } from './profile-store';

const COLLECTION = 'web_comments';
const TIMEOUT = 6000;

export interface TravelComment {
  id: string;
  content: string;
  nickname: string;
  createdAt: number;
  owner?: string;
  /** 乐观更新时的临时条目 */
  pending?: boolean;
}

function withTimeout<T>(p: Promise<T>, ms = TIMEOUT): Promise<T> {
  return Promise.race([
    p,
    new Promise<T>((_, reject) => setTimeout(() => reject(new Error('cloudbase timeout')), ms))
  ]);
}

/** 未登录/凭证缺失属于预期状态，静默处理，不污染控制台 */
function isUnauthenticated(err: unknown): boolean {
  const msg = err instanceof Error ? err.message : String(err || '');
  return /unauthenticated|credentials not found|missing credentials|login required|not signed in/i.test(msg);
}

export function commentsAvailable(): boolean {
  return isCloudBaseConfigured();
}

/**
 * 当前用户的「留言显示名」。
 * 优先级：web_profiles.nickname（用户在个人中心设置的昵称）→ Traveler_xxxx 兜底。
 * 未登录返回空串。任何云端异常都静默降级，绝不让发留言失败。
 */
export async function resolveNickname(): Promise<string> {
  const user = getCachedUser();
  if (!user) return '';

  try {
    const prof = await fetchMyProfile();
    const nick = String(prof?.nickname || '').trim();
    if (nick) return nick.slice(0, 32);
  } catch (err) {
    console.warn('[comments] 读取昵称失败，回退默认名：', err);
  }

  // 注意：_openid 由服务端写入、前端拿不到，这里用登录 uid 的尾 4 位兜底
  return defaultNickname(user.uid);
}

function toComment(doc: any): TravelComment {
  return {
    id: String(doc?._id || Math.random().toString(36).slice(2)),
    content: String(doc?.content || ''),
    nickname: String(doc?.nickname || ''),
    createdAt: doc?.created_at ? new Date(doc.created_at).getTime() : Date.now(),
    owner: typeof doc?._openid === 'string' ? doc._openid : undefined
  };
}

/** 时间倒序拉取；失败返回 null */
export async function fetchComments(targetId: string): Promise<TravelComment[] | null> {
  // 未登录不发需要凭证的云 DB 请求；组件会显示「登录后查看评论」
  if (!targetId || typeof window === 'undefined' || !commentsAvailable()) return null;
  if (!getCachedUser()) return [];
  try {
    const db = await getDB();
    if (!db) return null;
    const res: any = await withTimeout(
      db.collection(COLLECTION).where({ targetId }).orderBy('created_at', 'desc').limit(50).get()
    );
    return (res?.data ?? []).map(toComment).filter((c: TravelComment) => c.content);
  } catch (err) {
    if (!isUnauthenticated(err)) console.warn('[comments] 读取失败：', err);
    return null;
  }
}

export async function addComment(input: {
  targetId: string;
  content: string;
  /** 可传可不传；不传则现查 web_profiles 昵称，再兜底 Traveler_xxxx */
  nickname?: string;
}): Promise<TravelComment | null> {
  const user = getCachedUser();
  if (!user || typeof window === 'undefined' || !commentsAvailable()) return null;

  try {
    const db = await getDB();
    if (!db) return null;

    // 不信任调用方传入的空昵称，统一在这里兜底，避免又把邮箱前缀写进库
    const nickname = (input.nickname || '').trim().slice(0, 32) || (await resolveNickname()) || 'traveler';

    const row = {
      targetId: input.targetId,
      content: input.content.slice(0, 500),
      nickname,
      created_at: new Date().toISOString()
    };
    const res: any = await withTimeout(db.collection(COLLECTION).add(row));
    return {
      id: String(res?.id || res?._id || Math.random().toString(36).slice(2)),
      content: row.content,
      nickname: row.nickname,
      createdAt: Date.now(),
      owner: user.uid
    };
  } catch (err) {
    console.warn('[comments] 发送失败：', err);
    return null;
  }
}

// ---- 前端限流：同一用户对同一 target 1 分钟 1 条 ----

const RATE_KEY = 'tt_comment_rate';

export function lastCommentAt(targetId: string): number {
  if (typeof window === 'undefined') return 0;
  try {
    const raw = window.localStorage.getItem(RATE_KEY);
    const map = raw ? JSON.parse(raw) : {};
    return Number(map?.[targetId]) || 0;
  } catch {
    return 0;
  }
}

export function markCommentSent(targetId: string) {
  if (typeof window === 'undefined') return;
  try {
    const raw = window.localStorage.getItem(RATE_KEY);
    const map = raw ? JSON.parse(raw) : {};
    map[targetId] = Date.now();
    window.localStorage.setItem(RATE_KEY, JSON.stringify(map));
  } catch {
    /* 忽略 */
  }
}

// ─────────────────────────────────────────────────────────────
// 点赞 / 删除 / 作者等级
// ─────────────────────────────────────────────────────────────

const LIKE_COLLECTION = 'web_comment_likes';

export interface CommentLikeState {
  /** comment_id → 点赞数 */
  counts: Record<string, number>;
  /** 当前登录用户点过赞的 comment_id */
  mine: Set<string>;
}

/**
 * 拉取一批评论的点赞情况。
 * 云数据库的 `in` 查询有长度限制，这里按 10 个一批查；任何异常都退化成「全 0」，
 * 点赞数属于锦上添花的信息，绝不能因为它挂了影响评论列表。
 */
export async function fetchCommentLikes(commentIds: string[]): Promise<CommentLikeState> {
  const empty: CommentLikeState = { counts: {}, mine: new Set() };
  const ids = commentIds.filter((id) => id && !id.startsWith('pending_'));
  if (!ids.length || typeof window === 'undefined' || !commentsAvailable()) return empty;
  if (!getCachedUser()) return empty;

  try {
    const db = await getDB();
    if (!db) return empty;
    const cmd = (db as any).command;
    if (!cmd?.in) return empty;

    const me = getCachedUser()?.uid || '';
    const counts: Record<string, number> = {};
    const mine = new Set<string>();

    for (let i = 0; i < ids.length; i += 10) {
      const chunk = ids.slice(i, i + 10);
      const res: any = await withTimeout(
        db.collection(LIKE_COLLECTION).where({ comment_id: cmd.in(chunk) }).limit(1000).get()
      );
      for (const row of res?.data ?? []) {
        const cid = String(row?.comment_id || '');
        if (!cid) continue;
        counts[cid] = (counts[cid] || 0) + 1;
        if (me && row?._openid === me) mine.add(cid);
      }
    }
    return { counts, mine };
  } catch (err) {
    if (!isUnauthenticated(err)) console.warn('[comments] 读取点赞失败（按 0 处理）：', err);
    return empty;
  }
}

/**
 * 点赞 / 取消点赞。
 * 先查自己有没有点过：有就删（取消），没有就加。返回操作后的状态，失败返回 null。
 */
export async function toggleCommentLike(commentId: string, liked: boolean): Promise<boolean | null> {
  const user = getCachedUser();
  if (!user || typeof window === 'undefined' || !commentsAvailable()) return null;
  if (!commentId || commentId.startsWith('pending_')) return null;

  try {
    const db = await getDB();
    if (!db) return null;

    const res: any = await withTimeout(
      db.collection(LIKE_COLLECTION).where({ comment_id: commentId, _openid: user.uid }).limit(1).get()
    );
    const row = (res?.data ?? [])[0];

    if (liked) {
      // 取消点赞
      if (!row?._id) return false;
      await withTimeout(db.collection(LIKE_COLLECTION).doc(row._id).remove());
      return false;
    }

    if (row?._id) return true; // 已经点过，幂等
    await withTimeout(
      db.collection(LIKE_COLLECTION).add({
        comment_id: commentId,
        created_at: new Date().toISOString()
      })
    );
    return true;
  } catch (err) {
    console.warn('[comments] 点赞失败：', err);
    return null;
  }
}

/** 删除自己的评论（集合权限「仅创建者可写」保证别人删不掉） */
export async function deleteComment(commentId: string): Promise<boolean> {
  const user = getCachedUser();
  if (!user || typeof window === 'undefined' || !commentsAvailable()) return false;
  if (!commentId || commentId.startsWith('pending_')) return false;

  try {
    const db = await getDB();
    if (!db) return false;
    await withTimeout(db.collection(COLLECTION).doc(commentId).remove());
    return true;
  } catch (err) {
    console.warn('[comments] 删除失败：', err);
    return false;
  }
}

// ---- 作者等级：云函数 getUserLevels 聚合 web_checkins → 综合分 → Lv.N ----

/** 等级阈值接口结果（静态，随构建变化），进程内缓存一次 */
let levelStatsPromise: Promise<{ overallThresholds: number[] } | null> | null = null;

function loadLevelThresholds(): Promise<{ overallThresholds: number[] } | null> {
  if (levelStatsPromise) return levelStatsPromise;
  levelStatsPromise = (async () => {
    try {
      const res = await fetch('/api/level-stats');
      if (!res.ok) return null;
      const json: any = await res.json();
      return Array.isArray(json?.overallThresholds) ? json : null;
    } catch {
      return null;
    }
  })();
  return levelStatsPromise;
}

/**
 * 批量取作者等级（0..4）。
 *
 * 走云函数 `getUserLevels`，**不在客户端直接读 web_checkins** ——
 * 原始打卡明细（谁去过哪儿）只留在服务端；云函数用管理员权限聚合后只回
 * `{ openid: 综合分 }`，前端再用 /api/level-stats 的阈值换算成 Lv。
 *
 * 没有打卡记录 / 云函数失败 / 未登录 → 对应作者不出现在结果里，页面就不显示徽章。
 */
export async function fetchUserLevels(openids: string[]): Promise<Record<string, number>> {
  const ids = Array.from(new Set(openids.filter(Boolean))).slice(0, 50);
  const out: Record<string, number> = {};
  if (!ids.length || typeof window === 'undefined' || !commentsAvailable()) return out;
  if (!getCachedUser()) return out;

  try {
    const [{ levelIndexFromScore }, stats, app] = await Promise.all([
      import('./level'),
      loadLevelThresholds(),
      getCloudbaseApp()
    ]);
    if (!stats || !app) return out;

    const res: any = await withTimeout(
      app.callFunction({ name: 'getUserLevels', data: { openids: ids } }),
      8000
    );
    const payload = res?.result ?? res;
    const scores = payload?.scores || {};

    for (const [openid, score] of Object.entries(scores)) {
      const n = Number(score);
      if (Number.isFinite(n)) out[openid] = levelIndexFromScore(n, stats.overallThresholds);
    }
    return out;
  } catch (err) {
    if (!isUnauthenticated(err)) console.warn('[comments] 云函数 getUserLevels 调用失败（不显示徽章）：', err);
    return out;
  }
}
