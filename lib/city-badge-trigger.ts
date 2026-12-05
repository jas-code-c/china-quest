// lib/city-badge-trigger.ts —— 城市徽章「两个里程碑」的触发与去重
//
// 城市徽章有两级：首次打卡 = 1 星 explored，全部打卡 = 3 星 mastered。
// 两级各自只自动弹一次，互不挤占；旧版只有一个 tt_badge_seen_<cityId> 键，
// 这里把它当作「mastered 已弹过」兼容处理，避免老用户重复看到 3 星弹窗。
//
// 纯前端 localStorage，不入库：弹窗只是一次性提示，勋章本体由 Canvas 现画。

export type CityBadgeMilestone = 'explored' | 'mastered';

const legacyKey = (cityId: string) => `tt_badge_seen_${cityId}`;
const keyOf = (cityId: string, milestone: CityBadgeMilestone) =>
  `tt_badge_seen_${cityId}_${milestone}`;

/** 当前进度该弹哪一级；0 打卡不弹 */
export function milestoneOf(checked: number, entries: number): CityBadgeMilestone | null {
  if (!entries || checked <= 0) return null;
  return checked >= entries ? 'mastered' : 'explored';
}

/** 该级是否已弹过 */
export function hasShownCityBadge(cityId: string, milestone: CityBadgeMilestone): boolean {
  if (typeof window === 'undefined' || !cityId) return true;
  try {
    if (window.localStorage.getItem(keyOf(cityId, milestone))) return true;
    // 老键只对应过去的 3 星弹窗；迁移成新键，两级互不干扰
    if (milestone === 'mastered') {
      const old = window.localStorage.getItem(legacyKey(cityId));
      if (old) {
        window.localStorage.setItem(keyOf(cityId, 'mastered'), old);
        return true;
      }
    }
  } catch {
    /* 隐私模式：下面按「没弹过」处理，不阻断 */
  }
  return false;
}

/**
 * 认领一次弹窗：返回 true 表示这次该弹（之前没弹过）。
 * 先写标记再弹，避免连点/重渲染导致重复弹窗。
 */
export function claimCityBadge(cityId: string, milestone: CityBadgeMilestone): boolean {
  if (typeof window === 'undefined' || !cityId) return false;
  try {
    if (hasShownCityBadge(cityId, milestone)) return false;
    window.localStorage.setItem(keyOf(cityId, milestone), String(Date.now()));
  } catch {
    /* 隐私模式写不进去：本次照常弹，不做持久化去重 */
  }
  return true;
}
