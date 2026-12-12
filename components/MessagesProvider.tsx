'use client';

import { useEffect, useState, type ReactNode } from 'react';
import { NextIntlClientProvider } from 'next-intl';

type Messages = Record<string, string>;

const inflight: Record<string, Promise<Messages>> = {};
function loadFullMessages(locale: string): Promise<Messages> {
  if (!inflight[locale]) {
    inflight[locale] = fetch(`/api/messages?locale=${encodeURIComponent(locale)}`, { cache: 'force-cache' })
      .then((res) => (res.ok ? res.json() : ({} as Messages)))
      .catch(() => ({} as Messages));
  }
  return inflight[locale];
}

/**
 * 首页首屏用精简词库（HTML <50KB），hydration 后异步补齐全量词库。
 * 这样从首页客户端跳转到详情页时，provider 已有 route_* 等全部 key，不会 MISSING_MESSAGE。
 */
export default function MessagesProvider({
  locale,
  initialMessages,
  slim,
  children
}: {
  locale: string;
  initialMessages: Messages;
  slim: boolean;
  children: ReactNode;
}) {
  const [messages, setMessages] = useState<Messages>(initialMessages);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    // hydration 完成前绝不替换 messages，也不渲染任何占位符，避免 SSR/CSR 文本不一致
    setMessages(initialMessages);
    if (!mounted || !slim || typeof window === 'undefined') return;
    let alive = true;
    void loadFullMessages(locale).then((full) => {
      if (alive && Object.keys(full).length) setMessages(full);
    });
    return () => {
      alive = false;
    };
  }, [initialMessages, locale, mounted, slim]);

  return (
    <NextIntlClientProvider
      locale={locale}
      messages={messages}
      timeZone="Asia/Shanghai"
      now={new Date()}
      onError={(err) => {
        // 时区/时钟缺失已在服务端与 provider 双重配置；仅静默这一类兜底噪音
        if ((err as { code?: string }).code !== 'ENVIRONMENT_FALLBACK') console.error(err);
      }}
    >
      {children}
    </NextIntlClientProvider>
  );
}
