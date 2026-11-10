'use client';

// lib/profile-store.ts —— 用户资料（昵称）读写，CloudBase 集合 web_profiles
//
// 字段：_openid（自动）、nickname、updated_at
// 写入语义：本用户已存在资料则 update 覆盖，否则 add 新建（等价 upsert）。
// 失败一律静默返回 null/false，由 UI 决定提示，绝不抛错。
import { getCachedUser, getDB, isCloudBaseConfigured } from './cloudbase';

export const PROFILE_COLLECTION = 'web_profiles';

const TIMEOUT = 6000;

function withTimeout<T>(p: Promise<T>, ms = TIMEOUT): Promise<T> {
  return Promise.race([
    p,
    new Promise<T>((_, reject) => setTimeout(() => reject(new Error('cloudbase timeout')), ms))
  ]);
}

function cloudReady(): boolean {
  return isCloudBaseConfigured() && !!getCachedUser();
}

export interface UserProfile {
  nickname: string;
  updatedAt: number;
}

/** 读取当前用户的资料；未登录/失败返回 null */
export async function fetchMyProfile(): Promise<UserProfile | null> {
  if (typeof window === 'undefined' || !cloudReady()) return null;
  try {
    const db = await getDB();
    if (!db) return null;
    const res: any = await withTimeout(
      db.collection(PROFILE_COLLECTION).limit(1).get()
    );
    const row = (res?.data ?? [])[0];
    if (!row || typeof row.nickname !== 'string') return null;
    return {
      nickname: row.nickname,
      updatedAt: row.updated_at ? new Date(row.updated_at).getTime() : 0
    };
  } catch (err) {
    console.warn('[profile] 读取资料失败：', err);
    return null;
  }
}

/** 保存昵称（upsert）；成功返回 true */
export async function saveMyProfile(nickname: string): Promise<boolean> {
  const name = nickname.trim().slice(0, 32);
  if (!name) return false;
  if (typeof window === 'undefined' || !cloudReady()) return false;

  try {
    const db = await getDB();
    if (!db) return false;
    const col = db.collection(PROFILE_COLLECTION);

    // 先查是否已有本用户资料
    let existingId: string | null = null;
    try {
      const res: any = await withTimeout(col.limit(1).get());
      const row = (res?.data ?? [])[0];
      if (row?._id) existingId = row._id;
    } catch {
      /* 查不到就当新建 */
    }

    if (existingId) {
      await withTimeout(col.doc(existingId).update({ nickname: name, updated_at: new Date().toISOString() }));
    } else {
      await withTimeout(col.add({ nickname: name, updated_at: new Date().toISOString() }));
    }
    return true;
  } catch (err) {
    console.warn('[profile] 保存资料失败：', err);
    return false;
  }
}

/** 拉取全部资料（排行榜用）：_openid → nickname。失败返回空 Map */
export async function fetchAllProfiles(): Promise<Map<string, string>> {
  const map = new Map<string, string>();
  if (typeof window === 'undefined' || !isCloudBaseConfigured()) return map;

  try {
    const db = await getDB();
    if (!db) return map;
    const col = db.collection(PROFILE_COLLECTION);

    const PAGE = 100;
    let skip = 0;
    // 最多 10 页（1000 条），避免异常数据导致死循环
    for (let i = 0; i < 10; i++) {
      const res: any = await withTimeout(col.skip(skip).limit(PAGE).get());
      const rows: any[] = res?.data ?? [];
      rows.forEach((r) => {
        if (r?._openid && typeof r.nickname === 'string' && r.nickname.trim()) {
          map.set(String(r._openid), r.nickname.trim());
        }
      });
      if (rows.length < PAGE) break;
      skip += PAGE;
    }
  } catch (err) {
    console.warn('[profile] 拉取资料列表失败（排行榜将回退默认昵称）：', err);
  }
  return map;
}

/** 默认昵称：Traveler_<openid 后 4 位> */
export function defaultNickname(openid: string): string {
  const tail = String(openid || '').replace(/[^a-zA-Z0-9]/g, '').slice(-4) || '0000';
  return `Traveler_${tail}`;
}
