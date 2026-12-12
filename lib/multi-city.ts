// lib/multi-city.ts —— 多城串联：贪心 TSP + 天数分配 + 真实 POI 填充 + 城际交通节点
//
// 坐标唯一真源：data/cities.js（lat/lng）。
// 输出直接是 Trip 结构，客户端写 localStorage 后跳 /my-trip?trip=xxx。

import routes from '@/data/routes';
import { CITIES } from '@/data/cities';
import { makeTripId, type Slot, type Trip, type TripDay, type TripEntry, type TripItem } from './my-trips';

export const MIN_CITY_COUNT = 2;
export const MAX_CITY_COUNT = 6;
export const MAX_TRIP_DAYS = 21;

const FLIGHT_THRESHOLD_KM = 1200;

const COORD: Record<string, { lat: number; lng: number }> = CITIES.reduce(
  (acc: Record<string, { lat: number; lng: number }>, c: any) => {
    if (typeof c.lat === 'number' && typeof c.lng === 'number') acc[c.cityId] = { lat: c.lat, lng: c.lng };
    return acc;
  },
  {}
);

export interface MultiCityLeg {
  fromCity: string;
  toCity: string;
  fromName: string;
  toName: string;
  distanceKm: number;
  mode: 'train' | 'flight';
  durationText: string;
}

export interface MultiCityPlanResult {
  trip: Trip;
  order: string[];
  legs: MultiCityLeg[];
}

function rad(n: number) {
  return (n * Math.PI) / 180;
}

/** Haversine 公里 */
export function distanceKm(a: { lat: number; lng: number }, b: { lat: number; lng: number }): number {
  const dLat = rad(b.lat - a.lat);
  const dLng = rad(b.lng - a.lng);
  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(dLng / 2) ** 2;
  return 2 * 6371 * Math.asin(Math.min(1, Math.sqrt(h)));
}

function coordOf(route: any): { lat: number; lng: number } {
  return COORD[route.cityId || route.id] || { lat: 0, lng: 0 };
}

/**
 * 贪心 TSP：从最北的城市出发，每次选最近的未访问城市。
 * 例：上海 / 北京 / 西安 → 北京 → 西安 → 上海。
 */
export function greedyCityOrder(list: any[]): any[] {
  if (list.length <= 2) {
    return [...list].sort((a, b) => coordOf(b).lat - coordOf(a).lat);
  }
  const remaining = [...list];
  const startIdx = remaining.reduce(
    (best, c, i) => (coordOf(c).lat > coordOf(remaining[best]).lat ? i : best),
    0
  );
  const order = [remaining.splice(startIdx, 1)[0]];
  while (remaining.length) {
    const last = coordOf(order[order.length - 1]);
    let best = 0;
    let bestDist = Infinity;
    remaining.forEach((c, i) => {
      const d = distanceKm(last, coordOf(c));
      if (d < bestDist) {
        bestDist = d;
        best = i;
      }
    });
    order.push(remaining.splice(best, 1)[0]);
  }
  return order;
}

function legOf(from: any, to: any): MultiCityLeg {
  const d = distanceKm(coordOf(from), coordOf(to));
  const mode: 'train' | 'flight' = d >= FLIGHT_THRESHOLD_KM ? 'flight' : 'train';
  const rawHours =
    mode === 'flight'
      ? d / 700 + 2 // 飞行 + 机场往返
      : Math.max(1.5, d / 240 + 0.5);
  const rounded = Math.round(rawHours * 2) / 2;
  return {
    fromCity: from.id,
    toCity: to.id,
    fromName: String(from.city || from.id),
    toName: String(to.city || to.id),
    distanceKm: Math.round(d),
    mode,
    durationText: `${rounded}h`
  };
}

function capacityOf(route: any): number {
  const plannedDays = Array.isArray(route.daysPlan) ? route.daysPlan.length : 0;
  if (plannedDays > 0) return plannedDays;
  return Math.max(1, Math.ceil(Number(route.total || 0) / 4));
}

function allocateDays(order: any[], legs: MultiCityLeg[], totalDays: number): number[] {
  const n = order.length;
  const days = order.map(() => 1);
  let remaining = Math.max(0, totalDays - n);

  // 长途航班当天全占，目的地至少给 2 天，避免“到达即离开”
  for (let i = 1; i < n && remaining > 0; i += 1) {
    if (legs[i - 1]?.mode === 'flight' && days[i] === 1) {
      days[i] += 1;
      remaining -= 1;
    }
  }

  const caps = order.map(capacityOf);
  while (remaining > 0) {
    let best = -1;
    let bestGap = 0;
    for (let i = 0; i < n; i += 1) {
      const gap = caps[i] - days[i];
      if (gap > bestGap) {
        bestGap = gap;
        best = i;
      }
    }
    // 城市原有天数已吃满：多出来的天数全部留成空白 Day（放最后一座城）
    if (best < 0) best = n - 1;
    days[best] += 1;
    remaining -= 1;
  }
  return days;
}

interface SourceItem {
  key: string;
  slot?: Slot;
  type?: string;
}

function sourceDaysOf(route: any): SourceItem[][] {
  if (Array.isArray(route.daysPlan) && route.daysPlan.length) {
    return route.daysPlan.map((d: any) =>
      (d.slots || []).flatMap((s: any) =>
        (s.items || []).map((it: any) => ({
          key: String(it.key),
          type: String(it.type || ''),
          ...(s.key && s.key !== '__none__' ? { slot: s.key as Slot } : {})
        }))
      )
    );
  }
  const flat = (route.groups || []).flatMap((g: any) =>
    (g.items || []).map((it: any) => ({ key: String(it.key), type: String(it.type || '') }))
  );
  const out: SourceItem[][] = [];
  for (let i = 0; i < flat.length; i += 4) out.push(flat.slice(i, i + 4));
  return out;
}

