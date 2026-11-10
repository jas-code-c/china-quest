'use client';

// lib/checkins.ts —— 打卡状态：本地优先 + 登录后云端同步
//
// 混合读写策略：
//   · 未登录 / 未配置 CloudBase：只读写 localStorage（纯本地，功能完整）
//   · 已登录：本地立即写入（乐观更新，UI 无延迟），随后异步同步到 web_checkins 集合；
//             首次登录时把本地存量批量上传，之后从云端拉取并按 itemKey 合并。
//
// 防崩溃机制：
//   所有云端调用都包在 try/catch + 超时里，失败一律静默回退到 localStorage，
//   绝不向 UI 抛错、绝不让页面白屏。
//
// SSR 安全：所有 window / localStorage 访问都做了 typeof window 判断，
// 组件侧通过 useCheckins() 在 useEffect 中读取，避免 hydration mismatch。
import { useEffect, useState } from 'react';
import { getCachedUser, getDB, isCloudBaseConfigured, useAuthUser } from './cloudbase';

const KEY = 'travel_trace_checkins';
const EVENT = 'tt-checkin-change';
const COLLECTION = 'web_checkins';

/** 云端同步的 flush 标记：同一会话只做一次「本地存量上传」 */
const PUSHED_FLAG = 'tt_checkins_pushed';

/** 云端请求超时（ms）：超时即视为失败，退回本地 */
const CLOUD_TIMEOUT = 6000;

export interface Checkin {
  id: string; // 唯一 id，如 routeId|itemKey
  itemKey: string; // 规范 key（data 中的 it.key）
  type: string; // 条目类型 attractions/food/culture/tech/shopping
  checkedAt: number; // 打卡时间戳（ms）
}

interface ToggleInput {
  id: string;
  itemKey: string;
  type: string;
}

// ---------------- 本地层 ----------------

function safeParse(raw: string | null): Checkin[] {
  if (!raw) return [];
  try {
    const arr = JSON.parse(raw);
    if (!Array.isArray(arr)) return [];
    return arr.filter((c): c is Checkin => !!c && typeof c.itemKey === 'string');
  } catch {
    return [];
  }
}

function read(): Checkin[] {
  if (typeof window === 'undefined') return [];
  try {
    return safeParse(window.localStorage.getItem(KEY));
  } catch {
    return [];
  }
}

function write(list: Checkin[], silent = false) {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(KEY, JSON.stringify(list));
    if (!silent) window.dispatchEvent(new CustomEvent(EVENT));
  } catch {
    /* 忽略写入配额等异常 */
  }
}

// ---------------- 云端层 ----------------

/** 给 Promise 套超时，超时 reject，避免网络挂起阻塞 UI */
function withTimeout<T>(p: Promise<T>, ms = CLOUD_TIMEOUT): Promise<T> {
  return Promise.race([
    p,
    new Promise<T>((_, reject) => setTimeout(() => reject(new Error('cloudbase timeout')), ms))
  ]);
}

/** 当前是否应走云端（已配置 + 已登录） */
function cloudEnabled(): boolean {
  return isCloudBaseConfigured() && !!getCachedUser();
}

/** 从打卡记录里取所在城市 id：优先用 id 的 "routeId|itemKey" 前半段，退化到解析 itemKey */
export function cityIdOf(c: Checkin): string | null {
  const rawId = String(c.id || '');
  if (rawId.includes('|')) return rawId.split('|')[0] || null;
  // 兜底：route_<cityId>_<attr|food|cul|shop|tech>_<n>
  const m = String(c.itemKey || '').match(/^route_(.+?)_(attr|food|cul|shop|tech)_\d+$/);
  return m ? m[1] : null;
}

/** 统计四维数量 + 总打卡数（城市按 routeId 去重） */
export function countByType(checkins: Checkin[]): {
  counts: { cities: number; attractions: number; food: number; culture: number };
  total: number;
  techCount: number;
} {
  const counts = { cities: 0, attractions: 0, food: 0, culture: 0 };
  const seen = new Set<string>();
  const citySet = new Set<string>();
  let techCount = 0;

  checkins.forEach((c) => {
    const key = c.itemKey;
    if (!key || seen.has(key)) return;
    seen.add(key);

    if (c.type === 'attractions' || c.type === 'food' || c.type === 'culture') {
      counts[c.type] += 1;
    } else if (c.type === 'tech') {
      techCount += 1;
    }
    const cid = cityIdOf(c);
    if (cid) citySet.add(cid);
  });

  counts.cities = citySet.size;
  return { counts, total: seen.size, techCount };
}

/** 拉取云端打卡记录；任何失败返回 null（调用方据此回退本地） */
export async function fetchCloudCheckins(): Promise<Checkin[] | null> {
  if (typeof window === 'undefined' || !cloudEnabled()) return null;
  try {
    const db = await getDB();
    if (!db) return null;
    const res: any = await withTimeout(db.collection(COLLECTION).limit(1000).get());
    const rows: any[] = res?.data ?? [];
    return rows
      .filter((r) => r && typeof r.item_key === 'string')
      .map((r) => ({
        // 恢复 "routeId|itemKey" 结构，统计城市数时可直接取前半段
        id: r.route_id ? `${r.route_id}|${r.item_key}` : r.item_key,
        itemKey: r.item_key,
        type: r.item_type || '',
        checkedAt: r.created_at ? new Date(r.created_at).getTime() : Date.now()
      }));
  } catch (err) {
    console.warn('[checkins] 云端拉取失败，回退本地：', err);
    return null;
  }
}

