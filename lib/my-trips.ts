// lib/my-trips.ts
// 自建行程的数据层：本地存储、纯函数变更、AI 结果合并。
// 纯客户端逻辑（不含服务端依赖），可被组件与测试直接引用。
//
// ⚠️ 向下兼容：TripDay.items 是 `(string | TripItem)[]`。
//    旧版本存的是纯 itemKey 字符串数组，读的时候原样保留即可，不需要迁移脚本。

/** 时段：用于 /my-trip 的极小标签与稳定排序 */
export type Slot = 'morning' | 'noon' | 'afternoon' | 'evening';
export const SLOT_ORDER: Record<Slot, number> = { morning: 0, noon: 1, afternoon: 2, evening: 3 };

/** 'poi' = 库内 POI，但带了 slot 等元数据（key 仍是 itemKey） */
export type ItemKind = 'custom' | 'transport' | 'poi';

/** 用户自建条目 / 带元数据的库内 POI */
export interface TripItem {
  key: string; // custom_xxx / transport_xxx / route_<city>_...（poi 时）
  type: ItemKind;
  customName: string; // 用户输入的原文，绝不翻译（poi 时可为空，渲染时查库）
  icon?: string; // 🚄 ✈️ 🚕 ✨ 等
  /** 跨城交通的起终点城市 id（如 beijing / xian）；仅 transport 使用 */
  fromCity?: string;
  toCity?: string;
  /** 时段标签；交通节点继承上一个地点的时段 */
  slot?: Slot;
  /** 跨城交通耗时文案（4.5h / 5h 含机场往返） */
  durationText?: string;
  /** 长途航班占用全天，当天不再排密集景点 */
  allDay?: boolean;
}

/** 普通 POI 用 itemKey 字符串；带 slot 的 POI 与自建条目用对象。三者可共存于同一天。 */
export type TripEntry = string | TripItem;

/** 取条目的 slot；纯字符串旧数据没有 slot */
export function slotOf(e: TripEntry): Slot | undefined {
  return typeof e === 'string' ? undefined : e.slot;
}

export interface TripDay {
  day: number;
  items: TripEntry[];
}

export interface Trip {
  tripId: string;
  /** 行程标题（AI 保存 / 手动新建都会写入；旧数据没有，渲染时兜底） */
  title?: string;
  /** 分享短 id（6 位）；生成后长期复用 */
  shareId?: string;
  /** 云端文档 id（web_trips._id）；未登录或未同步时为空 */
  cloudId?: string;
  /** 由哪条官方路线复制而来（route.id）；用于「是否已添加过」判断，不影响任何渲染 */
  fromRouteId?: string;
  /** 旧版遗留字段，仅为兼容历史数据；新逻辑一律不读它 */
  cityId?: string;
  /** 本行程包含的城市 id（口袋区 Tab 的数据源），允许多城混排 */
  cities?: string[];
  days: TripDay[];
  updatedAt: number;
  /** 用户新建、尚未排入某天的自定义/交通条目（旧数据没有这个字段，默认 []） */
  pocket?: TripItem[];
  /**
   * 待办清单的用户态：**只存覆盖项与自定义条目**，
   * 自动任务（订酒店/订交通/买门票）每次由 days 现算，这里只记 checked / hidden。
   */
  todos?: TripTodo[];
}

/** 待办清单条目（持久化部分） */
export interface TripTodo {
  /** 自动任务用稳定 id（hotel:bj / transport:bj>sh:... / ticket:route_bj_attr_1）；自定义用 custom_xxx */
  id: string;
  kind: 'hotel' | 'transport' | 'ticket' | 'custom';
  /** 仅自定义条目有：用户输入的原文 */
  text?: string;
  checked?: boolean;
  /** 自动任务被删除时打标记，避免下次生成又冒出来 */
  hidden?: boolean;
}

export const TRIPS_KEY = 'travel_trace_my_trips';

/** 单条行程最多天数，避免用户狂点「新建一天」 */
export const MAX_DAYS = 14;

/** 交通工具的默认图标（弹窗里可覆盖） */
export const TRANSPORT_ICONS: Record<string, string> = {
  plane: '✈️',
  train: '🚄',
  bus: '🚌',
  taxi: '🚕'
};

export function makeTripId(): string {
  return `trip_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
}

/** 生成自建条目的 key：前缀本身就是类型标记，渲染时不用查表也能识别 */
export function makeItemKey(kind: ItemKind): string {
  return `${kind}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
}

