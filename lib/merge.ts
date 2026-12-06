// lib/merge.ts —— 本地 / 云端数据合并的纯函数（可单测，不碰 window / 网络）
//
// 规则（与小程序 utils/cloud.js 的 mergeCheckins 对齐）：
//   · 打卡：按 itemKey（= originId）对齐；同一条目取**更早**的 checkedAt（首次打卡时间更可信）。
//   · 墓碑：`tombstones[itemKey]` 是本地删除时间；删除时间 ≥ 打卡时间 → 该条已删除，不再复活；
//           删除后又重新打卡（checkedAt 更晚）→ 自动作废墓碑。
//   · 行程：按 tripId 对齐，updatedAt 更晚者胜；保留 cloudId，避免重复建文档。
//   · 回推：只有「云端没有」或「本地更新」的条目才需要上传，避免整库重写。

export interface CheckinLike {
  itemKey: string;
  checkedAt: number;
  [k: string]: any;
}

export type Tombstones = Record<string, number>;

/** 合并打卡：并集 + 去重 + 墓碑过滤。纯函数，输入不被修改。 */
export function mergeCheckins<T extends CheckinLike>(
  local: T[],
  cloud: T[],
  tombstones: Tombstones = {}
): T[] {
  const map = new Map<string, T>();
  // originId + itemKey 才是身份：访客打卡与账号历史打卡同条目也要并集保留，不能互相覆盖。
  // 旧数据没有 originId（等价于 ''），仍按 itemKey 去重，行为与迁移前一致。
  const keyOf = (c: T) => `${String(c.originId || '')}::${c.itemKey}`;
  // 先放云端，再放本地：同 key 时保留 checkedAt 更早的那个（首次打卡时间）
  [...cloud, ...local].forEach((c) => {
    if (!c || typeof c.itemKey !== 'string' || !c.itemKey) return;
    const key = keyOf(c);
    const prev = map.get(key);
    if (!prev || (c.checkedAt || 0) < (prev.checkedAt || 0)) map.set(key, c);
  });
  return [...map.values()].filter((c) => (tombstones[c.itemKey] || 0) < (c.checkedAt || 0));
}

/** 需要回推云端的打卡：云端缺失，或本地记录时间更早（首次打卡时间以更早为准） */
export function pendingCheckinUploads<T extends CheckinLike>(merged: T[], cloud: T[]): T[] {
  const cloudByKey = new Map(
    cloud.map((c) => [`${String(c.originId || '')}::${c.itemKey}`, c] as const)
  );
  return merged.filter((c) => {
    const hit = cloudByKey.get(`${String(c.originId || '')}::${c.itemKey}`);
    if (!hit) return true;
    return (c.checkedAt || 0) < (hit.checkedAt || 0);
  });
}

export interface TripLike {
  tripId: string;
  updatedAt?: number;
  cloudId?: string;
  [k: string]: any;
}

/** 合并行程：按 tripId 并集，updatedAt 更晚者胜；无 cloudId 的一方补上另一方的 */
export function mergeTrips<T extends TripLike>(local: T[], cloud: T[]): T[] {
  const map = new Map<string, T>();
  for (const t of local) {
    if (t && typeof t.tripId === 'string' && t.tripId) map.set(t.tripId, t);
  }
  for (const c of cloud) {
    if (!c || typeof c.tripId !== 'string' || !c.tripId) continue;
    const l = map.get(c.tripId);
    if (!l) {
      map.set(c.tripId, c);
      continue;
    }
    const winner = (c.updatedAt || 0) >= (l.updatedAt || 0) ? c : l;
    map.set(c.tripId, { ...winner, cloudId: c.cloudId || l.cloudId });
  }
  return [...map.values()].sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0));
}

/** 需要回推云端的行程：没有 cloudId（本地新建），或本地比云端新 */
export function pendingTripUploads<T extends TripLike>(merged: T[], cloud: T[]): T[] {
  const cloudById = new Map(cloud.map((t) => [t.tripId, t] as const));
  return merged.filter((t) => {
    if (!t.cloudId) return true;
    const hit = cloudById.get(t.tripId);
    if (!hit) return true;
    return (t.updatedAt || 0) > (hit.updatedAt || 0);
  });
}
