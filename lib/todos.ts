// lib/todos.ts —— 「待办清单」的纯逻辑：从行程自动生成任务 + 合并用户状态
//
// 设计要点：
//   · 自动任务**不落库**，每次从 trip.days / trip.pocket 现算，id 稳定
//     （hotel:cityId / transport:a>b / transport:manual:<名字> / ticket:itemKey），
//     所以用户勾选、删除的状态可以只存覆盖项（Trip.todos）而不怕数据变化。
//   · 展示用当前语言的城市/景点名，跳转用**英文名**（Klook / Trip.com 的站内搜索只认英文）。
import { cityOfKey, entryKey, type Trip, type TripEntry, type TripTodo } from './my-trips';

export type TodoKind = 'hotel' | 'transport' | 'ticket' | 'custom';

/**
 * 交通范围：只有**跨城**才值得给 Trip.com 预订按钮。
 * 市内通勤（步行 / 打车 / 地铁 / 公交）根本没有可订的票，
 * 给它「去预订」会让用户以为产品分不清走到巷子和坐高铁。
 */
export type TransportScope = 'intercity' | 'local';

export interface AutoTodo {
  id: string;
  kind: TodoKind;
  /** 展示文案里的城市 / 景点名（当前语言） */
  label: string;
  /** 拼联盟链接用的名字（英文，取不到时退回 label） */
  target: string;
  /** 手动交通节点的专属图标（✈️ / 🚄 / 🚗…）；其余类别不带 */
  icon?: string;
  /** 仅 kind==='transport' 有意义：只有 intercity 才渲染预订按钮 */
  scope?: TransportScope;
}

export interface TodoView {
  id: string;
  kind: TodoKind;
  label: string;
  target: string;
  checked: boolean;
  custom?: boolean;
  icon?: string;
  scope?: TransportScope;
}

const KIND_ORDER: Record<TodoKind, number> = { hotel: 0, transport: 1, ticket: 2, custom: 3 };

// ── 手动交通节点 ────────────────────────────────────────────────

/**
 * 交通方式词表。**只收「出行方式」，不收地点名**：
 * `airport / 机场` 是地名不是方式 —— 之前把它算进航班词，
 * 导致「磁悬浮到浦东机场」被当成坐飞机、还给了机票预订按钮。
 */
const FLIGHT_RE = /飞机|航班|机票|飞往|起飞|flight|\bfly\b|\bflying\b|\bair\b|airline|planes?|jet|airfare/i;
const TRAIN_RE = /高铁|火车|动车|列车|铁路|城际|trains?|\brail\b|rails?|railway|bullet|shinkansen/i;
const WALK_RE = /步行|走路|徒步|\bwalk|on foot/i;
const TAXI_RE = /打车|打的|出租车|网约车|滴滴|的士|\btaxi\b|\bcab\b|didi/i;
/** 地铁类：含磁悬浮 —— 它是市内轨道，不是城际铁路 */
const METRO_RE = /地铁|磁悬浮|metro|subway|underground|maglev|轻轨/i;
const BUS_RE = /公交|巴士|大巴|\bbus\b|\btram\b|ferry|轮渡|摆渡/i;

type TransitMode = 'flight' | 'train' | 'walk' | 'taxi' | 'metro' | 'bus';

/** 词表 + 对应图标；顺序只在「同一位置」时决定优先级（例如「轻轨」同属 train/metro） */
const MODE_RULES: Array<{ mode: TransitMode; icon: string; re: RegExp }> = [
  { mode: 'flight', icon: '✈️', re: FLIGHT_RE },
  { mode: 'train', icon: '🚄', re: TRAIN_RE },
  { mode: 'walk', icon: '🚶', re: WALK_RE },
  { mode: 'taxi', icon: '🚕', re: TAXI_RE },
  { mode: 'metro', icon: '🚇', re: METRO_RE },
  { mode: 'bus', icon: '🚌', re: BUS_RE }
];