export function entryKey(e: TripEntry): string {
  return typeof e === 'string' ? e : e.key;
}

export function isTripItem(e: TripEntry): e is TripItem {
  return typeof e !== 'string' && Boolean(e && e.type && e.customName !== undefined);
}

export function isSpecialKey(key: string): boolean {
  return key.startsWith('custom_') || key.startsWith('transport_');
}

/**
 * 从普通 POI 的 itemKey 反推城市 id。
 * 格式固定为 `route_<cityId>_<attr|food|cul|shop>_<n>`，cityId 本身不含下划线。
 */
export function cityOfKey(key: string): string | null {
  if (typeof key !== 'string' || !key.startsWith('route_')) return null;
  const parts = key.split('_');
  return parts.length >= 4 ? parts[1] : null;
}

/** 行程涉及的所有城市：显式 cities ∪ 从已排期 itemKey 推断 ∪ 旧版 cityId */
export function tripCities(trip: Trip): string[] {
  const set = new Set<string>(Array.isArray(trip.cities) ? trip.cities.filter((c) => typeof c === 'string' && c) : []);
  if (typeof trip.cityId === 'string' && trip.cityId) set.add(trip.cityId);
  for (const d of trip.days) {
    for (const e of d.items) {
      const c = cityOfKey(entryKey(e));
      if (c) set.add(c);
    }
  }
  return [...set];
}

/** 往行程里加一座城市（口袋区多一个 Tab），已有则不重复 */
export function addCityToTrip(trip: Trip, cityId: string): Trip {
  const cities = tripCities(trip);
  if (cities.includes(cityId)) return trip;
  return { ...trip, cities: [...cities, cityId], updatedAt: Date.now() };
}

/**
 * 从行程里彻底移除一座城市：cities、旧版 cityId、该城的排期 POI、相关交通与待办。
 * 只删 cities 字段会被 tripCities() 从 days 的 itemKey 再推断出来，必须一起清。
 */
export function removeCityFromTrip(trip: Trip, cityId: string): Trip {
  const related = (e: TripEntry) => {
    if (cityOfKey(entryKey(e)) === cityId) return true;
    if (isTripItem(e) && e.type === 'transport' && (e.fromCity === cityId || e.toCity === cityId)) {
      return true;
    }
    return false;
  };
  const esc = cityId.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const todoHit = new RegExp(`(^|[:>_])${esc}([:>_]|$)`);
  return {
    ...trip,
    cities: (trip.cities || []).filter((c) => c !== cityId),
    ...(trip.cityId === cityId ? { cityId: undefined } : {}),
    days: trip.days.map((d) => ({ ...d, items: d.items.filter((e) => !related(e)) })),
    pocket: (trip.pocket || []).filter((e) => !related(e)),
    todos: (trip.todos || []).filter((td) => !todoHit.test(td.id)),
    updatedAt: Date.now()
  };
}

const VALID_SLOTS: Slot[] = ['morning', 'noon', 'afternoon', 'evening'];

function normalizeEntry(v: any): TripEntry | null {
  if (typeof v === 'string' && v.length > 0) return v;
  if (
    v && typeof v === 'object' && typeof v.key === 'string' &&
    (v.type === 'custom' || v.type === 'transport' || v.type === 'poi')
  ) {
    return {
      key: v.key,
      type: v.type,
      customName: typeof v.customName === 'string' ? v.customName : '',
      ...(typeof v.icon === 'string' ? { icon: v.icon } : {}),
      ...(typeof v.fromCity === 'string' ? { fromCity: v.fromCity } : {}),
      ...(typeof v.toCity === 'string' ? { toCity: v.toCity } : {}),
      ...(typeof v.durationText === 'string' ? { durationText: v.durationText } : {}),
      ...(v.allDay === true ? { allDay: true } : {}),
      ...(VALID_SLOTS.includes(v.slot) ? { slot: v.slot as Slot } : {})
    } as TripItem;
  }
  return null;
}


