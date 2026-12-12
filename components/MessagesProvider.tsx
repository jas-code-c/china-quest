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

  useEffect(() => {
    setMessages(initialMessages);
    if (!slim || typeof window === 'undefined') return;
    let alive = true;
    void loadFullMessages(locale).then((full) => {
      if (alive && Object.keys(full).length) setMessages(full);
    });
    return () => {
      alive = false;
    };
  }, [initialMessages, locale, slim]);

  return (
    <NextIntlClientProvider locale={locale} messages={messages}>
      {children}
    </NextIntlClientProvider>
  );
}
