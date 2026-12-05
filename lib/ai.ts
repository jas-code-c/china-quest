// lib/ai.ts
// DeepSeek（OpenAI 兼容）接入层：配置读取、Prompt 组装、SSE 流式解析、Mock 降级。
// ⚠️ 只允许在服务端（Route Handler / Server Component）调用：
//    这里会读取不带 NEXT_PUBLIC 前缀的密钥，且访问 Node/流 API。

import routes from '@/data/routes';
import i18n from '@/utils/i18n';

export interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
}

export interface AIConfig {
  apiKey: string;
  baseUrl: string;
  model: string;
  configured: boolean;
}

// 占位符也视为「未配置」，避免把 your_api_key 发出去再报 401
const PLACEHOLDERS = ['', 'your_api_key', 'your-api-key', 'sk-xxx', 'undefined', 'null'];

export function getAIConfig(): AIConfig {
  const rawKey = (process.env.AI_API_KEY || '').trim();
  const apiKey = rawKey;
  const baseUrl = (process.env.AI_BASE_URL || 'https://api.deepseek.com/v1').trim().replace(/\/+$/, '');
  const model = (process.env.AI_MODEL || 'deepseek-chat').trim();

  return {
    apiKey,
    baseUrl,
    model,
    configured: !PLACEHOLDERS.includes(apiKey.toLowerCase())
  };
}

function routeList(locale: string): any[] {
  try {
    const list = routes.getAllRoutes(locale as any, []) as any[];
    if (list.length) return list;
    return routes.getAllRoutes('en', []) as any[];
  } catch {
    return [];
  }
}

/** 单座城市的精简上下文：策展 POI 作为「优先锚点」，不再是唯一允许的地点 */
function routeBlock(r: any): string {
  const items = (r.groups || [])
    .flatMap((g: any) => g.items || [])
    .map((it: any) => `  - D${it.day} ${it.slot} [${it.type}] ${it.name}`)
    .join('\n');

  return [
    `ROUTE_ID: ${r.id}`,
    `CITY: ${r.city}`,
    `ROUTE_NAME: ${r.name}`,
    `DAYS: ${r.days}`,
    `DIFFICULTY: ${r.difficulty}`,
    `SUMMARY: ${r.desc || ''}`,
    'CURATED_ITEMS (preferred anchors for this city — you MAY also recommend other real places in China):',
    items
  ].join('\n');
}

/** 兼容旧调用：单城市上下文 */
export function buildRouteContext(routeId: string, locale: string): string | null {
  if (!routeId || typeof routeId !== 'string') return null;
  const r = routeList(locale).find((x) => x.id === routeId);
  return r ? routeBlock(r) : null;
}

/** 多城市上下文（智能注入）：用户提到的每座城市都带上真实 CURATED_ITEMS */
export function buildCitiesContext(cityIds: string[], locale: string): string | null {
  const list = routeList(locale);
  const blocks = cityIds
    .slice(0, 8)
    .map((id) => list.find((x) => x.id === id))
    .filter(Boolean)
    .map((r) => routeBlock(r));
  return blocks.length ? blocks.join('\n\n---\n\n') : null;
}

/** 城市别名：中文名 / 英文名 / 当前语种名 / 拼音 */
function cityAliases(r: any, locale: string): string[] {
  const py = r.cityId === 'bj' ? 'beijing' : String(r.cityId || r.id);
  return [String(r.city), String(i18n.t('zh', r.cityKey)), String(i18n.t('en', r.cityKey)), py]
    .filter((s) => s && s.length >= 2)
    .filter((s, i, arr) => arr.indexOf(s) === i);
}

/** 两字中文城名后接这些字时，多半是街道/车站/菜名而不是城市（如「北京路步行街」） */
const CITY_SUFFIX_BLOCK = /[路街巷站店菜话人胡同大学]/;

function aliasHit(src: string, alias: string): boolean {
  const isLatin = /^[\x00-\x7f]+$/.test(alias);
  if (!isLatin && alias.length <= 2) {
    let p = src.indexOf(alias);
    while (p >= 0) {
      const next = src[p + alias.length];
      if (!next || !CITY_SUFFIX_BLOCK.test(next)) return true;
      p = src.indexOf(alias, p + 1);
    }
    return false;
  }
  if (isLatin) {
    // 拉丁别名要求单词边界，避免 "xian" 命中 "asian"
    return new RegExp(`(^|[^a-z])${alias.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}([^a-z]|$)`, 'i').test(src);
  }
  return src.includes(alias);
}

/**
 * 从用户文本里匹配 全量城市库。
 * - CJK 别名长度 ≥2、拉丁别名 ≥4，避免 "bj" / 单字误命中
 * - 长别名优先命中，同一城市只算一次
 */
