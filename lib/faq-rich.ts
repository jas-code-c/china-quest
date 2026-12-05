// lib/faq-rich.ts —— FAQ 答案的轻量结构化文案解析
//
// 语言包里 `faq_booking_a` 这类答案用「行标记」写成，便于 17 语翻译、也便于渲染成列表：
//   L|<lead>
//   I|<emoji>|<title>|<body>|<tip?>     （tip 可省略）
//   N|<note>
// 正文/提示里的 `**加粗**` 由 UI 解析成 <strong>；JSON-LD 侧用 faqRichToPlain() 抹平标记，
// 保证 text 字段是连贯纯文本（Google / AI 引擎按纯文本读取）。

export interface FaqRichItem {
  emoji: string;
  title: string;
  body: string;
  tip?: string;
}

export interface FaqRich {
  lead: string;
  items: FaqRichItem[];
  note: string;
}

const isMarkup = (text: string) => /(^|\n)L\|/.test(text) && /(^|\n)I\|/.test(text);

/** 把一段答案解析成结构化列表；普通答案（无标记）返回 null 走原样段落渲染 */
export function parseFaqRich(text: string): FaqRich | null {
  if (!text || !isMarkup(text)) return null;

  const lines = text.split('\n');
  const lead = (lines.find((l) => l.startsWith('L|')) || '').slice(2).trim();
  const note = (lines.find((l) => l.startsWith('N|')) || '').slice(2).trim();
  const items: FaqRichItem[] = [];

  for (const line of lines) {
    if (!line.startsWith('I|')) continue;
    // I|emoji|title|body|tip?  —— 去掉 `I|` 前缀后：无 tip=3 段，有 tip=4 段
    const parts = line.slice(2).split('|');
    if (parts.length < 3) continue;
    items.push({
      emoji: (parts[0] || '').trim(),
      title: (parts[1] || '').trim(),
      body: (parts[2] || '').trim(),
      tip: parts[3] ? parts[3].trim() : undefined
    });
  }

  return items.length ? { lead, items, note } : null;
}

const stripBold = (s: string) => s.replace(/\*\*([^*]+)\*\*/g, '$1');
/** 去掉句尾多余标点，拼接时统一补一个句号，避免出现 `..` / `.).` */
const tidy = (s: string) => stripBold(s).trim().replace(/[.:。]+$/, '');

/** 结构化答案 → 连贯纯文本，用于 JSON-LD 的 acceptedAnswer.text */
export function faqRichToPlain(text: string): string {
  const rich = parseFaqRich(text);
  if (!rich) return text;

  const parts: string[] = [tidy(rich.lead)];
  for (const it of rich.items) {
    const piece = `${it.title}: ${tidy(it.body)}`;
    parts.push(it.tip ? `${piece} (${tidy(it.tip)})` : piece);
  }
  if (rich.note) parts.push(tidy(rich.note));
  return parts.join('. ') + '.';
}

/** 把 `**bold**` 切成可渲染的片段（UI 用），无标记时返回原字符串 */
export function splitBold(text: string): Array<{ text: string; bold: boolean }> {
  const out: Array<{ text: string; bold: boolean }> = [];
  let rest = text;
  while (rest) {
    const m = rest.match(/^(.*?)\*\*([^*]+)\*\*/s);
    if (!m) {
      out.push({ text: rest, bold: false });
      break;
    }
    if (m[1]) out.push({ text: m[1], bold: false });
    out.push({ text: m[2], bold: true });
    rest = rest.slice(m[0].length);
  }
  return out;
}
