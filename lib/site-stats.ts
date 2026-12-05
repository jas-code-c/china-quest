// lib/site-stats.ts —— 全站「城市 / 路线」总数的唯一来源
//
// 为什么要有这个文件：文案里到处写死「100 座城市」，城市扩到 110 后要逐个语种改一遍，
// 每次加城都得重来。现在 17 份语言包里写的是占位符 {cities} / {routes}，
// 数字由这里在渲染时注入；data/cities.js 加一条，全站文案自动跟着变。
//
// 两条注意：
//   1. 客户端组件（GlobalSearch / GuideModal）不要直接 import 本文件——会把 data/cities.js
//      带进全站共享 chunk。它们的数字由 layout 以 props 下发（TOTAL_CITIES）。
//   2. 官方路线与城市目前 1:1（getAllRoutes 返回 110，与 CITIES.length 相等），
//      所以 TOTAL_ROUTES 直接取城市数；哪天真拆开再改成从 routes 里数。

import { CITIES } from '@/data/cities';

/** 城市总数 */
export const TOTAL_CITIES = CITIES.length;

/** 官方精选路线总数（当前与城市 1:1） */
export const TOTAL_ROUTES = TOTAL_CITIES;

/** 文案占位符的取值表：给 next-intl 的 t(key, STAT_VALUES) 用 */
export const STAT_VALUES = { cities: TOTAL_CITIES, routes: TOTAL_ROUTES } as const;

/**
 * 原生字符串替换（服务端页面的 pick() / metadata 用，不走 next-intl）。
 * 把 {cities} / {routes} 换成真实数字，其余内容原样保留。
 */
export function fillStats(text: string): string {
  return text.replace(/\{(cities|routes)\}/g, (_, k: keyof typeof STAT_VALUES) => String(STAT_VALUES[k]));
}