const FALLBACK_SLOTS: Slot[] = ['morning', 'noon', 'afternoon', 'evening'];

function toEntries(items: SourceItem[], override?: 'train'): TripEntry[] {
  const shift: Record<Slot, Slot | undefined> = {
    morning: 'noon',
    noon: 'afternoon',
    afternoon: 'evening',
    evening: undefined
  };
  return items
    .map((it, i) => {
      let slot: Slot | undefined = it.slot || FALLBACK_SLOTS[i % 4];
      if (override === 'train') slot = slot ? shift[slot] : 'noon';
      return slot
        ? ({ key: it.key, type: 'poi', customName: '', slot } as TripItem)
        : it.key;
    })
    .filter(Boolean) as TripEntry[];
}

/**
 * 跨城抵达日：上午已被交通占用，剩下按「先吃饭、再轻景点、晚上演出」排。
 * 不再机械顺延原 slot —— 否则会出现中午城墙、下午羊肉泡馍这种反人类日程。
 */
function transitDayEntries(allItems: SourceItem[], used: Set<string>): TripEntry[] {
  const take = (pred: (x: SourceItem) => boolean): SourceItem | null => {
    const hit = allItems.find((x) => !used.has(x.key) && pred(x));
    if (!hit) return null;
    used.add(hit.key);
    return hit;
  };
  const toEntry = (it: SourceItem | null, slot: Slot): TripEntry[] =>
    it ? [{ key: it.key, type: 'poi', customName: '', slot } as TripItem] : [];

  // 中午：美食优先（咖啡馆也归在 food / culture 池里，作为轻松第一餐）
  const noon = take((x) => x.type === 'food') || take((x) => x.type === 'culture');
  // 下午：正式景点；没有则退到文化/购物这类轻活动
  const afternoon =
    take((x) => x.type === 'attractions') ||
    take((x) => x.type === 'shopping') ||
    take((x) => x.type === 'culture');
  // 晚上：演出/文化体验，其次再来一顿美食
  const evening =
    take((x) => x.type === 'culture') ||
    take((x) => x.type === 'food') ||
    take((x) => x.type === 'shopping');

  return [
    ...toEntry(noon, 'noon'),
    ...toEntry(afternoon, 'afternoon'),
    ...toEntry(evening, 'evening')
  ];
}

function transportItem(leg: MultiCityLeg, day: number): TripItem {
  const icon = leg.mode === 'flight' ? '✈️' : '🚄';
  return {
    key: `transport_${leg.fromCity}_${leg.toCity}_${day}`,
    type: 'transport',
    customName: `${leg.mode === 'flight' ? 'Flight' : 'High-speed train'} ${leg.fromName} → ${leg.toName}`,
    icon,
    fromCity: leg.fromCity,
    toCity: leg.toCity,
    durationText: leg.durationText,
    ...(leg.mode === 'flight' ? { allDay: true } : { slot: 'morning' as Slot })
  };
}

export function buildMultiCityPlan(input: {
  cityIds: string[];
  totalDays: number;
  locale?: string;
}): MultiCityPlanResult {
  const locale = input.locale || 'en';
  const ids = [...new Set((input.cityIds || []).filter(Boolean))].slice(0, MAX_CITY_COUNT);
  if (ids.length < MIN_CITY_COUNT) throw new Error('TOO_FEW_CITIES');

  const all = routes.getAllRoutes(locale as any, []) as any[];
  const routeMap = new Map(all.map((r) => [r.id, r]));
  const selected = ids.map((id) => routeMap.get(id)).filter(Boolean) as any[];
  if (selected.length < MIN_CITY_COUNT) throw new Error('BAD_CITY');

  const order = greedyCityOrder(selected);
  const legs = order.slice(1).map((to, i) => legOf(order[i], to));
  const total = Math.min(MAX_TRIP_DAYS, Math.max(order.length, Math.round(input.totalDays) || order.length));
  const alloc = allocateDays(order, legs, total);

  const sourceByCity = new Map(order.map((r) => [r.id, sourceDaysOf(r)]));
  const days: TripDay[] = [];
  let globalDay = 0;

  order.forEach((route, cityIndex) => {
    const incoming = cityIndex > 0 ? legs[cityIndex - 1] : null;
    const sourceDays = sourceByCity.get(route.id) || [];
    const allCityItems = sourceDays.flat();
    const used = new Set<string>();

    for (let localDay = 1; localDay <= alloc[cityIndex]; localDay += 1) {
      globalDay += 1;
      let items: TripEntry[] = [];

      if (localDay === 1 && incoming?.mode === 'flight') {
        // 长途航班：全天交通，留白让用户休息，不塞当天原计划景点
        items = [transportItem(incoming, globalDay)];
      } else if (localDay === 1 && incoming?.mode === 'train') {
        // 短途高铁：上午到达；中午先吃饭，下午景点，晚上演出/夜生活
        items = [
          transportItem(incoming, globalDay),
          ...transitDayEntries(allCityItems, used)
        ];
      } else {
        const sourceIndex = incoming?.mode === 'flight' ? localDay - 2 : localDay - 1;
        const source = (sourceDays[sourceIndex] || []).filter((it) => !used.has(it.key));
        source.forEach((it) => used.add(it.key));
        items = toEntries(source);
      }

      days.push({ day: globalDay, items });
    }
  });

  const title = `${order.map((r) => String(r.city || r.id)).join(' → ')} · ${total}D`;
  const trip: Trip = {
    tripId: makeTripId(),
    title: title.slice(0, 80),
    cities: order.map((r) => r.id),
    days,
    pocket: [],
    updatedAt: Date.now()
  };

  return { trip, order: order.map((r) => r.id), legs };
}