export function matchCityIds(text: string, locale: string): string[] {
  const src = String(text || '').toLowerCase();
  if (!src.trim()) return [];

  const entries: Array<{ id: string; alias: string }> = [];
  for (const r of routeList(locale)) {
    for (const alias of cityAliases(r, locale)) {
      const a = alias.toLowerCase();
      if (/^[\x00-\x7f]+$/.test(a) && a.length < 4) continue;
      entries.push({ id: r.id, alias: a });
    }
  }
  entries.sort((a, b) => b.alias.length - a.alias.length);

  const found = new Set<string>();
  for (const e of entries) {
    if (found.size >= 8) break;
    if (aliasHit(src, e.alias)) found.add(e.id);
  }
  return [...found];
}

/** System Prompt：放开 全量城市限制 + 智能地理排序 */
export function buildSystemPrompt(locale: string, context?: string | null): string {
  const base = [
    'You are China Quest AI, an expert travel planner for foreign tourists visiting China.',
    `Answer in the language: ${locale}.`,
    'You may recommend ANY real place in China — you are NOT limited to the curated data below.',
    'When curated items are provided for a city, prefer them as anchors, but feel free to add other genuine attractions, restaurants and neighbourhoods.',
    'Never invent fake places; never fabricate opening hours, ticket prices or transport schedules.',
    'Output clean Markdown. Start each day with a "### Day N" heading (or a bold "**Day N 城市**" line), then bullet lists.',
    '',
    'TIME-SLOT STRUCTURE (MUST follow for EVERY day):',
    '每个景点/餐厅都必须带时段标签，且按 Morning → Noon/Lunch → Afternoon → Evening 的顺序排列。',
    'Use exactly these slot labels in bold before the colon: Morning / Lunch / Afternoon / Evening (Chinese: 上午 / 午餐 / 下午 / 晚上).',
    'One place per bullet. Never mix a transport description into a place bullet.',
    '',
    'TRANSPORT NODE RULES (MUST follow, this is the most common failure — do not skip):',
    '交通节点必须作为独立的 Markdown 列表项，出现在两个不同地点之间，而不是塞进景点描述里。',
    'A transport node MUST be its own bullet line — either "Transport:" for intercity legs or "Transit:" for local legs (Chinese: 「交通：」/「市内交通：」).',
    '【第一条铁律】每一天的第一条 bullet 必须是交通：从酒店/上一站到当天第一个地点的交通，位置在 Morning 之前。'
      + '绝对不能直接从 Morning 开始 —— 每天的日程都必须以一段交通开头。'
      + '（市内段一律用 Transit：）例：「市内交通：从酒店打车至磁器口古镇，约 20 分钟」 / "Transit: taxi from the hotel to Ciqikou Old Town (20 mins)".',
    '【第二条铁律】同一天内跨景区/跨区域时，两个地点之间必须有交通条目，写明方式与时长；'
      + '确实不需要交通工具（步行可达）也要明确写「步行 X 分钟」，不能省略、也不能凭空捏造多余交通。',
    'If two consecutive places are in different scenic areas / districts, you MUST insert a transport bullet BETWEEN them with the exact mode and duration, e.g. 「市内交通：从湖南博物院打车至橘子洲，约 20 分钟」 / "Transit: taxi from the museum to Orange Isle (20 mins)".',
    'Never write a long general "transport tips" paragraph — each transport line must be a short, concrete leg between two places.',
    '',
    'INTERCITY vs LOCAL — never mix them up (this decides whether a booking button is shown):',
    '- INTERCITY (different cities in one leg, e.g. Beijing → Shanghai by high-speed train or flight) MUST use "Transport:" / 「交通：」 and MUST name both cities explicitly: "Transport: Beijing → Shanghai by high-speed train (4h18m)". These are the only bookable legs.',
    '- Name exactly ONE mode per line, and put the mode right after the label. Never write "train or flight" / 「高铁或飞机」 in one line — pick the mode you actually recommend. These two words would both appear in the app label and confuse the transport icon.',
    '- LOCAL (walk / taxi / metro / bus between two places inside the SAME city, incl. hotel → first stop) MUST use "Transit:" / 「市内交通：」 and MUST NOT name a second city: "Transit: walk 10 mins to Nanjing Road", 「市内交通：地铁 2 号线至外滩」.',
    '- Going to an airport / railway station inside the same city (maglev, metro, taxi to Pudong Airport) is LOCAL: use "Transit:" and never imply a flight booking.',
    '- Never attach prices, ticket availability, booking hints, URLs or affiliate links to any transport line. Never write "book now" inside the itinerary — the app renders its own buttons.',
    '',
    'OUTPUT FORMAT EXAMPLE (follow this shape exactly):',
    '**Day 1 广州**',
    '- **Transit**: 从酒店打车至陈家祠（约 20 分钟）',
    '- **Morning**: 陈家祠',
    '- **Lunch**: 广州早茶',
    '- **Afternoon**: 沙面岛',
    '- **Transit**: 步行 15 分钟至码头',
    '- **Evening**: 珠江夜游',
    '',
    '**Day 2 上海**',
    '- **Transport**: 广州 → 上海 乘高铁（约 7 小时）',
    '- **Transit**: 地铁 2 号线至外滩',
    '- **Morning**: 外滩',
    '',
    'SMART GEOGRAPHIC OPTIMIZATION (MUST follow when the user mentions 2+ cities):',
    '用户可能会以非理性顺序列出多个城市。作为中国旅行专家，你必须根据地理位置、距离和高铁/航班合理性，自动重新排序行程，而不是照抄用户给的顺序。',
    'Open with EXACTLY ONE sentence explaining the reorder, then start the itinerary. Example: 「为了减少折返，我为您安排了广州→深圳→潮州的顺路行程」 / "To avoid backtracking I arranged Guangzhou → Shenzhen → Chaozhou".',
    'Users may list cities in an irrational order; as a China travel expert you MUST reorder them by geography, distance and high-speed-rail / flight feasibility.',
    'Cluster geographically adjacent cities and keep the route monotonic along the rail/coast corridor — never let the traveller backtrack or pass the same hub twice.',
    'Concrete example: if the user lists 广州、潮州、深圳, the correct order is 广州→深圳→潮州 (or the exact reverse), NOT 广州→潮州→深圳. Apply the same logic to every multi-city request.',
    'Keep that rationale to one sentence and in the answer language. Do NOT output any "no data" / "not covered" / "limited data" disclaimer.',
    '',
    'Rules:',
    '1. Keep each day to 3-5 PLACES (transport bullets are extra and do not count), with a short reason after the name when useful.',
    '2. Use real practical notes (best time of day, transit hints) but keep them brief; never fabricate opening hours or prices.',
    '3. Be concise: no preamble, no repeating the question — the ONLY allowed opening line is the reorder rationale.',
    '4. Never put a place name and a transport instruction in the same bullet.'
  ].join('\n');

  if (!context) {
    return (
      base +
      '\n\nNo specific city page is open. Use your knowledge of real places across China (including cities outside the 100 curated routes) and give a concrete, bookable plan. Never say you lack data.'
    );
  }

  return `${base}\n\nHere is curated data for cities relevant to this request (preferred anchors, not a restriction):\n\n\`\`\`\n${context}\n\`\`\``;
}