const INTERCITY_MODES: ReadonlyArray<TransitMode> = ['flight', 'train'];

/**
 * 取**最先出现**的方式词。
 * AI 常写「high-speed train or flight」这种双写，只有按位置取第一个才不会被后面的词带偏；
 * 「Maglev … to Pudong Airport」也会命中 maglev（位置 0）而不是机场。
 */
function firstModeOf(text: string): { mode: TransitMode; icon: string } | null {
  let best: { mode: TransitMode; icon: string; pos: number } | null = null;
  for (const rule of MODE_RULES) {
    const m = text.match(rule.re);
    if (!m || typeof m.index !== 'number') continue;
    if (!best || m.index < best.pos) best = { mode: rule.mode, icon: rule.icon, pos: m.index };
  }
  return best ? { mode: best.mode, icon: best.icon } : null;
}

/** 明确的跨城结构：A → B、「从 A 到 B」、「from A to B」 */
const CITY_PAIR_RE = /(?:→|->|—>)|(?:从|由)[^\n，。；]{1,20}(?:到|去|前往|至)|(?:\bfrom\b[^\n,.;]{2,30}\bto\b)/i;

/** 按 customName 智能识别图标，以**第一个提到的方式**为准：
 *  「high-speed train or flight」→ 🚄；「Maglev … to Pudong Airport」→ 🚇；
 *  「打车去机场赶飞机」→ 🚕，不会因为句尾提到飞机就变成 ✈️。 */
export function transportIconOf(name: string, hintIcon?: string): string {
  const text = String(name || '');
  const mode = firstModeOf(text);
  if (mode) return mode.icon;
  if (hintIcon === '✈️' || hintIcon === '🚄') return hintIcon;
  return '🚗';
}

/**
 * 判断一条交通待办是**跨城**还是**市内**。
 *
 * 规则（按优先级）：
 *   1. 有明确方式词 → 由**第一个**方式决定：飞机/高铁=跨城，步行/打车/地铁(含磁悬浮)/公交=市内；
 *      ——「磁悬浮到浦东机场」首位是 maglev，因此是市内；
 *   2. 没有方式词但有 A → B / 从 A 到 B → 跨城（「Xi'an -> Shanghai」这种只要起终点）；
 *   3. 都没线索 → 按图标判断，没图标一律当市内（宁可少给按钮，也不误导点击）。
 */
export function transportScopeOf(name: string, icon?: string): TransportScope {
  const text = String(name || '');
  const mode = firstModeOf(text);
  if (mode) return INTERCITY_MODES.includes(mode.mode) ? 'intercity' : 'local';
  if (CITY_PAIR_RE.test(text)) return 'intercity';
  return icon === '✈️' || icon === '🚄' ? 'intercity' : 'local';
}

/**
 * 从「步行 10 分钟到宽窄巷子」「Taxi to Nanjing Road (15 mins)」里取出目的地，
 * 给市内通勤行拼「看地图」链接用。取不到就返回空串 —— 宁可不给按钮，也不给错地址。
 */
export function transitPlaceOf(name: string): string {
  const text = String(name || '').trim();
  if (!text) return '';
  const tail = text.split(/(?:到|至|前往|去往|抵达|到达|\bto\b)/i).pop() || '';
  // AI 常接一堆条件从句（「… if departing from there (about 8 mins)」），只取第一段地名
  const head = tail.split(/(?:\bif\b|\bwhen\b|\bunless\b|\bin case\b|[;；。]|\s[-–—]\s)/i)[0] || '';
  const place = head
    .replace(/[（(][^)）]*[)）]/g, ' ') // 去掉「（约 20 分钟）」
    .replace(/(?:约|大约|大概|approx\.?)?\s*\d+\s*(?:分钟|分鐘|个小时|小时|mins?|minutes?|hrs?|hours?)/gi, ' ')
    .replace(/[，。；、,.;:：!?！？~—–-]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  if (place.length < 2 || place.length > 40) return '';
  // 只剩交通方式（「步行」「Walk」）说明原文没有目的地
  if (/^(?:步行|走路|徒步|打车|打的|出租车|网约车|滴滴|的士|地铁|公交|巴士|轮渡|骑行|walk|walking|taxi|cab|metro|subway|bus|tram|ferry|bike)/i.test(place)) return '';
  return place;
}

