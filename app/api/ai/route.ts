import { NextRequest } from 'next/server';
import {
  buildCitiesContext,
  buildRouteContext,
  buildSystemPrompt,
  cityFromContext,
  getAIConfig,
  matchCityIds,
  mockReply,
  toTextStream,
  type ChatMessage
} from '@/lib/ai';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

/** 上游首包超时（毫秒）。DeepSeek 正常首字 < 3s，30s 足够宽松 */
const UPSTREAM_TIMEOUT = 30_000;
/** 对话历史上限：只带最近 12 轮，控制 token */
const MAX_MESSAGES = 12;
const MAX_CHARS = 2000;

function jsonError(status: number, code: string, message: string) {
  return new Response(JSON.stringify({ error: code, message }), {
    status,
    headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' }
  });
}

function textHeaders() {
  return {
    'Content-Type': 'text/plain; charset=utf-8',
    'Cache-Control': 'no-cache, no-transform',
    // 关掉 Nginx 等反代的缓冲，否则流会被攒成一坨再吐出（打字机效果消失）
    'X-Accel-Buffering': 'no'
  };
}

/** 无 Key 时的降级流：按小块吐出，前端打字机效果照常 */
function mockStream(text: string): ReadableStream<Uint8Array> {
  const encoder = new TextEncoder();
  // 按 2~6 个字符切块，模拟真实 token 节奏
  const chunks: string[] = [];
  for (let i = 0; i < text.length; ) {
    const size = 2 + Math.floor(Math.random() * 5);
    chunks.push(text.slice(i, i + size));
    i += size;
  }

  let idx = 0;
  return new ReadableStream<Uint8Array>({
    async pull(controller) {
      if (idx >= chunks.length) {
        controller.enqueue(encoder.encode('\n\n[[TT_DONE]]'));
        controller.close();
        return;
      }
      await new Promise((r) => setTimeout(r, 18));
      controller.enqueue(encoder.encode(chunks[idx++]));
    }
  });
}

export async function POST(req: NextRequest) {
  let body: any;
  try {
    body = await req.json();
  } catch {
    return jsonError(400, 'BAD_REQUEST', 'Invalid JSON body.');
  }

  const locale = typeof body?.locale === 'string' && body.locale ? body.locale : 'en';
  const routeId = typeof body?.routeId === 'string' ? body.routeId : '';

  // 只接受 user/assistant，过滤奇怪角色；超长内容截断，避免一次烧掉大量 token
  const rawMessages: ChatMessage[] = Array.isArray(body?.messages) ? body.messages : [];
  const messages: ChatMessage[] = rawMessages
    .filter(
      (m) =>
        m &&
        (m.role === 'user' || m.role === 'assistant') &&
        typeof m.content === 'string' &&
        m.content.trim().length > 0
    )
    .slice(-MAX_MESSAGES)
    .map((m) => ({ role: m.role, content: m.content.slice(0, MAX_CHARS) }));

  if (!messages.length) {
    return jsonError(400, 'BAD_REQUEST', 'No user message provided.');
  }

  const config = getAIConfig();

  // ── 智能注入：从用户文本里识别城市，把它们的真实 CURATED_ITEMS 一起塞进 Prompt ──
  const userText = messages
    .filter((m) => m.role === 'user')
    .slice(-3)
    .map((m) => m.content)
    .join(' ')
    .slice(0, 1200);
  const matchedCityIds = matchCityIds(userText, locale);

  const baseContext =
    typeof body?.context === 'string' && body.context.trim()
      ? body.context.trim().slice(0, 4000)
      : buildRouteContext(routeId, locale);
  const extraContext = buildCitiesContext(
    matchedCityIds.filter((id) => id !== routeId),
    locale
  );
  const context = [baseContext, extraContext].filter(Boolean).join('\n\n---\n\n') || null;

  const routeName = cityFromContext(context || '') || undefined;

  // 把识别到的城市回传给前端，保存行程时一并交给 parse 接口
  const cityHeader = matchedCityIds.join(',');

  // ── 未配置密钥：降级为 Mock 流（本地开发 / 演示照常可用）──
  if (!config.configured) {
    return new Response(mockStream(mockReply(locale, routeName, context)), {
      headers: { ...textHeaders(), 'X-AI-Mode': 'mock', 'X-TT-Cities': cityHeader }
    });
  }

  const system = buildSystemPrompt(locale, context);

  // 首包超时：用独立 controller，避免和客户端中断信号混淆
  const timeoutCtrl = new AbortController();
  const timer = setTimeout(() => timeoutCtrl.abort(), UPSTREAM_TIMEOUT);
  const onClientAbort = () => timeoutCtrl.abort();
  req.signal.addEventListener('abort', onClientAbort);

  let upstream: Response;
  try {
    upstream = await fetch(`${config.baseUrl}/chat/completions`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${config.apiKey}`
      },
      body: JSON.stringify({
        model: config.model,
        stream: true,
        temperature: 0.6,
        max_tokens: 1400,
        messages: [{ role: 'system', content: system }, ...messages]
      }),
      signal: timeoutCtrl.signal,
      // Node 18+ 需要显式声明，部分运行时默认会把流缓冲
      cache: 'no-store'
    });
  } catch (err: any) {
    clearTimeout(timer);
    req.signal.removeEventListener('abort', onClientAbort);
    if (err?.name === 'AbortError') {
      return jsonError(504, 'TIMEOUT', 'AI upstream timed out. Please retry.');
    }
    return jsonError(502, 'UPSTREAM', `Cannot reach AI service: ${err?.message || 'network error'}`);
  }

  clearTimeout(timer);
  req.signal.removeEventListener('abort', onClientAbort);

  if (!upstream.ok || !upstream.body) {
    const status = upstream.status;
    let detail = '';
    try {
      detail = (await upstream.text()).slice(0, 300);
    } catch {
      /* noop */
    }

    if (status === 401 || status === 403) {
      return jsonError(401, 'INVALID_KEY', 'AI_API_KEY is invalid or lacks permission.');
    }
    if (status === 402) {
      return jsonError(402, 'NO_BALANCE', 'AI account has insufficient balance.');
    }
    if (status === 429) {
      return jsonError(429, 'RATE_LIMIT', 'Too many requests. Please wait a moment.');
    }
    return jsonError(502, 'UPSTREAM', `AI upstream returned ${status}. ${detail}`.trim());
  }

  return new Response(toTextStream(upstream.body, { signal: req.signal }), {
    headers: { ...textHeaders(), 'X-AI-Mode': 'live', 'X-TT-Cities': cityHeader }
  });
}
