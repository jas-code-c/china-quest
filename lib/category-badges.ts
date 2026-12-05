'use client';

// lib/category-badges.ts —— 类别勋章的客户端解锁判定 + localStorage 去重
//
// 只做两件事：
//   1) 对比「打卡前 / 打卡后」的四维原始计数，算出刚好跨过 10/30/60 的档位；
//   2) 记录已弹过的勋章，保证同一种勋章解锁后不再重复弹窗。
//
// 注意：首次加载 / 登录后云端合并造成的计数暴涨**不弹**（before 为 null 直接返回空），
// 只有 CheckinButton 派发 tt-checkin-user 之后的真实打卡才参与比对。

import {
  badgeKeyOf,
  CATEGORY_DIMS,
  crossedTiers,
  type CategoryTier
} from '@/data/category-badge-tiers';
import type { Dim } from '@/lib/level';

const SEEN_KEY = 'tt_category_badges_shown';

export type DimCounts = Record<Dim, number>;

export interface CategoryUnlock {
  dim: Dim;
  tier: CategoryTier;
}

/** 已弹过的勋章 key 列表（容错：脏数据一律当空） */
export function readSeenBadges(): string[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(SEEN_KEY);
    const arr = raw ? JSON.parse(raw) : [];
    return Array.isArray(arr) ? arr.filter((k): k is string => typeof k === 'string') : [];
  } catch {
    return [];
  }
}

/** 弹窗真正展示后再标记，避免「算了但没弹」导致永久漏掉 */
export function markBadgesSeen(unlocks: CategoryUnlock[]): void {
  if (typeof window === 'undefined' || !unlocks.length) return;
  try {
    const seen = new Set(readSeenBadges());
    unlocks.forEach((u) => seen.add(badgeKeyOf(u.dim, u.tier)));
    window.localStorage.setItem(SEEN_KEY, JSON.stringify([...seen]));
  } catch {
    /* 配额等异常忽略：最多下次再弹一次，不影响功能 */
  }
}

/**
 * 打卡前后快照比对，返回「新解锁且没弹过」的勋章。
 * before 为 null 表示不是本次打卡触发的（首屏 / 云端合并），一律不弹。
 */
export function diffCategoryUnlocks(before: DimCounts | null, after: DimCounts): CategoryUnlock[] {
  if (!before) return [];
  const seen = new Set(readSeenBadges());
  const out: CategoryUnlock[] = [];
  for (const dim of CATEGORY_DIMS) {
    for (const tier of crossedTiers(before[dim] ?? 0, after[dim] ?? 0)) {
      const key = badgeKeyOf(dim, tier);
      if (seen.has(key)) continue;
      seen.add(key);
      out.push({ dim, tier });
    }
  }
  return out;
}
