import { NextRequest } from 'next/server';
import routes from '@/data/routes';
import i18n from '@/utils/i18n';
import { matchCityIds } from '@/lib/ai';
import { makeItemKey, type Slot, type TripDay, type TripEntry, type TripItem } from '@/lib/my-trips';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

/**
 * POST /api/itinerary/parse
 * body: { routeId?, locale, markdown, cityIds? }
 *
 * 逐行解析（保留 AI 的输出顺序，解决「时序混乱」）：
 *   - 行内时段词 → slot: morning / noon / afternoon / evening
 *   - Transport: / 交通： 独立列表项 → transport 节点，继承上一个地点的 slot
 *   - 其余地点行 → 命中库内 POI 则生成 poi 型条目，否则生成 custom 节点
 *   - 大段提示 / 废话 → 直接丢弃，绝不变成星星节点
 * 返回 items 为 TripEntry[]。
 */

const DAY_EN = /(?:^|\n)[\s>#*_-]*Day\s*(\d{1,2})\b/gi;
const DAY_ZH = /(?:^|\n)[\s>#*_*\-]*第\s*([0-9一二三四五六七八九十]{1,3})\s*天/g;

const CN_NUM: Record<string, number> = {
  一: 1, 二: 2, 三: 3, 四: 4, 五: 5, 六: 6, 七: 7, 八: 8, 九: 9, 十: 10,
  十一: 11, 十二: 12, 十三: 13, 十四: 14
};

/** 跨城交通短语（保留对旧格式 / 自由文本的兼容） */
const TRANSPORT_PHRASES: Array<{ re: RegExp; icon: string }> = [
  { re: /\b(?:take|board|by)\s+(?:a\s+|an\s+|the\s+)?(?:high[-\s]?speed\s+train|bullet\s+train|train)\b[^\n.!?]{0,64}/gi, icon: '🚄' },
  { re: /\b(?:take|board|by)\s+(?:a\s+|an\s+|the\s+)?(?:flight|plane)\b[^\n.!?]{0,64}/gi, icon: '✈️' },
  { re: /\b(?:take|board|by)\s+(?:a\s+|an\s+|the\s+)?(?:bus|coach)\b[^\n.!?]{0,64}/gi, icon: '🚌' },
  { re: /\b(?:take|grab|hail|by)\s+(?:a\s+|an\s+|the\s+)?(?:taxi|cab|didi)\b[^\n.!?]{0,64}/gi, icon: '🚕' },
  { re: /(?:乘|搭|坐|转)?\s*(?:高铁|动车|火车)[^\n，。；！？]{0,32}/g, icon: '🚄' },
  { re: /(?:乘|搭|坐)?\s*(?:飞机|航班)[^\n，。；！？]{0,32}/g, icon: '✈️' },
  { re: /(?:乘|搭|坐)?\s*(?:大巴|巴士|长途汽车)[^\n，。；！？]{0,32}/g, icon: '🚌' },
  { re: /(?:打车|出租车|网约车|滴滴|的士)[^\n，。；！？]{0,32}/g, icon: '🚕' }
];

/** 明确的交通列表项：Transport: / 交通： / **Transport**: */
const TRANSPORT_LINE = /^(?:\*\*)?\s*(?:Transport|交通)\s*(?:\*\*)?\s*[:：]\s*(.+)$/i;

/**
 * 市内交通列表项：Transit: / 市内交通： / 市内通勤：
 * 同样生成交通节点（时间线要显示），但下游按 transportScopeOf 判定为 local，
 * 不会出现 Trip.com 预订按钮。
 */
const TRANSIT_LINE = /^(?:\*\*)?\s*(?:Transit|Local transport|市内交通|市内通勤)\s*(?:\*\*)?\s*[:：]\s*(.+)$/i;

/** 以交通动作开头的短句也算交通节点 */
const TRANSPORT_ACTION = /^(?:打车|乘地铁|坐地铁|搭乘地铁|地铁|步行前往|步行约|步行|乘坐|乘车|搭|转乘|包车|骑行|乘高铁|坐高铁|乘飞机)/;

/**
 * ⚠️ 「新疆国际大巴扎」里的「大巴」不是交通工具。
 * TRANSPORT_PHRASES 的中文正则前缀 (?:乘|搭|坐)? 是可选的，导致「大巴扎」直接命中「大巴」，
 * 整行被误判成 transport 节点。这里做反向保护：交通词后面跟着地点名词、且没有明确乘车动作
 * 或跨城结构时，整行按普通 POI 处理（走后面的地点行逻辑，库外地点落为 custom）。
 */
const POI_TAIL_WORDS =
  /(?:巴扎|夜市|广场|博物馆|公园|寺|庙|塔|古城|景区|步行街|商业街|市场|集市|纪念馆|美术馆|动物园|植物园|古镇|园区|bazaar|market|square|museum|park|temple|mosque)/i;
/** 有这些明确的乘车/移动动作，仍算真交通节点 */
const TRUE_TRANSPORT_ACTION =
  /(?:乘坐|乘搭|搭乘|搭|乘|坐|转乘|打车|前往|去往|飞往|开往|抵达|到达|换乘|\btake\b|\bboard\b|\bby\s+(?:a|an|the)?\s*(?:bus|train|flight|plane|taxi|metro))/i;
/** 跨城结构 A→B / 从 A 到 B，也是真交通 */
const CITY_PAIR = /(?:→|->)|(?:从|由)[^\n，。；]{1,14}(?:到|去|前往|至)/;

function isPlaceNameNotTransport(body: string): boolean {
  if (!POI_TAIL_WORDS.test(body)) return false;
  if (TRUE_TRANSPORT_ACTION.test(body)) return false;
  if (CITY_PAIR.test(body)) return false;
  return true;
}

/** 大段废话 / 概括性提示：整行丢弃，不能变成 custom 星星节点 */
const POLLUTION = [
  // 行首即提示/总结类词 → 整行丢弃。注意别用「行内任意位置」匹配，
  // 否则「上午：湖南博物院（建议开馆前到达）」里的「建议」会误杀真实地点。
  /^(?:交通提示|温馨提示|注意事项|注意|建议|小贴士|总体|全天|备注|说明|实用提示|小提示|希望|总之|另外|同时|此外|最后|首先|其次|Tips?|Note|Notes|Practical|General)/i,
  /(?:希望能帮到你|祝您旅途愉快|全天用|建议全程|总体来说|如有需要|根据实际情况|灵活调整)/,
  /(?:为了减少折返|折返|安排了|我为您|no data|not covered|hope this helps|let me know|feel free)/i
];

/** 只有标签、没有正文的行（「- 交通」「- 午餐」）→ 不生成任何节点 */
const PURE_LABEL = /^(?:交通|transport|traffic|上午|中午|午餐|午饭|下午|晚上|傍晚|夜晚|早餐|早饭|晚餐|morning|noon|lunch|afternoon|evening|dinner|breakfast|night)$/i;

/** 时段词：noon 必须先判（「中午/午餐」），否则会被「上午/下午」的「午」干扰 */
const SLOT_PATTERNS: Array<[RegExp, Slot]> = [
  // noon 必须先判（「中午/午餐」），否则会被「上午/下午」的「午」干扰
  [/中午|午餐|午饭|正午|午间|晌午|\bnoon\b|\blunch\b|\bmidday\b/i, 'noon'],
  [/上午|早上|清晨|早晨|一早|早间|\bmorning\b|\ba\.?m\.?\b/i, 'morning'],
  [/下午|午后|\bafternoon\b|\bp\.?m\.?\b/i, 'afternoon'],
  [/晚上|傍晚|夜晚|夜间|入夜|\bevening\b|\bnight\b/i, 'evening']
];

/** 粗体里出现这些词时，它不是地点名 */
const NON_PLACE = /^(?:morning|noon|lunch|dinner|breakfast|afternoon|evening|night|transport|traffic|交通|上午|中午|午餐|午饭|晚餐|早饭|早餐|下午|晚上|傍晚|夜晚|清晨|早上|全天|建议|备注|说明|tips?|note)/i;

interface CityMeta { id: string; aliases: string[] }
interface PoiRef { key: string; cityId: string; names: string[]; hintDay: number }

function toDayNum(raw: string): number {
  if (/^\d+$/.test(raw)) return Number(raw);
  return CN_NUM[raw] || 1;
}

/** 去掉标点/空白/大小写差异，提升姓名匹配容忍度 */
function norm(s: string): string {
  return s.toLowerCase().replace(/[\s\u3000]+/g, '').replace(/[（）()【】\[\]「」『』《》·、,，.。:：;；"'“”’!！?？—–\-_/\\|]/g, '');
}

function fold(s: string): string {
  return s.toLowerCase().replace(/[\s\u3000'’`·,，.。!！?？\-_()（）]/g, '');
}

interface Section { day: number | null; text: string }

function stripTips(md: string): string {
  const lines = md.split('\n');
  const idx = lines.findIndex((l) =>
    /^\s*(?:#{1,6}\s*)?(?:\*\*)?\s*(?:实用提示|小提示|温馨提示|注意事项|交通提示|Tips?|Practical\s+notes?)\b/i.test(l.replace(/\*\*/g, ''))
  );
  return idx >= 0 ? lines.slice(0, idx).join('\n') : md;
}

function splitSections(md: string): Section[] {
  const marks: Array<{ day: number; index: number }> = [];
  for (const m of md.matchAll(DAY_EN)) marks.push({ day: Number(m[1]), index: m.index ?? 0 });
  for (const m of md.matchAll(DAY_ZH)) marks.push({ day: toDayNum(m[1]), index: m.index ?? 0 });
  marks.sort((a, b) => a.index - b.index);
  if (!marks.length) return [{ day: null, text: md }];
  return marks.map((mk, i) => ({ day: mk.day, text: md.slice(mk.index, i + 1 < marks.length ? marks[i + 1].index : md.length) }));
}

function slotOfLine(text: string): Slot | undefined {
  for (const [re, slot] of SLOT_PATTERNS) if (re.test(text)) return slot;
  return undefined;
}

/** 任意写法 → 四个 slot 枚举之一；识别不了返回 undefined，绝不把非法值写进行程 */
const SLOT_ALIASES: Record<string, Slot> = {
  morning: 'morning', 上午: 'morning', 早上: 'morning', 清晨: 'morning', 早晨: 'morning', am: 'morning', 'a.m.': 'morning',
  noon: 'noon', 中午: 'noon', 午餐: 'noon', 午饭: 'noon', 正午: 'noon', midday: 'noon', lunch: 'noon',
  afternoon: 'afternoon', 下午: 'afternoon', 午后: 'afternoon', pm: 'afternoon', 'p.m.': 'afternoon',
  evening: 'evening', 晚上: 'evening', 傍晚: 'evening', 夜晚: 'evening', 夜间: 'evening', night: 'evening'
};

function normalizeSlot(raw: unknown): Slot | undefined {
  if (typeof raw !== 'string') return undefined;
  const s = raw.trim().toLowerCase();
  if (SLOT_ALIASES[s]) return SLOT_ALIASES[s];
  // 「上午 9:00」「Morning:」这类带上下文的文本，再走一次词表
  return slotOfLine(raw);
}

/** 按文本里最先出现的交通方式选图标（避免「步行…或打车…」被判成打车） */
function transportIcon(text: string): string {
  const rules: Array<[RegExp, string]> = [
    [/打车|出租车|网约车|的士|taxi|cab|didi/i, '🚕'],
    [/步行|徒步|walk|on foot/i, '🚶'],
    [/地铁|metro|subway/i, '🚇'],
    [/轮渡|渡船|ferry|boat/i, '⛴️'],
    [/骑行|自行车|bike|cycling/i, '🚲'],
    [/高铁|动车|火车|train|rail/i, '🚄'],
    [/飞机|航班|flight|plane/i, '✈️'],
    [/大巴|巴士|公交|bus|coach/i, '🚌']
  ];

  let best = { pos: Number.POSITIVE_INFINITY, icon: '🚄' };
  for (const [re, icon] of rules) {
    const m = text.match(re);
    if (m && typeof m.index === 'number' && m.index < best.pos) best = { pos: m.index, icon };
  }
  return best.icon;
}

/** 在交通短语里按出现顺序找城市；至少两个才算一去一回 */
function detectCities(raw: string, metas: CityMeta[]): { fromCity?: string; toCity?: string } {
  const f = fold(raw);
  const hits: Array<{ id: string; pos: number; len: number }> = [];

  for (const m of metas) {
    let best = -1;
    let bestLen = 0;
    for (const alias of m.aliases) {
      const a = fold(alias);
      if (a.length < 2) continue;
      if (/^[a-z]+$/.test(a) && a.length < 4) continue;
      const pos = f.indexOf(a);
      if (pos >= 0 && (best < 0 || pos < best || (pos === best && a.length > bestLen))) {
        best = pos;
        bestLen = a.length;
      }
    }
    if (best >= 0) hits.push({ id: m.id, pos: best, len: bestLen });
  }

  hits.sort((a, b) => a.pos - b.pos || b.len - a.len);
  if (!hits.length) return {};
  if (hits.length === 1) return { toCity: hits[0].id };
  return { fromCity: hits[0].id, toCity: hits[hits.length - 1].id };
}

/**
 * 拆出「时段前缀 + 正文」。
 *
 * AI 的常见写法：
 *   - 上午：布达拉宫（需提前预约）
 *   - **午餐**：德吉路一带藏餐
 *   - 晚上：八廓街周边闲逛
 *
 * 之前把「午餐」当成地点名的根因是：调用方传进来的是**带 `- ` 的原始行**，
 * 于是首段成了 "- 午餐"（不匹配 NON_PLACE），既没剥掉前缀、也没拿到真正的正文。
 * 这里统一先把项目符号 / 粗体清掉，再按「≤6 字的非地名词 + 冒号」拆前缀。
 */
function splitPrefix(body: string): { prefix?: string; content: string; slot?: Slot } {
  const plain = body.replace(/\*\*/g, '').replace(/^[-*+>\s]+/, '').trim();

  const m = plain.match(/^([^：:]{1,6})\s*[：:]\s*(.*)$/);
  if (m && NON_PLACE.test(m[1].trim())) {
    return {
      prefix: m[1].trim(),
      content: m[2].trim(),
      slot: slotOfLine(m[1]) ?? slotOfLine(plain)
    };
  }

  return { content: plain, slot: slotOfLine(plain) };
}

/** 去掉句末括号注释：「布达拉宫（需提前预约）」→「布达拉宫」 */
function stripTailNotes(text: string): string {
  return text
    .replace(/[（(][^（）()]*[）)]\s*$/g, '')
    .replace(/\s*[-–—]{1,2}\s*$/, '')
    .trim();
}

/**
 * 自建节点的展示名。
 *
 *   · 前缀的时段与条目 slot 一致（列表左侧已经有时段 chip）→ **去掉前缀**，
 *     例：`上午：磁器口古镇` → `磁器口古镇`，避免「上午 上午：磁器口古镇」重复；
 *   · 前缀没有对应时段（如「早餐」）→ 保留前缀，信息不丢；
 *   · 一律去掉句末括号注释，最多 48 字（旧版 24 字会截断长句）。
 */
function customNameOf(prefix: string | undefined, content: string, slot?: Slot): string {
  const body = stripTailNotes(content);
  if (!body) return '';

  const prefixSlot = prefix ? slotOfLine(prefix) : undefined;
  const duplicated = Boolean(prefix && prefixSlot && slot && prefixSlot === slot);

  return (prefix && !duplicated ? `${prefix}：${body}` : body).slice(0, 48);
}

/** 在整行里找库内 POI（最长名称优先），保持逐行顺序；同时回传命中名长度 */
function matchPoi(lineNorm: string, pool: PoiRef[], used: Set<string>): { poi: PoiRef; len: number } | null {
  let best: { poi: PoiRef; len: number } | null = null;
  for (const p of pool) {
    if (used.has(p.key)) continue;
    for (const n of p.names) {
      const full = norm(n);
      const short = norm(n.split(/[（(]/)[0].replace(/^the\s+/i, ''));
      for (const s of [full, short]) {
        if (s.length >= 2 && lineNorm.includes(s) && (!best || s.length > best.len)) {
          best = { poi: p, len: s.length };
        }
      }
    }
  }
  return best;
}

/**
 * 逐行解析一天，返回按 AI 输出顺序排列的条目。
 *
 * 每条列表项都要么变成 poi / transport / custom，要么被明确判为废话丢弃；
 * 绝不再出现「把 - 午餐 当前地点名」这种废节点。
 */
function parseSection(
  sec: Section,
  pool: PoiRef[],
  metas: CityMeta[],
  usedPoi: Set<string>,
  usedCustom: Set<string>,
  seenTransport: Set<string>,
  usedCities: Set<string>,
  customRemaining: { n: number }
): TripEntry[] {
  const out: TripEntry[] = [];
  let currentSlot: Slot | undefined;
  let lastPlaceSlot: Slot | undefined;
  let placeCount = 0;

  for (const rawLine of sec.text.split('\n')) {
    const line = rawLine.trim();
    if (!line || /^#{1,6}\s/.test(line) || /^\|/.test(line)) continue;
    if (!/^([-*+]\s+|\d+[.)]\s+|>\s*)/.test(line)) continue; // 只处理列表项

    // 先彻底去掉项目符号与粗体标记：后续所有判断都用干净文本
    const body = line
      .replace(/^([-*+]\s+|\d+[.)]\s+|>\s*)/, '')
      .replace(/\*\*/g, '')
      .trim();
    if (!body) continue;

    // ① 大段/概括性废话：整行丢弃（含「交通提示：全天用地铁...」）
    if (POLLUTION.some((re) => re.test(body)) || body.length > 140) continue;

    const parsed = splitPrefix(body);

    // ② 交通节点：Transport: / 交通： / Transit: / 市内交通： → 取冒号后的内容作为名称（绝不叫「交通」）
    const tLine = body.match(TRANSPORT_LINE) || body.match(TRANSIT_LINE);
    const afterPrefix = parsed.prefix && /^(?:交通|transport|traffic)$/i.test(parsed.prefix) ? parsed.content : '';
    const shortAction =
      !tLine && !afterPrefix && body.length <= 60 && TRANSPORT_ACTION.test(body);
    const phrase = !tLine && !afterPrefix && !shortAction
      ? TRANSPORT_PHRASES.find(({ re }) => {
          re.lastIndex = 0;
          return re.test(body);
        })
      : undefined;

    // 显式「交通：」前缀优先；靠交通短语/动作命中的行先排除「大巴扎」这类地点名
    const placeNotTransport = isPlaceNameNotTransport(body);
    if (tLine || afterPrefix || (!placeNotTransport && (shortAction || phrase))) {
      let raw = tLine ? tLine[1] : afterPrefix || body;
      // 兜底再剥一次前缀，防止「交通：交通：…」/「市内交通：…」或 **交通**： 之类的变体
      raw = raw
        .replace(/^(?:\*\*)?\s*(?:transport|traffic|transit|local transport|交通|市内交通|市内通勤)\s*(?:\*\*)?\s*[:：]\s*/gi, '')
        .replace(/^[*#\-\s>]+/, '')
        .trim();

      const clean = raw.slice(0, 80);
      // 只剩「交通」/ 空白 → 不是有效交通节点，直接丢掉
      if (!clean || clean.length < 3 || /^(?:交通|transport|traffic)$/i.test(clean)) continue;

      const dedup = norm(clean).slice(0, 40);
      if (seenTransport.has(dedup)) continue;
      seenTransport.add(dedup);

      // ⚠️ 交通节点的 fromCity/toCity 仅用于「节点自身」展示（如「上海 → 西安」），
      // 绝不写进 usedCities —— 否则 "Nanjing Road" 这类路名里的城市子串会污染口袋城市。
      const cities = detectCities(clean, metas);

      out.push({
        key: makeItemKey('transport'),
        type: 'transport',
        customName: clean,
        icon: transportIcon(clean),
        slot: lastPlaceSlot ?? parsed.slot ?? currentSlot,
        ...cities
      } as TripItem);
      continue;
    }

    // ③ 时段：用了前缀就用前缀的时段，否则看整行
    const lineSlot = parsed.slot ?? slotOfLine(body);
    if (lineSlot) currentSlot = lineSlot;

    // ④ 「- 上午：」「- 交通」这类只有标签没有内容 → 不生成节点
    const content = parsed.content.trim();
    if (!content || PURE_LABEL.test(content)) continue;

    // ⑤ 地点行：限制每天地点数，避免长回复灌满
    if (placeCount >= 12 || customRemaining.n <= 0) continue;

    // 匹配库内 POI 时用整行文本（前缀不影响），但候选名用剥离后的正文
    const hit = matchPoi(norm(body), pool, usedPoi);
    // 只有「正文主体就是该地点」才当 POI：命中名占正文 ≥50%。
    // 否则像「八廓街周边闲逛」这种带动作/范围的描述会被「八廓街」吞掉，丢失原意。
    const contentNorm = norm(stripTailNotes(content));
    const poi = hit && hit.len >= 2 && hit.len / Math.max(1, contentNorm.length) >= 0.5 ? hit.poi : null;
    if (poi) {
      usedPoi.add(poi.key);
      usedCities.add(poi.cityId);
      out.push({
        key: poi.key,
        type: 'poi',
        customName: '', // 渲染时按 itemKey 查库，切语种不残留旧名
        slot: lineSlot ?? currentSlot
      } as TripItem);
      placeCount++;
      lastPlaceSlot = lineSlot ?? currentSlot;
      continue;
    }

    // ⑥ 库外地点：保留整句（含「午餐：」这类前缀），绝不丢内容
    const name = customNameOf(parsed.prefix, content, lineSlot ?? currentSlot);
    if (!name || name.length < 2) continue;
    if (/[→<>|]/.test(name)) continue;
    if (POLLUTION.some((re) => re.test(name))) continue;
    if (!/[\u4e00-\u9fa5]/.test(name) && !/[a-z]{3}/i.test(name)) continue;

    const key = norm(name).slice(0, 60);
    if (usedCustom.has(key)) continue;
    usedCustom.add(key);
    customRemaining.n--;

    out.push({
      key: makeItemKey('custom'),
      type: 'custom',
      customName: name,
      icon: '✨',
      slot: lineSlot ?? currentSlot
    } as TripItem);

    placeCount++;
    lastPlaceSlot = lineSlot ?? currentSlot;
  }

  return out;
}

export async function POST(req: NextRequest) {
  let body: any;
  try { body = await req.json(); } catch { return Response.json({ error: 'BAD_REQUEST' }, { status: 400 }); }

  const routeId = typeof body?.routeId === 'string' ? body.routeId : '';
  const locale = typeof body?.locale === 'string' ? body.locale : 'en';
  const markdown = typeof body?.markdown === 'string' ? body.markdown : '';
  const requested = Array.isArray(body?.cityIds) ? body.cityIds.filter((x: any) => typeof x === 'string' && x) : [];

  if (!markdown.trim()) return Response.json({ error: 'BAD_REQUEST' }, { status: 400 });

  const mentioned = matchCityIds(markdown.slice(0, 3000), locale);
  const cityIds = [...new Set<string>([...(routeId ? [routeId] : []), ...requested, ...mentioned])].slice(0, 12);

  let list: any[] = [];
  try {
    list = routes.getAllRoutes(locale as any, []) as any[];
    if (!list.length) list = routes.getAllRoutes('en', []) as any[];
  } catch { return Response.json({ error: 'DATA' }, { status: 500 }); }

  const pool: PoiRef[] = [];
  const metas: CityMeta[] = [];

  for (const cid of cityIds) {
    const r = list.find((x) => x.id === cid);
    if (!r) continue;

    const zh = String(i18n.t('zh', r.cityKey) || '');
    const en = String(i18n.t('en', r.cityKey) || '');
    const py = r.cityId === 'bj' ? 'beijing' : String(r.cityId || r.id);
    metas.push({ id: r.id, aliases: [String(r.city), zh, en, py].filter(Boolean) });

    for (const g of r.groups || []) {
      for (const it of g.items || []) {
        pool.push({
          key: it.key,
          cityId: r.id,
          names: [it.name, it.zhName].filter((v: any) => typeof v === 'string' && v.trim().length >= 2),
          hintDay: Number(it.day) || 1
        });
      }
    }
  }

  const sections = splitSections(stripTips(markdown));
  const usedPoi = new Set<string>();
  const usedCustom = new Set<string>();
  const seenTransport = new Set<string>();
  /** 真正被内容引用到的城市：仅「命中的官方 POI」所在城市。交通/自定义文本绝不提取城市（避免 "Nanjing Road" 误判成南京） */
  const usedCities = new Set<string>();
  const customRemaining = { n: 30 };
  const byDay = new Map<number, TripEntry[]>();

  for (const sec of sections) {
    const day = sec.day ?? 1;
    if (!byDay.has(day)) byDay.set(day, []);
    byDay
      .get(day)!
      .push(...parseSection(sec, pool, metas, usedPoi, usedCustom, seenTransport, usedCities, customRemaining));
  }

  const days: TripDay[] = [...byDay.entries()]
    .sort((a, b) => a[0] - b[0])
    .map(([day, items]) => ({ day, items }))
    .filter((d) => d.items.length > 0);

  /**
   * 每天第一段交通（酒店 → 第一个地点）本身没有时段词，若不补 slot，
   * 排序时会因为「无 slot 权重最高」被挤到当天末尾。
   * 这里让它继承**后面最近的**有时段条目的 slot（通常就是 morning），
   * 既保证它排在 Morning 之前，chip 显示也合理。
   */
  for (const d of days) {
    for (let i = 0; i < d.items.length; i++) {
      const it = d.items[i];
      if (typeof it === 'string' || it.type !== 'transport' || it.slot) continue;

      let slot: Slot | undefined;
      for (let j = i + 1; j < d.items.length && !slot; j++) {
        const n = d.items[j];
        if (typeof n !== 'string' && n.slot) slot = n.slot;
      }
      for (let j = i - 1; j >= 0 && !slot; j--) {
        const p = d.items[j];
        if (typeof p !== 'string' && p.slot) slot = p.slot;
      }
      if (slot) d.items[i] = { ...it, slot };
    }
  }

  /** 防御性收敛：AI 格式抖动（MORNING / 「上午 」/ midday …）都不会写进非法 slot */
  for (const d of days) {
    d.items = d.items.map((it) => {
      if (typeof it === 'string' || !it.slot) return it;
      const slot = normalizeSlot(it.slot);
      if (slot === it.slot) return it;
      return { ...it, slot } as TripItem;
    });
  }

  // 输出城市 = 仅「命中的官方 POI」所在城市（usedCities）。
  // 不再把整段文本扫描出的「mentioned」城市（matchCityIds 命中，含 "Nanjing Road" 里的 Nanjing）
  // 直接塞进口袋城市 —— mentioned 只用于加载对应 POI 池，不参与最终 cities。
  const poolIds = new Set(metas.map((m) => m.id));
  const outCities = [...new Set<string>([...usedCities])].filter((id) => poolIds.has(id));

  // 用户输入 + AI 解析结果属于私有内容，显式 no-store，避免任何 CDN/代理意外缓存
  return Response.json(
    {
      routeId,
      cities: outCities,
      days,
      total: days.reduce((n, d) => n + d.items.length, 0)
    },
    { headers: { 'Cache-Control': 'no-store' } }
  );
}
