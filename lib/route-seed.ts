// lib/route-seed.ts —— 官方路线 → 个人行程种子（服务端专用）
//
// 单独抽出来的原因：详情页要把 seed 作为 props 下发，首页「规划我的行程」弹窗
// 点击经典路线时也要**临时**算一份（走 /api/route-seed）。两处必须完全同源，
// 否则「详情页添加」与「弹窗添加」会生成结构不同的行程。
//
// 只保留 day / itemKey / slot：客户端不必碰 170KB 的路线数据，
// 深拷贝也只发生在这份精简结构上。

import type { Route } from '@/components/types';
import type { RouteSeed, Slot } from '@/lib/my-trips';

const SLOTS: Slot[] = ['morning', 'noon', 'afternoon', 'evening'];

function asSlot(v: unknown): Slot | undefined {
  return typeof v === 'string' && (SLOTS as string[]).includes(v) ? (v as Slot) : undefined;
}

export function toSeed(route: Route): RouteSeed {
  const byDay = new Map<number, Array<{ key: string; slot?: Slot }>>();

  // 有分时段计划：按 daysPlan 的顺序取，slot 用 slot.key（morning/noon/afternoon/evening）
  if (route.hasDayPlan && route.daysPlan?.length) {
    for (const d of route.daysPlan) {
      const list = byDay.get(d.day) || [];
      for (const slot of d.slots) {
        const s = asSlot(slot.key) || asSlot(slot.items[0]?.slot);
        for (const item of slot.items) {
          const key = item.itemKey || item.key;
          if (key) list.push({ key, ...(s ? { slot: s } : {}) });
        }
      }
      byDay.set(d.day, list);
    }
  }

  // 没有 daysPlan（按类型分组的路线）：用 item 自带 day / slot
  if (!byDay.size) {
    for (const g of route.groups) {
      for (const item of g.items) {
        const day = Number(item.day) || 1;
        const list = byDay.get(day) || [];
        const key = item.itemKey || item.key;
        const s = asSlot(item.slot);
        if (key) list.push({ key, ...(s ? { slot: s } : {}) });
        byDay.set(day, list);
      }
    }
  }

  return {
    routeId: route.id,
    title: route.name,
    cityId: route.cityId,
    days: [...byDay.entries()]
      .sort((a, b) => a[0] - b[0])
      .map(([day, items]) => ({ day, items }))
  };
}
