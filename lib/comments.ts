'use client';

// lib/comments.ts —— 行程 / 路线的旅行者留言（CloudBase web_comments）
//
// 集合字段：_openid（SDK 自动写入）、targetId、content、nickname、created_at
// 读取公开（所有用户可读）；写入需登录。限流 1 分钟 1 条，在组件侧配合 localStorage。
import { getCachedUser, getDB, isCloudBaseConfigured } from './cloudbase';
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
  if (!targetId || typeof window === 'undefined' || !commentsAvailable()) return null;
  try {
    const db = await getDB();
    if (!db) return null;
    const res: any = await withTimeout(
      db.collection(COLLECTION).where({ targetId }).orderBy('created_at', 'desc').limit(50).get()
    );
    return (res?.data ?? []).map(toComment).filter((c: TravelComment) => c.content);
  } catch (err) {
    console.warn('[comments] 读取失败：', err);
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
