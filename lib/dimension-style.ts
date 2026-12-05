// lib/dimension-style.ts —— Web 端四维成就的专属配色（与小程序端口径对齐）
//
// 城市釉蓝 / 景点古铜金 / 美食暖橙 / 文化神秘紫。
// 统一供成就卡、进度条与 ECharts 雷达图使用，避免三处各写一套颜色漂移。

import type { Dim } from '@/lib/level';

export interface DimStyle {
  color: string;
  soft: string;
  /** 6 位色 + alpha 后缀，给 ECharts 用 */
  alpha: (hexAlpha: string) => string;
}

const make = (color: string, soft: string): DimStyle => ({
  color,
  soft,
  alpha: (hexAlpha: string) => color + hexAlpha
});

export const DIM_STYLE: Record<Dim, DimStyle> = {
  cities: make('#2B5B84', '#E8F0F6'), // 釉蓝
  attractions: make('#D4A843', '#FBF4E2'), // 古铜金
  food: make('#D97736', '#FCEEE4'), // 暖橙
  culture: make('#7B5E9B', '#F0EBF6') // 神秘紫
};

/** 图标进阶：空心线稿 → 浅底 → 实心 → 实心 + 星标（20 / 50 / 100 分） */
export function dimStage(value: number): 0 | 1 | 2 | 3 {
  if (value >= 100) return 3;
  if (value >= 50) return 2;
  if (value >= 20) return 1;
  return 0;
}