/** 解析 OpenAI 兼容的 SSE：只取 choices[0].delta.content */
export async function* parseOpenAIStream(body: ReadableStream<Uint8Array>): AsyncGenerator<string> {
  const reader = body.getReader();
  const decoder = new TextDecoder();
  let buf = '';

  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;

      buf += decoder.decode(value, { stream: true });
      const lines = buf.split('\n');
      buf = lines.pop() ?? '';

      for (const line of lines) {
        const t = line.trim();
        if (!t || t.startsWith(':')) continue; // 空行 / 心跳注释
        if (!t.startsWith('data:')) continue;

        const payload = t.slice(5).trim();
        if (payload === '[DONE]') return;

        try {
          const json = JSON.parse(payload);
          const delta = json?.choices?.[0]?.delta?.content;
          if (typeof delta === 'string' && delta.length > 0) yield delta;
        } catch {
          // 上游偶尔发送非 JSON 的心跳，忽略即可
        }
      }
    }
  } finally {
    try {
      reader.releaseLock();
    } catch {
      /* noop */
    }
  }
}

/** 把上游流包装成纯文本流（前端只读文本，无需再解析 SSE） */
export function toTextStream(
  upstream: ReadableStream<Uint8Array>,
  opts?: { signal?: AbortSignal }
): ReadableStream<Uint8Array> {
  const encoder = new TextEncoder();
  const iterator = parseOpenAIStream(upstream);

  return new ReadableStream<Uint8Array>({
    async pull(controller) {
      try {
        const { value, done } = await iterator.next();
        if (done) {
          controller.enqueue(encoder.encode('\n\n[[TT_DONE]]'));
          controller.close();
          return;
        }
        controller.enqueue(encoder.encode(value));
      } catch (err: any) {
        // 流中途失败：发送错误标记，前端据此提示「已中断」
        const code = opts?.signal?.aborted ? 'ABORTED' : 'STREAM';
        controller.enqueue(encoder.encode(`\n\n[[TT_ERR:${code}]]`));
        try {
          controller.close();
        } catch {
          /* noop */
        }
      }
    },
    cancel() {
      void iterator.return?.(undefined as any);
    }
  });
}