/** 待办清单：只收结构合法的条目，脏数据直接丢 */
function normalizeTodos(v: any): TripTodo[] {
  if (!Array.isArray(v)) return [];
  const KINDS = ['hotel', 'transport', 'ticket', 'custom'];
  return v
    .filter((x: any) => x && typeof x.id === 'string' && x.id)
    .map((x: any) => {
      const kind = KINDS.includes(x.kind) ? x.kind : 'custom';
      const item: TripTodo = { id: String(x.id).slice(0, 120), kind };
      if (typeof x.text === 'string' && x.text.trim()) item.text = x.text.trim().slice(0, 80);
      if (x.checked === true) item.checked = true;
      if (x.hidden === true) item.hidden = true;
      return item;
    })
    .slice(0, 200);
}
function normalizePocket(v: any): TripItem[] {
  if (!Array.isArray(v)) return [];
  return v.map(normalizeEntry).filter((x): x is TripItem => isTripItem(x as TripEntry));
}

/** 读：容错处理脏数据（手动改过 localStorage / 旧版本结构） */
export function readTrips(): Trip[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(TRIPS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];

    return parsed
      .map(normalizeTrip)
      .filter((t: Trip | null): t is Trip => t !== null);
  } catch {
    return [];
  }
}

/** 单条行程归一化：本地读取与云端拉取共用，保证两条通路结构一致 */
export function normalizeTrip(t: any): Trip | null {
  if (!t || typeof t.tripId !== 'string' || !Array.isArray(t.days)) return null;

  const base: Trip = {
    tripId: t.tripId,
    ...(typeof t.title === 'string' && t.title.trim() ? { title: t.title.trim().slice(0, 80) } : {}),
    ...(typeof t.shareId === 'string' && t.shareId ? { shareId: t.shareId } : {}),
    ...(typeof t.cloudId === 'string' && t.cloudId ? { cloudId: t.cloudId } : {}),
    ...(typeof t.fromRouteId === 'string' && t.fromRouteId ? { fromRouteId: t.fromRouteId } : {}),
    ...(typeof t.cityId === 'string' ? { cityId: t.cityId } : {}),
    updatedAt: Number(t.updatedAt) || Date.now(),
    pocket: normalizePocket(t.pocket),
    todos: normalizeTodos(t.todos),
    days: (Array.isArray(t.days) ? t.days : [])
      .filter((d: any) => d && Number.isFinite(Number(d.day)))
      .map((d: any) => ({
        day: Number(d.day),
        items: (Array.isArray(d.items) ? d.items : [])
          .map(normalizeEntry)
          .filter((x: TripEntry | null): x is TripEntry => x !== null)
      }))
      .sort((a: TripDay, b: TripDay) => a.day - b.day)
  };

  // 旧数据没有 cities：从 itemKey 与历史 cityId 推断，保证口袋 Tab 不为空
  const explicit = Array.isArray(t.cities) ? t.cities.filter((c: any) => typeof c === 'string' && c) : [];
  base.cities = tripCities({ ...base, cities: explicit });
  return base;
}

export function writeTrips(trips: Trip[]): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(TRIPS_KEY, JSON.stringify(trips));
    // 广播：全局「查看我的行程」快捷浮层据此显示/隐藏，不必轮询
    window.dispatchEvent(new CustomEvent('tt-trips-updated'));
  } catch {
    /* 隐私模式 / 配额满：静默失败，页面仍可用（内存态） */
  }
}

export function findTrip(trips: Trip[], tripId: string): Trip | undefined {
  return trips.find((t) => t.tripId === tripId);
}

/** 首次使用时给一个 Day 1 的空行程，避免用户面对空白无从下手 */
export function createTrip(cityId: string, days = 1, title?: string): Trip {
  return {
    tripId: makeTripId(),
    ...(title ? { title: title.slice(0, 80) } : {}),
    cityId, // 兼容旧版读法；新逻辑一律走 cities
    cities: cityId ? [cityId] : [],
    updatedAt: Date.now(),
    pocket: [],
    days: Array.from({ length: Math.max(1, days) }, (_, i) => ({ day: i + 1, items: [] }))
  };
}

/** 官方路线 → 个人行程的入参（由服务端 page.tsx 构造，只含必要字段，不带 170KB 路线数据） */
export interface RouteSeed {
  routeId: string;
  title: string;
  cityId: string;
  /** day → 该天的 itemKey + 时段（顺序即官方推荐顺序） */
  days: Array<{ day: number; items: Array<{ key: string; slot?: Slot }> }>;
}

/**
 * 由官方静态路线生成一份**完全独立**的个人行程。
 *
 * 三个要点：
 *   1) 深拷贝：逐条重建对象，只保留 itemKey 字符串（不可变），
 *      不持有 route 数组 / 对象的任何引用 → 之后在 /my-trip 增删改绝不影响官方数据；
 *   2) 同天防重：用 Set 保证同一天内不会出现两个相同 itemKey；
 *   3) 打上 fromRouteId，供「已添加过」提示使用。
 */
