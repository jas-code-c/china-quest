// data/category-badge-tiers.ts —— 类别成就勋章（Category Badges）固定阈值配置
//
// 语义边界（重要）：
//   · lib/level.ts 的 getDimLevel / OVERALL 是「动态等级进度」——阈值按全站路线总数算出，
//     5 档木叶→金冠，会随数据更新漂移。
//   · 这里是「固定收集里程碑」——10 / 30 / 60 是写死的打卡条数，与等级体系完全独立。
//     两套阈值绝不复用，避免改一次路线数据就把用户的勋章收回去。
//
// 四维口径与 lib/checkins.ts 的 countByType().counts 完全对齐：
//   attractions（景点）/ food（美食）/ culture（文化）/ cities（去重的城市数）

import type { Dim } from '@/lib/level';

export type CategoryTier = 'bronze' | 'silver' | 'gold';

/** 固定阈值：打卡「该维度」的条目数（cities 维度为去重的城市数） */
export const CATEGORY_TIERS: Record<CategoryTier, number> = {
  bronze: 10,
  silver: 30,
  gold: 60
} as const;

/** 由低到高，遍历顺序即解锁顺序 */
export const CATEGORY_TIER_ORDER: CategoryTier[] = ['bronze', 'silver', 'gold'];

/** 荣誉册展示顺序：探路者 / 寻味行家 / 文化漫游者 / 城市征服者 */
export const CATEGORY_DIMS: Dim[] = ['attractions', 'food', 'culture', 'cities'];

/** Canvas 勋章上的主标题（英文固定，与城市勋章用英文城市名同口径；不分语种） */
export const CATEGORY_NAME_EN: Record<Dim, string> = {
  attractions: 'PATHFINDER',
  food: 'FOODIE',
  culture: 'WANDERER',
  cities: 'CONQUEROR'
};

/** Canvas 勋章上沿弧字里的分类词 */
export const CATEGORY_RING_EN: Record<Dim, string> = {
  attractions: 'ATTRACTIONS',
  food: 'FOOD',
  culture: 'CULTURE',
  cities: 'CITIES'
};

/** UI 里的勋章名 i18n key（解锁弹窗标题、荣誉册副标题用） */
export const CATEGORY_NAME_KEY: Record<Dim, string> = {
  attractions: 'cat_name_attractions',
  food: 'cat_name_food',
  culture: 'cat_name_culture',
  cities: 'cat_name_cities'
};

/** 档位 i18n key */
export const CATEGORY_TIER_KEY: Record<CategoryTier, string> = {
  bronze: 'cat_tier_bronze',
  silver: 'cat_tier_silver',
  gold: 'cat_tier_gold'
};

/** 当前计数已达的最高档；未达青铜返回 null（锁定态） */
export function highestTierOf(count: number): CategoryTier | null {
  const n = Number(count) || 0;
  if (n >= CATEGORY_TIERS.gold) return 'gold';
  if (n >= CATEGORY_TIERS.silver) return 'silver';
  if (n >= CATEGORY_TIERS.bronze) return 'bronze';
  return null;
}

/** 下一档及阈值；已满黄金返回 null */
export function nextTierOf(count: number): { tier: CategoryTier; threshold: number } | null {
  const n = Number(count) || 0;
  for (const tier of CATEGORY_TIER_ORDER) {
    if (n < CATEGORY_TIERS[tier]) return { tier, threshold: CATEGORY_TIERS[tier] };
  }
  return null;
}

/** 勋章唯一标识，用于 localStorage 去重 */
export function badgeKeyOf(dim: Dim, tier: CategoryTier): string {
  return `${dim}:${tier}`;
}

/**
 * 「刚好跨过」的档位：只在打卡前未达、打卡后达到时才返回。
 * 用于避免历史存量 / 登录后云端合并造成的首次加载狂弹。
 */
export function crossedTiers(before: number, after: number): CategoryTier[] {
  const b = Number(before) || 0;
  const a = Number(after) || 0;
  if (a <= b) return [];
  return CATEGORY_TIER_ORDER.filter((t) => b < CATEGORY_TIERS[t] && a >= CATEGORY_TIERS[t]);
}

/** 荣誉册进度：距下一档还差多少（0 表示已满档） */
export function remainingToNext(count: number): number {
  const next = nextTierOf(count);
  return next ? Math.max(0, next.threshold - (Number(count) || 0)) : 0;
}
