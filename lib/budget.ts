// lib/budget.ts —— 费用预估（Web 端专用，2026-11 重建）
//
// 静态参数在 data/budget-config.js（客户端可安全 import，无词库依赖）。
// 本文件只做纯计算：给定天数 D、美食条目 F、其他条目 A、城市列表 → 三档总价。
//
//   住宿   = D × 住宿日均
//   餐饮   = (D × 早餐均价) + (max(0, D×2 − F) × 正餐均价)
//   门票   = A × $15
//   市内   = D × 市内交通均价
//   远郊   = 含 remote 城市 ? D × $20 : 0
//   城际   = C × 城际均价，C = max(0, 去重城市数 − 1)
//
// 全部为粗估 USD；不含国际机票。

import { BUDGET_CONFIG, isRemoteCity } from '@/data/budget-config';

export type BudgetTierKey = 'economy' | 'comfort' | 'luxury';
export const BUDGET_TIER_KEYS: BudgetTierKey[] = ['economy', 'comfort', 'luxury'];

export interface BudgetLine {
  lodging: number;
  food: number;
  tickets: number;
  cityTransport: number;
  remote: number;
  intercity: number;
  total: number;
}

export interface BudgetEstimate {
  economy: BudgetLine;
  comfort: BudgetLine;
  luxury: BudgetLine;
  /** 计算过程的输入，便于调试 / 文案解释 */
  meta: {
    days: number;
    foodItems: number;
    otherItems: number;
    crossings: number;
    cityIds: string[];
    remote: boolean;
  };
}

export interface BudgetInput {
  /** 总天数 D */
  days: number;
  /** 美食条目数 F（按天抵扣正餐） */
  foodItems: number;
  /** 其他条目数 A（景点/文化/购物/科技，按 $15/条目计门票） */
  otherItems: number;
  /** 行程涉及的城市 id（用于 remote 判定与跨城次数 C） */
  cityIds: string[];
}

const nonNegInt = (n: unknown): number => {
  const v = Math.floor(Number(n) || 0);
  return Number.isFinite(v) && v > 0 ? v : 0;
};

/** 核心纯函数：按新模型算出三档明细。 */
export function estimateBudget(input: BudgetInput): BudgetEstimate {
  const days = nonNegInt(input.days);
  const foodItems = nonNegInt(input.foodItems);
  const otherItems = nonNegInt(input.otherItems);
  const cityIds = Array.isArray(input.cityIds)
    ? [...new Set(input.cityIds.filter((c) => typeof c === 'string' && c))]
    : [];
  // 跨城次数：3 城 → 2 次；1 城 → 0 次。
  const crossings = Math.max(0, cityIds.length - 1);
  const remote = cityIds.some((c) => isRemoteCity(c));

  const lineOf = (key: BudgetTierKey): BudgetLine => {
    const r = BUDGET_CONFIG.tiers[key];
    const lodging = days * r.lodging;
    const paidMainMeals = Math.max(0, days * BUDGET_CONFIG.mainMealsPerDay - foodItems);
    const food = days * r.breakfast + paidMainMeals * r.mainMeal;
    const tickets = otherItems * BUDGET_CONFIG.ticketPerItem;
    const cityTransport = days * r.cityTransport;
    const remoteFee = remote ? days * BUDGET_CONFIG.remoteDailyExtra : 0;
    const intercity = crossings * r.intercity;
    const total = lodging + food + tickets + cityTransport + remoteFee + intercity;
    return {
      lodging,
      food,
      tickets,
      cityTransport,
      remote: remoteFee,
      intercity,
      total
    };
  };

  return {
    economy: lineOf('economy'),
    comfort: lineOf('comfort'),
    luxury: lineOf('luxury'),
    meta: { days, foodItems, otherItems, crossings, cityIds, remote }
  };
}

/**
 * 单城官方路线用：从 Route 的 groups/daysPlan 数出 F/A。
 * 只认去重后的 itemKey（与打卡分母一致），coffee 不入 A。
 */
export function budgetFromRoute(route: {
  days?: number;
  groups?: Array<{ type?: string; items?: Array<{ key?: string }> }>;
  daysPlan?: Array<{ slots?: Array<{ items?: Array<{ key?: string }> }> }> | null;
  hasDayPlan?: boolean;
  cityId?: string;
  id?: string;
}): BudgetEstimate {
  const keys = new Set<string>();
  let foodItems = 0;
  const items = route.hasDayPlan && route.daysPlan
    ? route.daysPlan.flatMap((d) => (d.slots || []).flatMap((s) => s.items || []))
    : (route.groups || []).flatMap((g) => g.items || []);
  for (const it of items) {
    const key = it?.key;
    if (!key || keys.has(key)) continue;
    keys.add(key);
    // 用 key 里的段判断类型（_food_ / _attr_ / _cul_ / _shop_ / _tech_），
    // 避免依赖可能未下发 type 的简化结构。
    if (/_food_/.test(key)) foodItems++;
  }
  const otherItems = Math.max(0, keys.size - foodItems);
  const cityId = String(route.cityId || route.id || '');
  return estimateBudget({
    days: nonNegInt(route.days),
    foodItems,
    otherItems,
    cityIds: cityId ? [cityId] : []
  });
}

/**
 * AI 规划结果用：从 markdown 估天数，从 msgCityIds 定跨城次数。
 * F/A 用轻量启发式（按行识别含餐食关键词的行算 F，其余地点行算 A），
 * 只是给外国游客一个量级参考，不追求逐条精确。
 */
export function estimateBudgetFromAI(markdown: string, cityIds: string[]): BudgetEstimate {
  const text = String(markdown || '');
  const dayNums = Array.from(text.matchAll(/(?:^|\n)[\s>#*_-]*Day\s*(\d{1,2})\b/gi)).map((m) => Number(m[1]));
  const zhDays = Array.from(text.matchAll(/(?:^|\n)[\s>#*_-]*第\s*([0-9一二三四五六七八九十]{1,3})\s*天/g)).map((m) => m[1]);
  const CN: Record<string, number> = { 一: 1, 二: 2, 三: 3, 四: 4, 五: 5, 六: 6, 七: 7, 八: 8, 九: 9, 十: 10 };
  const zhNums = zhDays.map((d) => (/^\d+$/.test(d) ? Number(d) : CN[d] || 1));
  const days = Math.max(1, ...dayNums, ...zhNums);

  const FOOD_RE = /(breakfast|lunch|dinner|brunch|food|eat|restaurant|cafe|coffee|snack|餐|美食|小吃|早餐|午餐|晚餐|咖啡|茶)/i;
  const POI_LINE = /^\s*(?:[-*•]|\d+[.)、]|\|)/;
  let foodItems = 0;
  let otherItems = 0;
  for (const raw of text.split('\n')) {
    const line = raw.trim();
    if (!POI_LINE.test(line) && !/^[\s>#]*[A-Z\u4e00-\u9fff]/.test(line)) continue;
    if (line.length < 3 || line.length > 120) continue;
    if (/\b(?:tip|note|warning|交通提示|温馨提示|注意事项)/i.test(line)) continue;
    if (FOOD_RE.test(line)) foodItems++;
    else otherItems++;
  }

  return estimateBudget({ days, foodItems, otherItems, cityIds });
}