/**
 * 手动交通节点的去重键：基于**归一化后的 customName**，不是 item.key。
 * makeItemKey() 每次都生成 transport_<时间戳>_<随机>，同名节点 key 必然不同；
 * 只有按名字去重，才能做到「同一个航班被重复添加也只出一条待办」。
 * 去掉空白 / 标点 / 符号（含 emoji），保留中文与字母数字；截断保证不会被 normalizeTodos 的 120 字符上限削掉。
 */
function todoId(prefix: string, name: string, key: string): string {
  const norm = String(name)
    .trim()
    .toLowerCase()
    .replace(/[\s\p{P}\p{S}]+/gu, '')
    .slice(0, 60);
  return `${prefix}:${norm || key}`;
}

function manualTodoId(name: string, key: string): string {
  return todoId('transport:manual', name, key);
}

// ── 自定义地点（AI 生成 / 用户手加，无 itemKey）────────────────

/**
 * 纯吃饭 / 住宿 / 购物 / 返程性质的短句不该生成「买门票」待办。
 * 例：「博物馆附近吃拌面」含「吃」「拌面」→ 排除；「新疆维吾尔自治区博物馆」→ 保留。
 */
const CUSTOM_NO_TICKET_RE =
  /(?:吃|餐|饭|买|购|入住|酒店|住宿|退房|采购|打车|乘车|机场|车站|返程|回程|休息|睡觉|早餐|午餐|晚餐|夜宵|咖啡|奶茶|拌面|饭店|餐厅|shopping|hotel|check-?in|meal|dinner|lunch|breakfast|buy|restaurant)/i;

/** 是自定义地点吗？交通节点与库内 POI 都不走这条 */
function customPlaceName(e: TripEntry): string {
  if (typeof e === 'string') return '';
  const item = e as { type?: string; customName?: string };
  if (item?.type !== 'custom') return '';
  // 与交通节点一致：剥掉开头的装饰 emoji，避免待办行出现两个图标
  return String(item?.customName || '')
    .replace(/^[\p{S}\p{P}\p{M}\s]+/u, '')
    .trim();
}

function customTodoId(name: string, key: string): string {
  return todoId('ticket:custom', name, key);
}

/** 是手动交通节点吗？兼容「type 丢了但 key 以 transport_ 开头」的旧数据 */
function manualTransportName(e: TripEntry): string {
  if (typeof e === 'string') return '';
  const item = e as { type?: string; key?: string; customName?: string };
  if (item?.type !== 'transport' && !String(item?.key || '').startsWith('transport_')) return '';
  // 名字里若带了开头的装饰 emoji（如「✈️ 返程航班」），剥掉：图标由 icon 字段单独渲染，
  // 不然一行会出现两个 ✈️；剥离后也更利于同名节点去重。
  // \p{M} 是为了吃掉 emoji 后面的变体选择符 U+FE0F。
  return String(item?.customName || '')
    .replace(/^[\p{S}\p{P}\p{M}\s]+/u, '')
    .trim();
}

/**
 * 从行程生成自动任务。
 * @param labelOf  取当前语言名（route_<id>_city 或 itemKey）
 * @param targetOf 取英文名，用于拼联盟链接
 * @param typeOf   可选：景点类型（attractions / food / culture…），用来只给真·景点生成门票任务
 * @param customTicketLabel 可选：自定义地点的门票待办文案（复用 todo_ticket 的 17 语种模板）
 */