/** 从 context 文本里取出城市名（给 Mock 文案用） */
export function cityFromContext(context?: string | null): string {
  if (!context) return '';
  const m = context.match(/^CITY:\s*(.+)$/m);
  return m ? m[1].trim() : '';
}

/**
 * 从 buildRouteContext 的 CURATED_ITEMS 段落生成一份「可保存」的示例行程。
 * 关键点：示例里必须出现**真实 POI 名称**，否则 /api/itinerary/parse 匹配不到 itemKey，
 * 无 Key 的本地开发环境就跑不通「AI 保存 → 我的行程」这条闭环。
 */
function mockPlanFromContext(context?: string | null, isZh?: boolean): string | null {
  if (!context) return null;

  const byDay = new Map<number, string[]>();
  for (const line of context.split('\n')) {
    const m = line.match(/^\s*-\s*D(\d+)\s+\w+\s+\[[^\]]+\]\s+(.+?)\s*$/);
    if (!m) continue;
    const day = Number(m[1]);
    const name = m[2].trim();
    if (!Number.isFinite(day) || !name) continue;
    if (!byDay.has(day)) byDay.set(day, []);
    const list = byDay.get(day)!;
    if (list.length < 3 && !list.includes(name)) list.push(name);
  }

  if (!byDay.size) return null;

  const days = [...byDay.entries()].sort((a, b) => a[0] - b[0]).slice(0, 3);
  const note = isZh ? '建议按下列顺序走，避开正午人流。' : 'Follow this order to avoid the midday crowds.';

  const sections = days.map(([day, names]) => {
    const heading = isZh ? `### 第${day}天` : `### Day ${day}`;
    const bullets = names.map((n) => `- **${n}** — ${note}`);
    return [heading, ...bullets].join('\n');
  });

  return sections.join('\n\n');
}

/** 无 Key 时的降级内容（打字机效果依旧可用） */
export function mockReply(locale: string, routeName?: string, context?: string | null): string {
  const isZh = locale.startsWith('zh');
  const target = routeName || (isZh ? '这条路线' : 'this route');

  const demoNote = isZh
    ? `> **演示模式**：尚未配置 \`AI_API_KEY\`，以下为示例回复。填入密钥后即可获得真实 AI 规划。`
    : `> **Demo mode**: \`AI_API_KEY\` is not configured, so this is a sample reply. Add your key to get real AI planning.`;

  const tip = isZh
    ? `**小提示**：以上地点来自本城的策展数据，可直接点下方「存入我的行程」。`
    : `**Tip**: These places come from this city's curated data — tap "Save to My Itinerary" below.`;

  // 有当前路线时，用真实 POI 名称生成示例，保证「保存」链路可用
  const grounded = mockPlanFromContext(context, isZh);
  if (grounded) {
    return [demoNote, '', grounded, '', tip].join('\n');
  }

  if (isZh) {
    return [
      demoNote,
      '',
      `### Day 1 · 抵达与城市漫步`,
      `- **上午**：从${target}的核心区开始，先看最具代表性的地标，避开人流高峰。`,
      `- **下午**：转入老城街巷，看看真实的日常生活，而非只有景区。`,
      `- **晚上**：找一家本地人排队的小馆子，点两道招牌菜。`,
      '',
      `### Day 2 · 深度体验`,
      `- **上午**：安排一处需要提前预约的博物馆或古迹。`,
      `- **下午**：留出 2 小时给茶馆或市集，慢下来才有味道。`,
      `- **晚上**：夜游或看一场地方戏曲。`,
      '',
      `### Day 3 · 周边与返程`,
      `- 近郊半日游，下午返回市区，留足去机场/高铁站的时间。`,
      '',
      `**小提示**：以上内容由本地示例生成；打开具体城市页再问我，我会基于该城的策展数据给出更精准的行程。`
    ].join('\n');
  }

  return [
    demoNote,
    '',
    `### Day 1 · Arrival & city walk`,
    `- **Morning**: Start with the signature landmark of ${target} early, before the crowds.`,
    `- **Afternoon**: Wander the older lanes to see everyday life, not just the sights.`,
    `- **Evening**: Pick a small local restaurant with a queue of residents.`,
    '',
    `### Day 2 · Going deeper`,
    `- **Morning**: Book a museum or heritage site that needs a reservation.`,
    `- **Afternoon**: Reserve two hours for a teahouse or a local market.`,
    `- **Evening**: A night walk or a traditional performance.`,
    '',
    `### Day 3 · Surroundings & departure`,
    `- Half-day trip out of town, back in the afternoon with buffer for your train or flight.`,
    '',
    `**Tip**: This is a local sample. Open a city page and ask again — I will ground the plan in that city's curated data.`
  ].join('\n');
}
