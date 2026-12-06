'use client';

// components/ToastHost.tsx —— 全局轻提示容器（挂在 layout，一次即可）
//
// 交互：底部居中、自动消失、可点关闭；用 opacity/translate 过渡，不抢占焦点。
// 带 action 的提示（如「已添加到您的行程 → 前往查看」）多留一个站内跳转按钮。
// 无障碍：`role="status"` + `aria-live="polite"`，读屏会读一次，但不打断当前操作。

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { TOAST_EVENT, type ToastDetail } from '@/lib/toast';

export default function ToastHost() {
  const [items, setItems] = useState<ToastDetail[]>([]);
  const timers = useRef<Record<number, number>>({});

  useEffect(() => {
    const onToast = (e: Event) => {
      const d = (e as CustomEvent<ToastDetail>).detail;
      if (!d || !d.message) return;
      setItems((prev) => [...prev.slice(-2), d]); // 最多同时 3 条，多的挤掉最早的
      timers.current[d.id] = window.setTimeout(() => {
        setItems((prev) => prev.filter((x) => x.id !== d.id));
        delete timers.current[d.id];
      }, d.duration ?? 4200);
    };
    window.addEventListener(TOAST_EVENT, onToast);
    return () => {
      window.removeEventListener(TOAST_EVENT, onToast);
      Object.values(timers.current).forEach((t) => window.clearTimeout(t));
      timers.current = {};
    };
  }, []);

  const dismiss = (id: number) => {
    setItems((prev) => prev.filter((x) => x.id !== id));
    if (timers.current[id]) {
      window.clearTimeout(timers.current[id]);
      delete timers.current[id];
    }
  };

  if (!items.length) return null;

  return (
    <div
      className="pointer-events-none fixed inset-x-0 bottom-24 z-[1300] flex flex-col items-center gap-2 px-4"
      role="status"
      aria-live="polite"
    >
      {items.map((it) => (
        <div
          key={it.id}
          className="pointer-events-auto flex max-w-md items-start gap-2.5 rounded-xl bg-ink/95 px-4 py-2.5 text-[12.5px] leading-relaxed text-white shadow-lg shadow-black/25"
        >
          <span className="mt-0.5 shrink-0 text-gold" aria-hidden="true">
            ●
          </span>
          <span className="min-w-0">{it.message}</span>
          {it.action?.event ? (
            <button
              type="button"
              onClick={() => {
                dismiss(it.id);
                window.dispatchEvent(new Event(it.action!.event!));
              }}
              className="ms-1 shrink-0 self-center whitespace-nowrap rounded-full bg-white/12 px-2.5 py-1 text-[11.5px] font-semibold text-gold transition hover:bg-white/20"
            >
              {it.action.label}
            </button>
          ) : it.action?.href ? (
            <Link
              href={it.action.href}
              onClick={() => dismiss(it.id)}
              className="ms-1 shrink-0 self-center whitespace-nowrap rounded-full bg-white/12 px-2.5 py-1 text-[11.5px] font-semibold text-gold transition hover:bg-white/20"
            >
              {it.action.label} <span aria-hidden="true">→</span>
            </Link>
          ) : null}
          <button
            type="button"
            onClick={() => dismiss(it.id)}
            className="ms-1 shrink-0 rounded px-1 text-white/60 transition hover:text-white"
            aria-label="Close"
          >
            ✕
          </button>
        </div>
      ))}
    </div>
  );
}