export function buildAutoTodos(
  trip: Trip,
  opts: {
    labelOf: (key: string) => string;
    targetOf: (key: string) => string;
    typeOf?: (key: string) => string | undefined;
    customTicketLabel?: (name: string) => string;
    visaLabel: string;
  }
): AutoTodo[] {
  const { labelOf, targetOf, typeOf, customTicketLabel, visaLabel } = opts;
  const out: AutoTodo[] = [];

  // 行前签证准备：所有行程都给一条，用户可勾选 / 删除（删除状态沿用现有 hidden 机制）
  out.push({ id: 'custom:visa-prep', kind: 'custom', label: visaLabel, target: '' });

  /** 某天的城市：取当天第一个「库内 POI」所属城市 */
  const dayCity = (items: Trip['days'][number]['items']): string => {
    for (const e of items) {
      const c = cityOfKey(entryKey(e));
      if (c) return c;
    }
    return '';
  };

  // ① 住宿：行程涉及的所有城市（去重）
  const cities = new Set<string>();
  for (const d of trip.days) {
    for (const e of d.items) {
      const c = cityOfKey(entryKey(e));
      if (c) cities.add(c);
    }
  }
  for (const c of Array.isArray(trip.cities) ? trip.cities : []) if (c) cities.add(c);

  for (const cityId of cities) {
    const cityKey = `route_${cityId}_city`;
    out.push({
      id: `hotel:${cityId}`,
      kind: 'hotel',
      label: labelOf(cityKey) || cityId,
      target: targetOf(cityKey) || cityId
    });
  }

  // ② 交通 A：相邻两天城市不同时，生成「A → B」
  const seenPair = new Set<string>();
  for (let i = 1; i < trip.days.length; i++) {
    const a = dayCity(trip.days[i - 1].items);
    const b = dayCity(trip.days[i].items);
    if (!a || !b || a === b) continue;
    const pair = `transport:${a}>${b}`;
    if (seenPair.has(pair)) continue;
    seenPair.add(pair);

    const aKey = `route_${a}_city`;
    const bKey = `route_${b}_city`;
    out.push({
      id: pair,
      kind: 'transport',
      label: `${labelOf(aKey) || a} → ${labelOf(bKey) || b}`,
      // 机票落地页是 to-<city>、火车参数是 arrivalStation，都按**到达城市**更准
      target: targetOf(bKey) || b,
      // 相邻两天换城 = 明确的跨城段，可以给机票/火车预订
      scope: 'intercity'
    });
  }

  // ② 交通 B：用户手动添加的交通节点（如「✈️ 返程航班」「高铁去西安」）。
  //    节点有两个落点：新建时先进 pocket，点进某天后才移到 days[].items —— 两处都扫，
  //    否则「刚加完还没排期」的节点依旧不出现在待办里。同一名字只生成一条。
  const firstCity = (Array.isArray(trip.cities) ? trip.cities : []).find((c) => Boolean(c)) || '';
  const firstCityKey = firstCity ? `route_${firstCity}_city` : '';
  // 手动节点的「去预订」统一指向行程首个城市（Trip.com 买机票/火车票最方便）；
  // 取不到英文名时退回当前语言名 / cityId，最后兜底 China。
  const manualTarget = firstCityKey
    ? targetOf(firstCityKey) || labelOf(firstCityKey) || firstCity
    : 'China';

  const seenManual = new Set<string>();
  const collectManual = (e: TripEntry) => {
    const name = manualTransportName(e);
    if (!name) return;
    const id = manualTodoId(name, entryKey(e));
    if (seenManual.has(id)) return;
    seenManual.add(id);
    // 跨城交通节点已经由 ② A 的「相邻两天换城」生成过同名 pair；
    // 这里再按 fromCity/toCity 撞一次就会在待办里出现「纯文本 + 带图标」两条。
    const fromCity = typeof e === 'string' ? '' : String((e as { fromCity?: string }).fromCity || '');
    const toCityRaw = typeof e === 'string' ? '' : String((e as { toCity?: string }).toCity || '');
    if (fromCity && toCityRaw && seenPair.has(`transport:${fromCity}>${toCityRaw}`)) return;

    const hintIcon = typeof e === 'string' ? undefined : (e as { icon?: string }).icon;
    const icon = transportIconOf(name, hintIcon);
    // 节点自带 toCity（解析时 detectCities 提取的到达城市）时按到达城市拼链接，
    // 否则沿用行程首城（「返程航班」这类没有明确终点的节点兜底）。
    const toCity = typeof e === 'string' ? '' : String((e as { toCity?: string }).toCity || '');
    const target = toCity
      ? targetOf(`route_${toCity}_city`) || labelOf(`route_${toCity}_city`) || toCity
      : manualTarget;
    out.push({
      id,
      kind: 'transport',
      label: name,
      target,
      icon,
      // AI 常把「步行 10 分钟」「打车去宽窄巷子」也写成交通节点；
      // 这类市内通勤没有可订的票，必须在渲染层隐藏预订按钮。
      scope: transportScopeOf(name, icon)
    });
  };

  for (const d of trip.days) for (const e of d.items) collectManual(e);
  for (const e of Array.isArray(trip.pocket) ? trip.pocket : []) collectManual(e);

  // ③ 门票：行程里的库内景点（去重，保持出现顺序）
  const seenPoi = new Set<string>();
  for (const d of trip.days) {
    for (const e of d.items) {
      const key = entryKey(e);
      if (!key.startsWith('route_')) continue;
      if (/_(food|cul|shop|tech)_/.test(key)) continue; // 只有 attr 类算「景点门票」
      if (typeOf && typeOf(key) && typeOf(key) !== 'attractions') continue;
      if (seenPoi.has(key)) continue;
      seenPoi.add(key);
      out.push({
        id: `ticket:${key}`,
        kind: 'ticket',
        label: labelOf(key) || key,
        target: targetOf(key) || labelOf(key) || key
      });
    }
  }

  // ④ 自定义地点：像景点的地方（AI 生成的库外 POI）也生成门票待办。
  //    和交通节点一样，days 与 pocket 两处都扫；同名只出一条。
  //    target 就是用户原文 —— 自定义名没有英文名映射，Klook 只能按原文搜。
  const seenCustom = new Set<string>();
  const collectCustom = (e: TripEntry) => {
    const name = customPlaceName(e);
    if (!name || name.length < 4 || CUSTOM_NO_TICKET_RE.test(name)) return;
    const id = customTodoId(name, entryKey(e));
    if (seenCustom.has(id)) return;
    seenCustom.add(id);
    out.push({
      id,
      kind: 'ticket',
      label: customTicketLabel ? customTicketLabel(name) : name,
      target: name,
      icon: '🎫'
    });
  };

  for (const d of trip.days) for (const e of d.items) collectCustom(e);
  for (const e of Array.isArray(trip.pocket) ? trip.pocket : []) collectCustom(e);

  return out;
}

/**
 * 合并：自动任务 + 用户状态（勾选 / 删除标记 / 自定义条目）。
 * 排序规则：未完成在前（按 住宿→交通→门票→自定义），已完成沉底。
 */
export function mergeTodos(auto: AutoTodo[], saved: TripTodo[] | undefined): TodoView[] {
  const map = new Map<string, TripTodo>();
  for (const s of Array.isArray(saved) ? saved : []) if (s?.id) map.set(s.id, s);

  const views: TodoView[] = [];
  for (const a of auto) {
    const s = map.get(a.id);
    if (s?.hidden) continue; // 用户删过的自动任务不再出现
    views.push({ ...a, checked: s?.checked === true });
  }

  for (const s of map.values()) {
    if (s.kind !== 'custom' || s.hidden) continue;
    const text = String(s.text || '').trim();
    if (!text) continue;
    views.push({ id: s.id, kind: 'custom', label: text, target: '', checked: s.checked === true, custom: true });
  }

  return views.sort((x, y) => {
    if (x.checked !== y.checked) return x.checked ? 1 : -1;
    return KIND_ORDER[x.kind] - KIND_ORDER[y.kind];
  });
}
