// lib/level.ts —— 等级与积分规则（移植自小程序 utils/level.js，口径保持一致）
//
// 综合分公式：城市数×3 + 景点数×1 + 美食数×1.5 + 文化体验数×2
//   （科技 tech / 购物 shopping 计入总进度，但不参与四维与综合分 —— 与原公式一致）
//
// 阈值全部按「总数 × 比例」动态计算，新增城市/条目后自动适配，无需改代码：
//   分类五档：5% / 12% / 25% / 40% / 60%（每档至少 1，不超过总数，向下取整）
//   综合五档：起点累计 0 / 5% / 12% / 25% / 40%（按综合分最大值）

export type Dim = 'cities' | 'attractions' | 'food' | 'culture';

export interface Counts {
  cities: number;
  attractions: number;
  food: number;
  culture: number;
}

export interface LevelStats {
  totals: Counts;
  /** 每个维度的五档阈值（长度 5，单调递增） */
  thresholds: Record<Dim, number[]>;
  /** 综合等级五档起点（长度 5：th[0] 恒为 0） */
  overallThresholds: number[];
  /** 综合分理论最大值 */
  maxScore: number;
  /** 全部条目数（含 tech / shopping），用于「总打卡进度」分母 */
  grandTotal: number;
}

/** 四维顺序即雷达图轴顺序：上 / 右 / 下 / 左 */
export const DIMENSIONS: Dim[] = ['cities', 'attractions', 'food', 'culture'];

export const WEIGHT: Record<Dim, number> = {
  cities: 3,
  attractions: 1,
  food: 1.5,
  culture: 2
};

const RATIOS = [0.05, 0.12, 0.25, 0.4, 0.6];
const OVERALL_RATIOS = [0.05, 0.12, 0.25, 0.4];

export const OVERALL_BADGE_KEYS = [
  'level_badge_1',
  'level_badge_2',
  'level_badge_3',
  'level_badge_4',
  'level_badge_5'
];

/** 从原始路线数组统计各维度总数 */
export function computeTotals(plannableRoutes: any[]): Counts {
  const totals: Counts = { cities: 0, attractions: 0, food: 0, culture: 0 };
  const citySet = new Set<string>();
  (plannableRoutes || []).forEach((r) => {
    if (!Array.isArray(r?.items)) return;
    r.items.forEach((it: any) => {
      if (it.type === 'attractions' || it.type === 'food' || it.type === 'culture') {
        totals[it.type as Dim] += 1;
      }
    });
    const id = r.cityId || r.id;
    if (id) citySet.add(String(id));
  });
  totals.cities = citySet.size;
  return totals;
}

/** 按「总数 × 比例」计算四维各五档阈值 */
export function calcThresholds(totals: Counts): Record<Dim, number[]> {
  const out = {} as Record<Dim, number[]>;
  DIMENSIONS.forEach((dim) => {
    const total = totals[dim];
    out[dim] = RATIOS.map((ratio) => {
      let v = Math.floor(total * ratio);
      if (v < 1) v = 1;
      if (v > total) v = total;
      return v;
    });
  });
  return out;
}

/** 综合分最大值 = 城市×3 + 景点×1 + 美食×1.5 + 文化×2 */
export function calcMaxScore(totals: Counts): number {
  return Math.floor(
    totals.cities * WEIGHT.cities +
      totals.attractions * WEIGHT.attractions +
      totals.food * WEIGHT.food +
      totals.culture * WEIGHT.culture
  );
}

/** 综合等级五档起点（累计），保证单调递增且末档不超过 maxScore */
export function calcOverallThresholds(maxScore: number): number[] {
  const th = [0];
  OVERALL_RATIOS.forEach((ratio) => {
    let v = Math.floor(maxScore * ratio);
    if (v < 1) v = 1;
    th.push(v);
  });
  for (let i = 1; i < th.length; i++) {
    if (th[i] <= th[i - 1]) th[i] = th[i - 1] + 1;
  }
  if (th[th.length - 1] > maxScore) th[th.length - 1] = Math.max(maxScore, 1);
  return th;
}

/** 一次性算出页面所需的全部静态统计（服务端调用，结果传给客户端） */
export function computeLevelStats(plannableRoutes: any[]): LevelStats {
  const totals = computeTotals(plannableRoutes);
  const maxScore = calcMaxScore(totals);

  let grandTotal = 0;
  (plannableRoutes || []).forEach((r) => {
    if (Array.isArray(r?.items)) grandTotal += r.items.length;
  });

  return {
    totals,
    thresholds: calcThresholds(totals),
    overallThresholds: calcOverallThresholds(maxScore),
    maxScore,
    grandTotal
  };
}