export function tripFromRoute(seed: RouteSeed): Trip {
  const days: TripDay[] = [...seed.days]
    .sort((a, b) => a.day - b.day)
    .map((d) => {
      const seen = new Set<string>();
      const items: TripEntry[] = [];
      for (const it of d.items) {
        if (!it?.key || seen.has(it.key)) continue;
        seen.add(it.key);
        // poi 型条目：渲染时按 itemKey 查库，切语种不残留旧名
        items.push({ key: it.key, type: 'poi', customName: '', ...(it.slot ? { slot: it.slot } : {}) } as TripItem);
      }
      return { day: d.day, items };
    })
    .filter((d) => d.items.length > 0);

  return {
    tripId: makeTripId(),
    title: seed.title.slice(0, 80),
    cities: seed.cityId ? [seed.cityId] : [],
    days: days.length ? days : [{ day: 1, items: [] }],
    updatedAt: Date.now(),
    pocket: [],
    fromRouteId: seed.routeId
  };
}

/** 是否已经复制过这条官方路线（同名也算，避免用户重复点） */
export function hasRouteCopy(trips: Trip[], routeId: string, title?: string): boolean {
  return trips.some(
    (t) => t.fromRouteId === routeId || (Boolean(title) && (t.title || '').trim() === String(title).trim())
  );
}

/** 6 位分享短 id（避免额外依赖 nanoid） */
export function makeShareId(): string {
  const alphabet = 'abcdefghjkmnpqrstuvwxyz23456789';
  let out = '';
  for (let i = 0; i < 6; i++) out += alphabet[Math.floor(Math.random() * alphabet.length)];
  return out;
}

/** 行程显示名：优先自定义标题，其次「城市名 · 行程 N」，最后兜底 */
export function tripTitle(trip: Trip, fallback: string, index?: number): string {
  const t = (trip.title || '').trim();
  if (t) return t;
  return index === undefined ? fallback : `${fallback} ${index + 1}`;
}

/** 重命名行程：只改标题与 updatedAt，其余字段原样保留（纯函数，便于本地/云端共用） */
export function renameTrip(trip: Trip, title: string): Trip {
  const next = String(title || '').trim().slice(0, 40);
  if (!next || next === (trip.title || '')) return trip;
  return { ...trip, title: next, updatedAt: Date.now() };
}

function pocketOf(trip: Trip): TripItem[] {
  return Array.isArray(trip.pocket) ? trip.pocket : [];
}

/** 把自建条目放进口袋区（未排期） */
export function addToPocket(trip: Trip, item: TripItem): Trip {
  const pocket = pocketOf(trip).filter((x) => x.key !== item.key);
  return { ...trip, pocket: [...pocket, item], updatedAt: Date.now() };
}

/**
 * 把任意条目加到指定天（跨天去重：同一条目不会同时出现在多天）。
 * 若条目来自口袋区，会同步从口袋移除。
 */
export function addEntryToDay(trip: Trip, day: number, entry: TripEntry): Trip {
  const key = entryKey(entry);
  const cleaned = trip.days.map((d) => ({
    ...d,
    items: d.items.filter((e) => entryKey(e) !== key)
  }));

  const target = cleaned.find((d) => d.day === day);
  if (target) {
    target.items = [...target.items, entry];
  } else {
    cleaned.push({ day, items: [entry] });
  }

  return {
    ...trip,
    days: sortDays(cleaned),
    pocket: pocketOf(trip).filter((x) => x.key !== key),
    updatedAt: Date.now()
  };
}

/** 兼容旧调用：普通 POI 用字符串 itemKey */
export function addItemToDay(trip: Trip, day: number, itemKey: string): Trip {
  return addEntryToDay(trip, day, itemKey);
}

/** 删除某天的条目；自建条目会退回口袋区，不会凭空消失 */
export function removeItem(trip: Trip, day: number, key: string): Trip {
  const dayData = trip.days.find((d) => d.day === day);
  const removed = dayData?.items.find((e) => entryKey(e) === key);
  const pocket = pocketOf(trip);
  const restored =
    isTripItem(removed as TripEntry) && (removed as TripItem).type !== 'poi' &&
      !pocket.some((x) => x.key === key)
      ? [...pocket, removed as TripItem]
      : pocket;

  return {
    ...trip,
    days: trip.days.map((d) => (d.day === day ? { ...d, items: d.items.filter((e) => entryKey(e) !== key) } : d)),
    pocket: restored,
    updatedAt: Date.now()
  };
}

