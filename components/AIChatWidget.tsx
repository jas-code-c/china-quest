'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import ModalCloseButton from './ModalCloseButton';
import EstimatedBudget from './EstimatedBudget';
import { estimateBudgetFromAI } from '@/lib/budget';
import { usePathname, useRouter } from 'next/navigation';
import { useLocale, useTranslations } from 'next-intl';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import Link from 'next/link';
import { createTrip, mergeParsedDays, readTrips, writeTrips, type Trip } from '@/lib/my-trips';
import { tripsCloudEnabled, upsertCloudTrip } from '@/lib/trips-cloud';

type Role = 'user' | 'assistant';
interface Msg {
  role: Role;
  content: string;
  /** 流式结束标记：done=正常完成，error=中断，aborted=用户停止 */
  state?: 'streaming' | 'done' | 'error' | 'aborted';
  errCode?: string;
}

const DONE = '[[TT_DONE]]';
const ERR_RE = /\[\[TT_ERR:([A-Z_]+)\]\]/;

/** 将流末尾的控制标记剥离，得到可渲染的正文 */
function stripMarkers(raw: string): { text: string; code: string | null } {
  let text = raw;
  let code: string | null = null;
  if (text.includes(DONE)) {
    text = text.replace(DONE, '');
  }
  const m = text.match(ERR_RE);
  if (m) {
    code = m[1];
    text = text.replace(m[0], '');
  }
  return { text: text.replace(/\n{3,}$/g, '\n\n'), code };
}

