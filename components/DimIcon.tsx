'use client';

// components/DimIcon.tsx —— 四维专属图标 + 分数驱动的外观进阶
//
// 线稿 → 浅底 → 实心 → 实心带星（20 / 50 / 100 分），让用户一眼看出最强的维度。
// 同一份 DIM_ICON 也供 ECharts 雷达图的 HTML 轴标签复用，避免图标口径漂移。

import { Building2, Mountain, Utensils, Landmark, Star, type LucideIcon } from 'lucide-react';
import type { Dim } from '@/lib/level';
import { DIM_STYLE, dimStage } from '@/lib/dimension-style';

export const DIM_ICON: Record<Dim, LucideIcon> = {
  cities: Building2,
  attractions: Mountain,
  food: Utensils,
  culture: Landmark
};

/** 仅图标本体（雷达轴标签用），颜色由调用方按 DIM_STYLE 决定 */
export function DimIcon({
  dim,
  size = 14,
  className = ''
}: {
  dim: Dim;
  size?: number;
  className?: string;
}) {
  const Icon = DIM_ICON[dim];
  return <Icon size={size} strokeWidth={1.9} className={className} aria-hidden="true" />;
}

export default function DimensionGlyph({
  dim,
  value,
  size = 44
}: {
  dim: Dim;
  value: number;
  size?: number;
}) {
  const style = DIM_STYLE[dim];
  const stage = dimStage(value);
  const solid = stage >= 2;
  const soft = stage === 1;

  return (
    <span
      className="relative inline-flex shrink-0 items-center justify-center"
      style={{ width: size, height: size }}
      aria-hidden="true"
    >
      <span
        className="flex h-full w-full items-center justify-center rounded-xl border transition-colors duration-300"
        style={{
          backgroundColor: solid ? style.color : soft ? style.soft : '#FFFFFF',
          borderColor: style.color,
          color: solid ? '#FFFFFF' : style.color,
          borderWidth: stage === 0 ? 1.4 : 1.2
        }}
      >
        <DimIcon dim={dim} size={Math.round(size * 0.55)} />
      </span>
      {stage === 3 ? (
        <span
          className="absolute -end-1.5 -top-1.5 flex h-4 w-4 items-center justify-center rounded-full bg-white shadow-sm"
          style={{ border: `1px solid ${style.color}` }}
        >
          <Star size={10} fill={style.color} color={style.color} />
        </span>
      ) : null}
    </span>
  );
}