/** 综合分（保留一位小数） */
export function calcScore(counts: Counts): number {
  const raw =
    counts.cities * WEIGHT.cities +
    counts.attractions * WEIGHT.attractions +
    counts.food * WEIGHT.food +
    counts.culture * WEIGHT.culture;
  return Math.round(raw * 10) / 10;
}

export interface OverallLevel {
  index: number; // 0..4
  badgeKey: string;
  isMax: boolean;
  nextBadgeKey: string;
  need: number; // 距下一档还需综合分
  bandPercent: number; // 当前档内的进度百分比
  maxScore: number;
  available: boolean;
}

/** 综合等级 */
export function getOverallLevel(score: number, stats: LevelStats): OverallLevel {
  const { maxScore, overallThresholds: th } = stats;
  if (maxScore <= 0) {
    return {
      index: 0,
      badgeKey: OVERALL_BADGE_KEYS[0],
      isMax: false,
      nextBadgeKey: '',
      need: 0,
      bandPercent: 0,
      maxScore: 0,
      available: false
    };
  }

  const rules = [
    { index: 0, min: th[0], max: th[1] - 1 },
    { index: 1, min: th[1], max: th[2] - 1 },
    { index: 2, min: th[2], max: th[3] - 1 },
    { index: 3, min: th[3], max: th[4] - 1 },
    { index: 4, min: th[4], max: Infinity }
  ];

  let hit = rules[0];
  for (const r of rules) if (score >= r.min) hit = r;

  const isMax = hit.index === rules.length - 1;
  const next = isMax ? null : rules[hit.index + 1];
  const bandSize = isMax ? 1 : next!.min - hit.min;
  let bandPercent = isMax ? 100 : Math.round(((score - hit.min) / bandSize) * 100);
  bandPercent = Math.max(0, Math.min(100, bandPercent));

  return {
    index: hit.index,
    badgeKey: OVERALL_BADGE_KEYS[hit.index],
    isMax,
    nextBadgeKey: next ? OVERALL_BADGE_KEYS[next.index] : '',
    need: next ? Math.round((next.min - score) * 10) / 10 : 0,
    bandPercent,
    maxScore,
    available: true
  };
}

export interface DimLevel {
  dim: Dim;
  value: number;
  tier: number; // 1..5
  titleKey: string;
  next: number | null; // 下一档阈值，null 表示已满级
  need: number;
  percent: number;
  isMax: boolean;
}

/** 单个维度等级（对应语言包 title_<dim>_<tier>） */
export function getDimLevel(dim: Dim, value: number, stats: LevelStats): DimLevel {
  const th = stats.thresholds[dim] || [1, 1, 1, 1, 1];

  let tier = 1;
  for (let k = 0; k < th.length; k++) {
    if (value >= th[k]) tier = Math.min(k + 2, 5);
  }
  const isMax = value >= th[th.length - 1];

  let next: number | null = null;
  for (let k = 0; k < th.length; k++) {
    if (value < th[k]) {
      next = th[k];
      break;
    }
  }

  let percent = 100;
  if (next !== null) {
    // 按「当前值 / 下一档阈值」算，不能按档内区间算：
    // 城市 5/12 时旧算法 prev=th[0]=5 → (5-5)/(12-5)=0%，进度条看起来是空的。
    percent = next > 0 ? Math.round((value / next) * 100) : 100;
    percent = Math.max(0, Math.min(100, percent));
  }

  return {
    dim,
    value,
    tier,
    titleKey: `title_${dim}_${tier}`,
    next,
    need: next === null ? 0 : next - value,
    percent,
    isMax
  };
}

export interface RadarPoint {
  dim: Dim;
  value: number;
  max: number;
  ratio: number; // 0..1，按该维第 5 档阈值归一化
}

/** 雷达图数据：各维按第 5 档阈值（60%）归一化到 0~1 */
export function getRadarData(counts: Counts, stats: LevelStats): RadarPoint[] {
  return DIMENSIONS.map((dim) => {
    const th = stats.thresholds[dim] || [1, 1, 1, 1, 1];
    const max = th[th.length - 1];
    let ratio = max > 0 ? counts[dim] / max : 0;
    ratio = Math.max(0, Math.min(1, ratio));
    return {
      dim,
      value: counts[dim],
      max,
      ratio: Math.round(ratio * 100) / 100
    };
  });
}

/**
 * 只要「档位序号」时的轻量版：0..4。
 * 评论区的等级徽章只需要 Lv.N，不必把整套 LevelStats 传到客户端，
 * 阈值由 /api/level-stats 这个静态接口下发（服务端用 routes 现算）。
 */
export function levelIndexFromScore(score: number, overallThresholds: number[]): number {
  const th = Array.isArray(overallThresholds) ? overallThresholds : [];
  if (!th.length) return 0;
  let hit = 0;
  for (let i = 0; i < th.length; i++) if (score >= th[i]) hit = i;
  return Math.min(hit, OVERALL_BADGE_KEYS.length - 1);
}
