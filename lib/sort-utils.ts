// lib/sort-utils.ts —— 首页双面板共用的城市排序（探索 / 打卡同一套口径）
//
// 为什么抽出来：ExplorePanel 与 StampsPanel 各自写过一遍排序时，
// 很容易出现「探索按编辑榜、打卡按已打卡时间」这种不一致，用户会以为排序坏了。
// 这里只保留两种口径，两个面板都调这一个函数：
//   · score —— 编辑榜（data/city-rank.js 的 rank）→ 综合分 → 城市名。
//     注意不能纯按 score：score 是条目数的线性组合，谁条目多谁第一（深圳恒高），
//     所以先按 rank，再按 score。
//   · az —— 城市名 A-Z（本地化后的显示名，保证与 UI 一致）。

export type SortType = 'score' | 'az';

/**
 * 确定性文本比较：不要用 localeCompare。
 * Node 与浏览器的 ICU 排序规则不同，中文城市在 SSR / hydration 时可能换位，
 * 直接触发 React #425/#418/#423。UTF-16 码位比较两端完全一致。
 */
export function stableTextCompare(a: string, b: string): number {
  const x = String(a || '');
  const y = String(b || '');
  return x < y ? -1 : x > y ? 1 : 0;
}

export interface SortableCity {
  city: string;
  /** 编辑榜序号：榜内 0..N，榜外 999 */
  rank?: number | null;
  /** 服务端综合分 */
  score?: number;
}

export function sortCities<T extends SortableCity>(list: readonly T[], sort: SortType): T[] {
  const out = [...list];
  if (sort === 'az') {
    out.sort((a, b) => stableTextCompare(a.city, b.city));
    return out;
  }
  out.sort(
    (a, b) =>
      (a.rank ?? 999) - (b.rank ?? 999) ||
      (b.score ?? 0) - (a.score ?? 0) ||
      stableTextCompare(a.city, b.city)
  );
  return out;
}