/**
 * /my-trip 的显示顺序：有时段的按 morning → noon → afternoon → evening 分组，
 * 同组（以及全部无时段的旧数据）严格保持添加顺序。
 * 无 slot 排最后；旧数据全无 slot 时顺序完全不变，向下兼容。
 */
export function sortEntriesForDisplay(items: TripEntry[]): TripEntry[] {
  const rank = (e: TripEntry) => {
    const s = slotOf(e);
    return s ? SLOT_ORDER[s] : 4;
  };
  return items
    .map((e, i) => ({ e, i }))
    .sort((a, b) => rank(a.e) - rank(b.e) || a.i - b.i)
    .map((x) => x.e);
}

/** 给条目重新绑定 slot（字符串 POI 在跨时段移动时升级成 poi 型对象） */
function withSlot(e: TripEntry, slot?: Slot): TripEntry {
  if (typeof e === 'string') {
    return slot ? ({ key: e, type: 'poi', customName: '', slot } as TripItem) : e;
  }
  const rest: TripItem = { key: e.key, type: e.type, customName: e.customName };
  if (e.icon) rest.icon = e.icon;
  if (e.fromCity) rest.fromCity = e.fromCity;
  if (e.toCity) rest.toCity = e.toCity;
  if (slot) rest.slot = slot;
  return rest;
}

/** dir: -1 上移，1 下移。按「显示顺序」交换，并把 slot 绑定到位置，避免排序把移动撤销 */
export function moveItem(trip: Trip, day: number, key: string, dir: -1 | 1): Trip {
  return {
    ...trip,
    days: trip.days.map((d) => {
      if (d.day !== day) return d;
      const sorted = sortEntriesForDisplay(d.items);
      const i = sorted.findIndex((e) => entryKey(e) === key);
      const j = i + dir;
      if (i < 0 || j < 0 || j >= sorted.length) return d;

      const a = sorted[i];
      const b = sorted[j];
      const next = [...sorted];
      next[i] = withSlot(b, slotOf(a));
      next[j] = withSlot(a, slotOf(b));
      return { ...d, items: next };
    }),
    updatedAt: Date.now()
  };
}

export function addDay(trip: Trip, afterDay?: number): Trip {
  if (trip.days.length >= MAX_DAYS) return trip;

  const used = new Set(trip.days.map((d) => d.day));
  let day = trip.days.length + 1;
  while (used.has(day)) day++;

  const next = [...trip.days, { day, items: [] as TripEntry[] }];
  const sorted = sortDays(next);
  if (afterDay) {
    const idx = sorted.findIndex((d) => d.day === afterDay);
    if (idx >= 0) {
      const [moved] = sorted.splice(sorted.length - 1, 1);
      sorted.splice(idx + 1, 0, moved);
    }
  }
  return { ...trip, days: sorted, updatedAt: Date.now() };
}

/** 删除整天时，该天的自建条目退回口袋区 */
export function removeDay(trip: Trip, day: number): Trip {
  if (trip.days.length <= 1) return trip;
  const target = trip.days.find((d) => d.day === day);
  const pocket = pocketOf(trip);
  const restored = [...pocket];
  for (const e of target?.items || []) {
    // poi 是库内地点，删除后由口袋区按「未排期」自动派生，不需要塞进 pocket
    if (isTripItem(e) && e.type !== 'poi' && !restored.some((x) => x.key === e.key)) restored.push(e);
  }
  return {
    ...trip,
    days: trip.days.filter((d) => d.day !== day),
    pocket: restored,
    updatedAt: Date.now()
  };
}

function sortDays(days: TripDay[]): TripDay[] {
  return [...days].sort((a, b) => a.day - b.day);
}

/** 把 AI 解析出来的天数并进已有行程（按天并集、跨天去重） */
export function mergeParsedDays(trip: Trip, incoming: TripDay[]): Trip {
  let next = trip;
  for (const d of incoming) {
    for (const entry of d.items) {
      next = addEntryToDay(next, d.day, entry);
    }
  }
  return next;
}

/** 行程里已排期的所有 key（用于计算口袋区剩余 POI） */
export function usedKeys(trip: Trip): Set<string> {
  return new Set(trip.days.flatMap((d) => d.items.map(entryKey)));
}