export default function AIChatWidget() {
  const t = useTranslations();
  const locale = useLocale();
  const pathname = usePathname();
  const router = useRouter();

  const [mounted, setMounted] = useState(false);
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<Msg[]>([]);
  const [input, setInput] = useState('');
  const [busy, setBusy] = useState(false);
  const [mode, setMode] = useState<'live' | 'mock' | null>(null);
  /** 正在保存的消息下标 */
  const [savingIdx, setSavingIdx] = useState<number | null>(null);
  /** 已保存的消息下标 → 生成的 tripId */
  const [saved, setSaved] = useState<Record<number, string>>({});
  /** 每条 assistant 消息对应的「智能注入城市」（来自 /api/ai 的 X-TT-Cities） */
  const [msgCityIds, setMsgCityIds] = useState<Record<number, string[]>>({});
  /** 保存结果提示：saved 带 tripId；empty 带上消息下标以便重试 */
  const [toast, setToast] = useState<{ kind: 'saved' | 'empty'; tripId?: string; retryIdx?: number } | null>(null);

  const abortRef = useRef<AbortController | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => setMounted(true), []);

  // 当前所在路线：/xx/route/<id>
  const routeId = useMemo(() => {
    const m = pathname?.match(/\/route\/([^/?#]+)/);
    return m ? decodeURIComponent(m[1]) : '';
  }, [pathname]);

  // 新消息 / 流式增量时贴底
  const scrollToBottom = useCallback(() => {
    const el = scrollRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, []);
  useEffect(() => {
    scrollToBottom();
  }, [messages, scrollToBottom]);

  // 全局唤起：任意页面（如 FAQ 底部 CTA）派发 `tt-open-ai` 即可打开面板
  useEffect(() => {
    const openByEvent = () => {
      setOpen(true);
      // 等面板挂载后再聚焦输入框，避免 iPhone 上键盘不弹出
      window.setTimeout(() => inputRef.current?.focus(), 260);
    };
    window.addEventListener('tt-open-ai', openByEvent as EventListener);
    return () => window.removeEventListener('tt-open-ai', openByEvent as EventListener);
  }, []);

  // Esc 关闭
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !busy) setOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, busy]);

  // 组件卸载时中断请求
  useEffect(() => () => abortRef.current?.abort(), []);

  const stop = useCallback(() => {
    abortRef.current?.abort();
    abortRef.current = null;
    setBusy(false);
  }, []);

  const streamReply = useCallback(
    async (history: Msg[]) => {
      const ctrl = new AbortController();
      abortRef.current = ctrl;
      setBusy(true);

      // 占位：一条空的 assistant 消息，边收边填，形成打字机
      // 下标 = history.length（history 已包含本轮 user 消息）
      const assistantIdx = history.length;
      setMessages((prev) => [...prev, { role: 'assistant', content: '', state: 'streaming' }]);

      const patchLast = (patch: Partial<Msg> | ((m: Msg) => Partial<Msg>)) => {
        setMessages((prev) => {
          const next = [...prev];
          const i = next.length - 1;
          if (i < 0) return prev;
          next[i] = { ...next[i], ...(typeof patch === 'function' ? patch(next[i]) : patch) };
          return next;
        });
      };

      let acc = '';

      try {
        const res = await fetch('/api/ai', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            locale,
            routeId,
            messages: history
              .filter((m) => m.content.trim())
              .map((m) => ({ role: m.role, content: m.content }))
          }),
          signal: ctrl.signal
        });

        const m = res.headers.get('X-AI-Mode');
        if (m === 'live' || m === 'mock') setMode(m as 'live' | 'mock');

        // 服务端从用户文本里识别出的城市，保存时交给 parse 接口
        const citiesHeader = res.headers.get('X-TT-Cities') || '';
        const cityIds = citiesHeader.split(',').map((s) => s.trim()).filter(Boolean);
        setMsgCityIds((prev) => ({ ...prev, [assistantIdx]: cityIds }));

        if (!res.ok) {
          let code = 'HTTP_' + res.status;
          try {
            const j = await res.json();
            if (j?.error) code = j.error;
          } catch {
            /* noop */
          }
          patchLast({ content: '', state: 'error', errCode: code });
          setBusy(false);
          return;
        }

        if (!res.body) {
          patchLast({ content: '', state: 'error', errCode: 'NO_BODY' });
          setBusy(false);
          return;
        }

        const reader = res.body.getReader();
        const decoder = new TextDecoder();
        let errCode: string | null = null;

        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          acc += decoder.decode(value, { stream: true });

          const { text, code } = stripMarkers(acc);
          if (code) errCode = code;
          patchLast({ content: text });
        }

        const { text, code } = stripMarkers(acc);
        if (errCode || code) {
          patchLast({ content: text, state: 'error', errCode: errCode || code || 'STREAM' });
        } else {
          patchLast({ content: text, state: 'done' });
        }
      } catch (err: any) {
        const aborted = err?.name === 'AbortError' || ctrl.signal.aborted;
        const { text, code } = stripMarkers(acc);
        if (aborted) {
          // 用户主动停止：保留已生成内容
          patchLast({ content: text, state: 'aborted' });
        } else {
          patchLast({ content: text, state: 'error', errCode: code || 'NETWORK' });
        }
      } finally {
        if (abortRef.current === ctrl) abortRef.current = null;
        setBusy(false);
      }
    },
    [locale, routeId]
  );

  const send = useCallback(
    (raw?: string) => {
      const text = (raw ?? input).trim();
      if (!text || busy) return;

      const history: Msg[] = [...messages, { role: 'user', content: text }];
      setMessages(history);
      setInput('');
      if (inputRef.current) inputRef.current.style.height = 'auto';
      void streamReply(history);
    },
    [busy, input, messages, streamReply]
  );

  const regenerate = useCallback(() => {
    if (busy) return;
    // 去掉末尾的错误/中断回复，用最后一条用户消息重发
    const trimmed = [...messages];
    while (trimmed.length && trimmed[trimmed.length - 1].role === 'assistant') trimmed.pop();
    const lastUser = [...trimmed].reverse().find((m) => m.role === 'user');
    if (!lastUser) return;
    setMessages(trimmed);
    void streamReply(trimmed);
  }, [busy, messages, streamReply]);

  const clear = useCallback(() => {
    stop();
    setMessages([]);
    setMode(null);
    setSaved({});
    setMsgCityIds({});
    setToast(null);
  }, [stop]);

  // 把 AI 回复解析成条目并存入「我的行程」（包含全自定义节点也视为成功）
  const saveToTrip = useCallback(
    async (idx: number, markdown: string) => {
      if (savingIdx !== null) return;
      setSavingIdx(idx);

      try {
        // 只把「本次提问识别到的城市」+ 当前页城市交给解析器（供 POI 匹配用）。
        // 绝不读旧行程的城市 —— 否则在已含北京的行程上问西藏，北京会被带进来。
        const injected = msgCityIds[idx] || [];
        const primary = injected[0] || routeId || '';
        const cityIds = [...new Set([...injected, ...(routeId ? [routeId] : [])])];

        const res = await fetch('/api/itinerary/parse', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ routeId: primary, locale, markdown, cityIds })
        });
        const data = await res.json().catch(() => null);

        // 解析结果为空 → Toast 提示可重试（不再静默失败）
        if (!res.ok || !data?.total || !Array.isArray(data.days)) {
          setToast({ kind: 'empty', retryIdx: idx });
          return;
        }

        const maxDay = data.days.reduce((m: number, d: any) => Math.max(m, Number(d.day) || 1), 1);
        const trips = readTrips();

        // 解析结果里真正出现的城市（parse 已过滤掉 routeId 这类上下文城市）
        const parsedCities: string[] = Array.isArray(data.cities)
          ? [...new Set<string>(data.cities.filter((c: any) => typeof c === 'string' && c))]
          : [];
        const homeCity = parsedCities[0] || primary || 'bj';

        // 每次保存都新建一份独立行程，绝不合并进旧行程（避免污染）
        let merged: Trip = mergeParsedDays(createTrip(homeCity, maxDay, t('trip_ai_title')), data.days);

        // cities 直接**覆盖**为解析结果，不做任何合并 —— 口袋区只会出现这次 AI 行程涉及的城市
        merged = { ...merged, cities: parsedCities.length ? parsedCities : [homeCity] };

        // 已登录 → 同步到 web_trips，拿到云端 id 后回写
        if (tripsCloudEnabled()) {
          const cloudId = await upsertCloudTrip(merged);
          if (cloudId) merged = { ...merged, cloudId };
        }

        writeTrips([merged, ...trips]);
        setSaved((s) => ({ ...s, [idx]: merged.tripId }));
        setToast({ kind: 'saved', tripId: merged.tripId });

        // 保存成功（含全自定义节点）→ 短暂展示 Toast 后自动进入编辑页
        const target = `/${locale}/my-trip?city=${encodeURIComponent(merged.cities?.[0] || '')}&trip=${encodeURIComponent(merged.tripId)}`;
        window.setTimeout(() => {
          setOpen(false);
          router.push(target);
        }, 900);
      } catch {
        setToast({ kind: 'empty', retryIdx: idx });
      } finally {
        setSavingIdx(null);
      }
    },
    [routeId, locale, savingIdx, msgCityIds, router, t]
  );

  // 提示 7 秒后自动消失
  useEffect(() => {
    if (!toast) return;
    const id = window.setTimeout(() => setToast(null), 7000);
    return () => window.clearTimeout(id);
  }, [toast]);

  const errorText = (code?: string) => {
    switch (code) {
      case 'INVALID_KEY':
        return 'AI key invalid (401). Check AI_API_KEY.';
      case 'NO_BALANCE':
        return 'AI account balance insufficient (402).';
      case 'RATE_LIMIT':
        return 'Rate limited (429). Try again shortly.';
      case 'TIMEOUT':
        return 'AI timed out. Please retry.';
      case 'UPSTREAM':
      case 'NETWORK':
        return 'Cannot reach the AI service. Please retry.';
      default:
        return code ? `Error: ${code}` : 'Unknown error';
    }
  };

  if (!mounted) return null;

  const suggestions = [
    t('ai_sug_1'),
    t('ai_sug_2'),
    t('ai_sug_3')
  ];

  const panel = (
    <div
      role="dialog"
      aria-modal="false"
      aria-label={t('ai_title')}
      className="fixed inset-x-3 bottom-4 z-[1200] flex h-[76vh] max-h-[620px] flex-col overflow-hidden rounded-2xl border border-black/5 bg-white shadow-[0_18px_60px_rgba(23,43,63,0.28)] sm:inset-x-auto sm:bottom-24 sm:end-6 sm:h-[min(70vh,560px)] sm:w-[392px]"
    >
      {/* 头部 */}
      <div className="flex items-start justify-between gap-2 border-b border-gray-100 bg-gradient-to-b from-[#F7F4EC] to-white px-4 py-3">
        <div className="min-w-0">
          <div className="flex items-center gap-1.5">
            <Sparkle className="h-4 w-4 text-glaze" />
            <h2 className="truncate text-sm font-semibold text-ink">{t('ai_title')}</h2>
            {mode ? (
              <span
                className={`shrink-0 rounded-full px-1.5 py-0.5 text-[10px] font-medium ${
                  mode === 'mock' ? 'bg-amber-50 text-amber-700' : 'bg-emerald-50 text-emerald-700'
                }`}
              >
                {mode === 'mock' ? t('ai_demo') : 'Live'}
              </span>
            ) : null}
          </div>
          <p className="mt-0.5 truncate text-[11px] text-gray-400">{t('ai_subtitle')}</p>
        </div>

        <div className="flex shrink-0 items-center gap-1">
          <button
            type="button"
            onClick={clear}
            disabled={!messages.length}
            className="rounded-lg px-2 py-1 text-[11px] text-gray-500 transition hover:bg-gray-100 disabled:opacity-40"
          >
            {t('ai_clear')}
          </button>
          <ModalCloseButton onClose={() => setOpen(false)} className="-me-1 shrink-0" />
        </div>
      </div>

      {/* 消息区 */}
      <div ref={scrollRef} className="flex-1 overflow-y-auto overscroll-contain px-3.5 py-3">
        {messages.length === 0 ? (
          <div className="flex h-full flex-col items-center justify-center px-2 text-center">
            <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-glaze/8">
              <Sparkle className="h-6 w-6 text-glaze" />
            </div>
            <p className="text-[13px] font-medium text-ink">{t('ai_empty')}</p>
            <div className="mt-4 flex w-full flex-col gap-1.5">
              {suggestions.map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => send(s)}
                  className="rounded-xl border border-gray-200 px-3 py-2 text-start text-[12px] text-gray-600 transition hover:border-glaze/40 hover:bg-glaze/5 hover:text-glaze"
                >
                  {s}
                </button>
              ))}
            </div>
          </div>
        ) : (
          <div className="flex flex-col gap-3">
            {messages.map((m, i) => {
              if (m.role === 'user') {
                return (
                  <div key={i} className="flex justify-end">
                    <div className="max-w-[86%] whitespace-pre-wrap break-words rounded-2xl rounded-br-md bg-glaze px-3 py-2 text-[13px] leading-relaxed text-white">
                      {m.content}
                    </div>
                  </div>
                );
              }

              const empty = !m.content.trim();
              return (
                <div key={i} className="flex flex-col">
                  {empty && m.state === 'streaming' ? (
                    <div className="flex items-center gap-1.5 px-1 py-2 text-[12px] text-gray-400">
                      <Dot /> <Dot delay="150ms" /> <Dot delay="300ms" />
                      <span className="ms-1">{t('ai_thinking')}</span>
                    </div>
                  ) : null}

                  {m.state === 'error' && empty ? (
                    <div className="rounded-xl border border-red-100 bg-red-50/70 px-3 py-2.5">
                      <p className="text-[12px] font-medium text-red-700">{t('ai_error_title')}</p>
                      <p className="mt-0.5 break-words text-[11px] text-red-600/90">{errorText(m.errCode)}</p>
                      <button
                        type="button"
                        onClick={regenerate}
                        className="mt-2 rounded-lg bg-white px-2.5 py-1 text-[11px] font-medium text-red-700 ring-1 ring-red-200 transition hover:bg-red-50"
                      >
                        {t('ai_error_retry')}
                      </button>
                    </div>
                  ) : null}

                  {m.content.trim() ? (
                    <div className="tt-md max-w-none text-[13px] leading-relaxed text-ink">
                      <ReactMarkdown remarkPlugins={[remarkGfm]}>{m.content}</ReactMarkdown>
                    </div>
                  ) : null}

                  {/* 费用预估：AI 规划结果同样展示三档；多城时 msgCityIds 决定跨城次数 C */}
                  {m.state === 'done' && m.content.trim() ? (
                    <EstimatedBudget
                      estimate={estimateBudgetFromAI(m.content, msgCityIds[i] || (routeId ? [routeId] : []))}
                      className="mt-2.5 !p-3 sm:!p-3"
                    />
                  ) : null}

                  {m.state === 'aborted' ? (
                    <p className="mt-1 text-[10px] text-gray-400">{t('ai_aborted')}</p>
                  ) : null}
                  {m.state === 'error' && m.content.trim() ? (
                    <p className="mt-1 text-[10px] text-red-500">{t('ai_interrupted')}</p>
                  ) : null}

                  {/* 保存到我的行程：只要流式输出结束就永远显示，与页面/内容/语种无关 */}
                  {m.state !== 'streaming' ? (
                    <div className="mt-2 flex items-center gap-2">
                      {saved[i] ? (
                        <Link
                          href={`/${locale}/my-trip?city=${encodeURIComponent(routeId)}&trip=${encodeURIComponent(saved[i])}`}
                          onClick={() => setOpen(false)}
                          className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-50 px-2.5 py-1.5 text-[11.5px] font-medium text-emerald-700 ring-1 ring-emerald-200 transition hover:bg-emerald-100"
                        >
                          <CheckIcon />
                          {t('mytrip_saved')} · {t('mytrip_goto')}
                        </Link>
                      ) : (
                        <button
                          type="button"
                          onClick={() => saveToTrip(i, m.content)}
                          disabled={savingIdx !== null}
                          className="inline-flex items-center gap-1.5 rounded-lg border border-glaze/30 bg-white px-2.5 py-1.5 text-[11.5px] font-medium text-glaze transition hover:bg-glaze/5 disabled:opacity-50"
                        >
                          <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                            <path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2Z" />
                            <path d="M7 3v6h8M7 21v-7h10v7" />
                          </svg>
                          {savingIdx === i ? t('mytrip_saving') : t('mytrip_save_ai')}
                        </button>
                      )}
                    </div>
                  ) : null}
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* 输入区 */}
      {/* 保存结果提示（Toast in panel）：成功给跳转，失败说明没识别到地点 */}
      {toast ? (
        <div
          role="status"
          className={`mx-3 mb-1 flex items-center gap-2 rounded-xl px-3 py-2 text-[11.5px] ${
            toast.kind === 'saved'
              ? 'border border-emerald-200 bg-emerald-50 text-emerald-800'
              : 'border border-amber-200 bg-amber-50 text-amber-800'
          }`}
        >
          <span className="min-w-0 flex-1">
            {toast.kind === 'saved' ? t('mytrip_saved') : t('mytrip_save_empty')}
          </span>
          {toast.kind === 'saved' ? (
            <Link
              href={`/${locale}/my-trip?trip=${encodeURIComponent(toast.tripId || '')}`}
              onClick={() => setOpen(false)}
              className="shrink-0 font-semibold underline underline-offset-2 hover:no-underline"
            >
              {t('mytrip_goto')}
            </Link>
          ) : (
            <button
              type="button"
              onClick={() => {
                const i = toast.retryIdx;
                if (i === undefined) return;
                const msg = messages[i];
                setToast(null);
                if (msg) void saveToTrip(i, msg.content);
              }}
              className="shrink-0 rounded-md bg-amber-100 px-2 py-0.5 font-semibold text-amber-900 transition hover:bg-amber-200"
            >
              {t('mytrip_save_retry')}
            </button>
          )}
        </div>
      ) : null}

      <div className="border-t border-gray-100 bg-white px-3 py-2.5">
        {/* 首次打开（无对话）时，输入框上方给一行「查看新手指南」 */}
        {!messages.length ? (
          <button
            type="button"
            onClick={() => window.dispatchEvent(new CustomEvent('tt-open-guide'))}
            className="mb-1.5 flex w-full items-center gap-1 px-0.5 text-start text-[11px] text-gray-400 transition hover:text-glaze"
          >
            <span aria-hidden="true">🧭</span>
            <span className="underline decoration-dotted underline-offset-2">{t('guide_ai_hint')}</span>
          </button>
        ) : null}

        <div className="flex items-end gap-2 rounded-xl border border-gray-200 px-2.5 py-1.5 transition focus-within:border-glaze/50 focus-within:ring-2 focus-within:ring-glaze/10">
          <textarea
            ref={inputRef}
            value={input}
            rows={1}
            onChange={(e) => {
              setInput(e.target.value);
              const el = e.currentTarget;
              el.style.height = 'auto';
              el.style.height = Math.min(el.scrollHeight, 96) + 'px';
            }}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                send();
              }
            }}
            placeholder={t('ai_placeholder')}
            className="max-h-24 min-h-[24px] flex-1 resize-none bg-transparent text-[13px] leading-6 text-ink outline-none placeholder:text-gray-400"
          />

          {busy ? (
            <button
              type="button"
              onClick={stop}
              className="mb-0.5 flex h-8 shrink-0 items-center gap-1 rounded-lg bg-ink px-2.5 text-[11px] font-medium text-white transition hover:bg-ink/90"
            >
              <svg viewBox="0 0 24 24" className="h-3 w-3" fill="currentColor">
                <rect x="6" y="6" width="12" height="12" rx="1.5" />
              </svg>
              {t('ai_stop')}
            </button>
          ) : (
            <button
              type="button"
              onClick={() => send()}
              disabled={!input.trim()}
              aria-label={t('ai_send')}
              className="mb-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-glaze text-white transition hover:bg-glaze-dark disabled:cursor-not-allowed disabled:bg-gray-200 disabled:text-gray-400"
            >
              <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
                <path d="M12 19V5M5 12l7-7 7 7" />
              </svg>
            </button>
          )}
        </div>
        <p className="mt-1.5 text-center text-[10px] text-gray-400">{t('ai_disclaimer')}</p>
      </div>
    </div>
  );

  return createPortal(
    <>
      {/* 悬浮按钮 */}
      {!open ? (
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-label={t('ai_fab')}
          className="group fixed bottom-5 end-5 z-[1100] flex items-center gap-2 rounded-full bg-gradient-to-br from-[#33689A] to-glaze px-3.5 py-3 text-white shadow-[0_10px_28px_rgba(43,91,132,0.38)] transition hover:scale-[1.03] hover:shadow-[0_14px_34px_rgba(43,91,132,0.46)] active:scale-95 sm:bottom-6 sm:end-6"
        >
          <Sparkle className="h-5 w-5" />
          <span className="hidden text-[13px] font-medium sm:inline">{t('ai_fab')}</span>
        </button>
      ) : null}

      {open ? panel : null}
    </>,
    document.body
  );
}

function Sparkle({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth={1.7}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M12 3v4M12 17v4M3 12h4M17 12h4" />
      <path d="M12 7.5 13.6 10.4 16.5 12l-2.9 1.6L12 16.5 10.4 13.6 7.5 12l2.9-1.6z" />
    </svg>
  );
}

function Dot({ delay = '0ms' }: { delay?: string }) {
  return (
    <span
      className="inline-block h-1.5 w-1.5 animate-bounce rounded-full bg-glaze/50"
      style={{ animationDelay: delay }}
    />
  );
}

function CheckIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="m20 6-11 11-5-5" />
    </svg>
  );
}
