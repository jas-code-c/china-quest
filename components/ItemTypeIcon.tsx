'use client';

// components/ItemTypeIcon.tsx —— 行程条目的语义化主图标（详情页 / 打卡页共用）
//
// 2026-12：取代清一色 emoji 定位针。按 type 选 Lucide 单色线稿，
// 主色只有两种：釉蓝 #2B5B84（景点/文化/科技）与古铜金 #9A7B3C（美食/购物/咖啡），
// 用 10% 透明度的同色底托住图标，大小统一，视觉层级稳定。

import { Camera, Cpu, Coffee, Drama, ShoppingBag, Utensils, type LucideIcon } from 'lucide-react';

const TYPE_ICON: Record<string, { Icon: LucideIcon; color: string }> = {
  attractions: { Icon: Camera, color: '#2B5B84' },
  food: { Icon: Utensils, color: '#9A7B3C' },
  culture: { Icon: Drama, color: '#2B5B84' },
  shopping: { Icon: ShoppingBag, color: '#9A7B3C' },
  tech: { Icon: Cpu, color: '#2B5B84' },
  coffee: { Icon: Coffee, color: '#9A7B3C' }
};

export default function ItemTypeIcon({
  type,
  size = 'md'
}: {
  type: string;
  size?: 'sm' | 'md';
}) {
  const conf = TYPE_ICON[type] || TYPE_ICON.attractions;
  const Icon = conf.Icon;
  const sm = size === 'sm';

  return (
    <span
      className={
        'inline-flex shrink-0 items-center justify-center ' +
        (sm ? 'h-6 w-6 rounded-lg' : 'h-8 w-8 rounded-full')
      }
      style={{ backgroundColor: `${conf.color}1A`, color: conf.color }}
      aria-hidden="true"
    >
      <Icon className={sm ? 'h-3.5 w-3.5' : 'h-5 w-5'} strokeWidth={1.8} />
    </span>
  );
}
