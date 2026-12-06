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
import { mergeCheckins, pendingCheckinUploads, type Tombstones } from './merge';
import { getAnonymousUuid } from './anonymous-id';

const KEY = 'travel_trace_checkins';
const EVENT = 'tt-checkin-change';
const COLLECTION = 'web_checkins';

/** 删除墓碑：itemKey → 删除时间（ms）。防止「本地删了、云端又合并回来」 */
const TOMB_KEY = 'tt_checkin_tombstones';

/** 云端请求超时（ms）：超时即视为失败，退回本地 */
const CLOUD_TIMEOUT = 6000;

export interface Checkin {
  id: string; // 唯一 id，如 routeId|itemKey
  itemKey: string; // 规范 key（data 中的 it.key）
  type: string; // 条目类型 attractions/food/culture/tech/shopping
  checkedAt: number; // 打卡时间戳（ms）
  /** 产生该打卡的身份：匿名 UUID 或登录 uid；用于并集合并，避免登录时被覆盖 */
  originId?: string;
}

interface ToggleInput {
  id: string;
  itemKey: string;
  type: string;
}

// ---------------- 城市归一化迁移（2026-11）----------------
// 阳朔并入桂林、神农架并入十堰、6 个县级市改名为地级市后，
// 老用户本地/云端打卡里的旧 itemKey / routeId 会失效。读取时按下表即时迁移，
// 保证用户足迹不丢失（后续 write 会持久化成新 key）。
const CITY_ALIAS: Record<string, string> = {
  yangshuo: 'guilin',
  shennongjia: 'shiyan',
  qufu: 'jining', pingyao: 'jinzhong', wutaishan: 'xinzhou',
  wuyishan: 'nanping', tengchong: 'baoshan', kaili: 'qiandongnan'
};
// 逐条目精确映射（旧 itemKey → 新 itemKey）；未列出的旧 key 走前缀兜底（见 migrateCheckin）
const ITEM_ALIAS: Record<string, string> = {
  // 阳朔 → 桂林（西街与桂林 attr_2「阳朔西街」重复，指向同一条）
  route_yangshuo_attr_1: 'route_guilin_attr_6', // 遇龙河
  route_yangshuo_attr_2: 'route_guilin_attr_7', // 十里画廊
  route_yangshuo_attr_3: 'route_guilin_attr_2', // 西街 → 桂林阳朔西街
  route_yangshuo_attr_4: 'route_guilin_attr_8', // 月亮山
  // 神农架 → 十堰
  route_shennongjia_attr_1: 'route_shiyan_attr_5',
  route_shennongjia_attr_2: 'route_shiyan_attr_6',
  route_shennongjia_attr_3: 'route_shiyan_attr_7',
  route_shennongjia_attr_4: 'route_shiyan_attr_8',
  route_shennongjia_food_1: 'route_shiyan_food_4',
  route_shennongjia_food_3: 'route_shiyan_food_5',
  route_shennongjia_cul_1: 'route_shiyan_cul_2',
  route_shennongjia_shop_1: 'route_shiyan_shop_2'
};

/** 迁移单条打卡的 itemKey 与 routeId（cityId）。纯函数。 */
export function migrateCheckin(c: Checkin): Checkin {
  const oldKey = String(c.itemKey || '');
  let itemKey = ITEM_ALIAS[oldKey];
  if (!itemKey) {
    // 改名的 6 城：仅替换 cityId 前缀，后缀沿用（新城市条目 key 编号与原一致）
    itemKey = oldKey.replace(/^route_(qufu|pingyao|wutaishan|wuyishan|tengchong|kaili)_/, (_, city) => 'route_' + CITY_ALIAS[city] + '_');
  }
  let id = String(c.id || '');
  if (id.includes('|')) {
    const [rid, ik] = id.split('|');
    id = (CITY_ALIAS[rid] || rid) + '|' + (itemKey || ik);
  }
  return { ...c, itemKey: itemKey || oldKey, id };
}

// ---------------- 本地层 ----------------