/** 把本地存量批量上传到云端（首次登录时执行一次） */
export async function pushLocalToCloud(): Promise<boolean> {
  if (typeof window === 'undefined' || !cloudEnabled()) return false;
  try {
    if (window.localStorage.getItem(PUSHED_FLAG) === '1') return true;
    const local = read();
    if (!local.length) {
      window.localStorage.setItem(PUSHED_FLAG, '1');
      return true;
    }
    const db = await getDB();
    if (!db) return false;
    const col = db.collection(COLLECTION);

    // 先取云端已有 item_key，避免重复插入
    let existing = new Set<string>();
    try {
      const res: any = await withTimeout(col.limit(1000).get());
      existing = new Set((res?.data ?? []).map((r: any) => r.item_key));
    } catch {
      /* 取不到就当作空，后面靠 upsert 语义兜底 */
    }

    const pending = local.filter((c) => !existing.has(c.itemKey));
    for (const c of pending) {
      try {
        await withTimeout(
          col.add({
            item_key: c.itemKey,
            item_type: c.type,
            route_id: cityIdOf(c) || '',
            created_at: new Date(c.checkedAt).toISOString()
          })
        );
      } catch (err) {
        console.warn('[checkins] 单条上传失败，跳过：', c.itemKey, err);
      }
    }
    window.localStorage.setItem(PUSHED_FLAG, '1');
    return true;
  } catch (err) {
    console.warn('[checkins] 批量上传失败，保持本地：', err);
    return false;
  }
}

/**
 * 登录后同步：拉云端 → 与本地合并（并集，按 itemKey 去重）→ 写回本地。
 * 任何失败都静默返回当前本地数据。
 */
export async function syncFromCloud(): Promise<Checkin[]> {
  const local = read();
  if (!cloudEnabled()) return local;
  const cloud = await fetchCloudCheckins();
  if (!cloud) return local; // 拉取失败 → 纯本地

  const map = new Map<string, Checkin>();
  // 云端优先保留较早的打卡时间
  [...cloud, ...local].forEach((c) => {
    const prev = map.get(c.itemKey);
    if (!prev || c.checkedAt < prev.checkedAt) map.set(c.itemKey, c);
  });
  const merged = [...map.values()];
  write(merged);
  return merged;
}

/** 单条写入云端（失败静默） */
async function cloudAdd(c: Checkin) {
  try {
    const db = await getDB();
    if (!db) return;
    await withTimeout(
      db.collection(COLLECTION).add({
        item_key: c.itemKey,
        item_type: c.type,
        route_id: cityIdOf(c) || '',
        created_at: new Date(c.checkedAt).toISOString()
      })
    );
  } catch (err) {
    console.warn('[checkins] 云端新增失败，已保留本地：', err);
  }
}

/** 单条删除云端（失败静默） */
async function cloudRemove(itemKey: string) {
  try {
    const db = await getDB();
    if (!db) return;
    await withTimeout(db.collection(COLLECTION).where({ item_key: itemKey }).remove());
  } catch (err) {
    console.warn('[checkins] 云端删除失败，已保留本地：', err);
  }
}

// ---------------- 对外的读写 API ----------------

/** 读取全部打卡记录（服务端返回空数组） */
export function getCheckins(): Checkin[] {
  return read();
}

/** 判断某条目是否已打卡 */
export function isChecked(itemKey: string): boolean {
  return read().some((c) => c.itemKey === itemKey);
}

/**
 * 打卡 / 取消打卡，返回切换后的状态（true = 已打卡）。
 *
 * 本地立即生效（同步返回，UI 零延迟）；
 * 若已登录，云端同步在后台进行 —— 失败只打印警告，不影响本地结果。
 */
export function toggleCheckin(item: ToggleInput): boolean {
  const list = read();
  const idx = list.findIndex((c) => c.itemKey === item.itemKey);

  if (idx >= 0) {
    const [removed] = list.splice(idx, 1);
    write(list);
    if (cloudEnabled()) void cloudRemove(removed.itemKey);
    return false;
  }

  const next: Checkin = {
    id: item.id,
    itemKey: item.itemKey,
    type: item.type,
    checkedAt: Date.now()
  };
  list.push(next);
  write(list);
  if (cloudEnabled()) void cloudAdd(next);
  return true;
}

/**
 * 订阅打卡集合变化，返回当前 Checkin[]。
 * 初始为空数组（与服务端渲染一致，无 hydration mismatch），
 * 挂载后读取真实数据，并监听同标签页 EVENT 与跨标签页 storage 事件。
 *
 * 登录态变化时自动触发一次「存量上传 + 云端合并」。
 */
export function useCheckins(): Checkin[] {
  const [list, setList] = useState<Checkin[]>([]);
  const user = useAuthUser();

  useEffect(() => {
    const update = () => setList(read());
    update();
    window.addEventListener(EVENT, update);
    window.addEventListener('storage', update);
    return () => {
      window.removeEventListener(EVENT, update);
      window.removeEventListener('storage', update);
    };
  }, []);

  // 登录 → 上传本地存量 → 拉云端合并；登出 → 仅保留本地
  useEffect(() => {
    if (!user) return;
    let cancelled = false;
    (async () => {
      try {
        await pushLocalToCloud();
        const merged = await syncFromCloud();
        if (!cancelled) setList(merged);
      } catch (err) {
        console.warn('[checkins] 登录后同步失败，继续使用本地数据：', err);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [user]);

  return list;
}
