'use client';

// lib/trips-cloud.ts —— 自建行程的云端层（CloudBase web_trips）
//
// 策略与 lib/checkins.ts 一致：
//   · 未配置 CloudBase / 未登录 → 全部返回 null，调用方继续用 localStorage
//   · 已登录 → 先写本地（乐观、无延迟），再异步 upsert 到云端；拉取失败静默回退
//   · 所有云端调用带 6s 超时 + try/catch，绝不向 UI 抛错
//
// 集合字段：_openid（SDK 自动写入）、title、days、cities、shareId、localId、updated_at
import { getCachedUser, getDB, isCloudBaseConfigured } from './cloudbase';
import { normalizeTrip, type Trip } from './my-trips';

const COLLECTION = 'web_trips';
const TIMEOUT = 6000;

function withTimeout<T>(p: Promise<T>, ms = TIMEOUT): Promise<T> {
  return Promise.race([
    p,
    new Promise<T>((_, reject) => setTimeout(() => reject(new Error('cloudbase timeout')), ms))
  ]);
}

/** 是否应走云端（已配置 + 已登录） */
export function tripsCloudEnabled(): boolean {
  return isCloudBaseConfigured() && !!getCachedUser();
}

/** 创建者信息展示（只拿得到 openid，做脱敏） */
export function maskOwner(openid?: string): string {
  const s = String(openid || '');
  if (!s) return 'traveler';
  return `traveler_${s.slice(-4)}`;
}

function docOf(trip: Trip) {
  return {
    title: (trip.title || '').slice(0, 80),
    days: trip.days,
    cities: trip.cities || [],
    pocket: trip.pocket || [],
    shareId: trip.shareId || '',
    localId: trip.tripId,
    updated_at: new Date(trip.updatedAt || Date.now()).toISOString()
  };
}

function docToTrip(doc: any): Trip | null {
  if (!doc) return null;
  return normalizeTrip({
    tripId: doc.localId || doc._id,
    title: doc.title,
    shareId: doc.shareId,
    cloudId: doc._id,
    cities: doc.cities,
    days: doc.days,
    pocket: doc.pocket,
    updatedAt: doc.updated_at ? new Date(doc.updated_at).getTime() : Date.now()
  });
}

/** 拉取当前登录用户的全部行程；失败返回 null（调用方保留本地） */
export async function fetchCloudTrips(): Promise<Trip[] | null> {
  if (typeof window === 'undefined' || !tripsCloudEnabled()) return null;
  const user = getCachedUser();
  if (!user) return null;

  try {
    const db = await getDB();
    if (!db) return null;

    let rows: any[] = [];
    try {
      // 优先按 _openid 过滤，避免把别人的行程也拉下来
      const res: any = await withTimeout(
        db.collection(COLLECTION).where({ _openid: user.uid }).limit(50).get()
      );
      rows = res?.data ?? [];
    } catch {
      // 某些环境下不允许直接查 _openid：退化为全量拉取 + 本地过滤
      const res: any = await withTimeout(db.collection(COLLECTION).limit(100).get());
      rows = (res?.data ?? []).filter((r: any) => !r?._openid || r._openid === user.uid);
    }

    return rows.map(docToTrip).filter((t: Trip | null): t is Trip => !!t);
  } catch (err) {
    console.warn('[trips-cloud] 拉取失败，回退本地：', err);
    return null;
  }
}

/** 新增或更新一条行程；返回云端文档 id（失败返回 null） */
export async function upsertCloudTrip(trip: Trip): Promise<string | null> {
  if (typeof window === 'undefined' || !tripsCloudEnabled()) return null;

  try {
    const db = await getDB();
    if (!db) return null;
    const col = db.collection(COLLECTION);
    const data = docOf(trip);

    if (trip.cloudId) {
      await withTimeout(col.doc(trip.cloudId).update(data));
      return trip.cloudId;
    }

    const res: any = await withTimeout(col.add(data));
    return res?.id || res?._id || null;
  } catch (err) {
    console.warn('[trips-cloud] 同步失败，已保留本地：', err);
    return null;
  }
}

export async function deleteCloudTrip(cloudId?: string): Promise<boolean> {
  if (!cloudId || typeof window === 'undefined' || !tripsCloudEnabled()) return false;
  try {
    const db = await getDB();
    if (!db) return false;
    await withTimeout(db.collection(COLLECTION).doc(cloudId).remove());
    return true;
  } catch (err) {
    console.warn('[trips-cloud] 云端删除失败：', err);
    return false;
  }
}

export interface SharedTrip {
  trip: Trip;
  owner: string;
}

/** 按 shareId 读取分享行程（集合对所有用户可读） */
export async function fetchSharedTrip(shareId: string): Promise<SharedTrip | null> {
  if (!shareId || typeof window === 'undefined' || !isCloudBaseConfigured()) return null;
  try {
    const db = await getDB();
    if (!db) return null;
    const res: any = await withTimeout(
      db.collection(COLLECTION).where({ shareId }).limit(1).get()
    );
    const doc = (res?.data ?? [])[0];
    const trip = docToTrip(doc);
    if (!trip) return null;
    return { trip, owner: maskOwner(doc?._openid) };
  } catch (err) {
    console.warn('[trips-cloud] 分享行程读取失败：', err);
    return null;
  }
}

/** 为行程生成并保存 shareId（已存在则直接复用） */
export async function ensureShareId(trip: Trip, shareId: string): Promise<Trip> {
  if (trip.shareId) return trip;
  const next: Trip = { ...trip, shareId, updatedAt: Date.now() };
  const cloudId = await upsertCloudTrip(next);
  return cloudId ? { ...next, cloudId } : next;
}

/** 复制别人的分享行程到自己的账号；失败返回 null */
export async function copySharedTrip(source: Trip, title: string): Promise<Trip | null> {
  if (typeof window === 'undefined' || !tripsCloudEnabled()) return null;

  const copy: Trip = {
    tripId: `trip_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`,
    title: title.slice(0, 80),
    cities: source.cities || [],
    days: source.days,
    pocket: source.pocket || [],
    updatedAt: Date.now()
  };

  const cloudId = await upsertCloudTrip(copy);
  if (!cloudId) return null;
  return { ...copy, cloudId };
}