function safeParse(raw: string | null): Checkin[] {
  if (!raw) return [];
  try {
    const arr = JSON.parse(raw);
    if (!Array.isArray(arr)) return [];
    return arr
      .filter((c): c is Checkin => !!c && typeof c.itemKey === 'string')
      .map(migrateCheckin);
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

// ---------------- 墓碑（本地删除记录）----------------

function readTombstones(): Tombstones {
  if (typeof window === 'undefined') return {};
  try {
    const raw = window.localStorage.getItem(TOMB_KEY);
    if (!raw) return {};
    const obj = JSON.parse(raw);
    if (!obj || typeof obj !== 'object') return {};
    const out: Tombstones = {};
    Object.keys(obj).forEach((k) => {
      const v = Number((obj as any)[k]);
      if (k && Number.isFinite(v) && v > 0) out[k] = v;
    });
    return out;
  } catch {
    return {};
  }
}

function writeTombstones(map: Tombstones) {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(TOMB_KEY, JSON.stringify(map));
  } catch {
    /* 忽略 */
  }
}

function addTombstone(itemKey: string, at = Date.now()) {
  if (!itemKey) return;
  const map = readTombstones();
  map[itemKey] = Math.max(map[itemKey] || 0, at);
  writeTombstones(map);
}

function clearTombstone(itemKey: string) {
  const map = readTombstones();
  if (!(itemKey in map)) return;
  delete map[itemKey];
  writeTombstones(map);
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
        originId: typeof r.origin_id === 'string' ? r.origin_id : undefined,
        type: r.item_type || '',
        checkedAt: r.created_at ? new Date(r.created_at).getTime() : Date.now()
      }))
      .map(migrateCheckin); // 城市归一化：旧 itemKey/routeId 迁移到新城市
  } catch (err) {
    console.warn('[checkins] 云端拉取失败，回退本地：', err);
    return null;
  }
}

/** 单条上传（失败静默，调用方保留本地） */
async function pushOne(c: Checkin): Promise<boolean> {
  try {
    const db = await getDB();
    if (!db) return false;
    await withTimeout(
      db.collection(COLLECTION).add({
        item_key: c.itemKey,
        origin_id: c.originId || getAnonymousUuid(),
        item_type: c.type,
        route_id: cityIdOf(c) || '',
        created_at: new Date(c.checkedAt).toISOString()
      })
    );
    return true;
  } catch (err) {
    console.warn('[checkins] 单条上传失败，已保留本地：', c.itemKey, err);
    return false;
  }
}

/** 正在进行中的同步（并发去重：useCheckins 与全局 CloudSync 可能同时触发） */
let inflight: Promise<Checkin[]> | null = null;

/**
 * 登录后（或打开页面时已登录）做一次**并集合并**：
 *   1) 拉云端；
 *   2) 本地 ∪ 云端，按 itemKey 去重（保留更早的 checkedAt），并应用墓碑；
 *   3) **把云端缺失的本地记录回推**（这是之前漏掉的一步：旧版只在首次登录推一次，
 *      登出期间新增的打卡永远上不了云）；
 *   4) 写回本地 + 广播 tt-checkin-change，全站组件自动刷新。
 *
 * 任何一步失败都保留本地数据，绝不出现「一登录本地就没了」。
 */
export async function reconcileCheckins(): Promise<Checkin[]> {
  const local = read();
  if (typeof window === 'undefined' || !cloudEnabled()) return local;
  if (inflight) return inflight;

  inflight = (async () => {
    const cloud = await fetchCloudCheckins();
    // 拉取失败：本地原样保留，先不回推（避免半同步造成重复）
    if (!cloud) return local;

    const tombstones = readTombstones();
    const merged = mergeCheckins(local, cloud, tombstones);
    write(merged);

    const pending = pendingCheckinUploads(merged, cloud);
    if (pending.length) {
      // 串行上传，避免一次性打满（条目通常只有几十条）
      for (const c of pending) {
        const ok = await pushOne(c);
        if (!ok) break;
      }
    }
    return merged;
  })()
    .catch((err) => {
      console.warn('[checkins] 登录同步失败，继续使用本地数据：', err);
      return local;
    })
    .finally(() => {
      inflight = null;
    });

  return inflight;
}

/** 单条写入云端（失败静默） */
async function cloudAdd(c: Checkin) {
  try {
    const db = await getDB();
    if (!db) return;
    await withTimeout(
      db.collection(COLLECTION).add({
        item_key: c.itemKey,
        origin_id: c.originId || getAnonymousUuid(),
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
    // 先落墓碑再删云端：即使云端删除失败，下次合并也不会把它复活
    addTombstone(removed.itemKey);
    write(list);
    if (cloudEnabled()) void cloudRemove(removed.itemKey);
    return false;
  }

  const next: Checkin = {
    id: item.id,
    itemKey: item.itemKey,
    type: item.type,
    checkedAt: Date.now(),
    originId: getAnonymousUuid()
  };
  // 重新打卡 → 作废之前的墓碑
  clearTombstone(item.itemKey);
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

  // 登录 → 并集合并（本地 ∪ 云端）+ 回推本地新增；登出 → 仅本地
  useEffect(() => {
    if (!user) return;
    let cancelled = false;
    (async () => {
      try {
        const merged = await reconcileCheckins();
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
