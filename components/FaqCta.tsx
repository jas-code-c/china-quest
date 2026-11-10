'use client';

import Link from 'next/link';
import { useLocale } from 'next-intl';

/**
 * FAQ 底部强引导。
 * 主按钮通过全局事件唤起 AI 悬浮窗（AIChatWidget 监听 `tt-open-ai`），
 * 次链接回到首页浏览路线 —— 两条转化路径，不强制用户先打开弹窗。
 */
export default function FaqCta({
  title,
  desc,
  btn,
  exploreLabel
}: {
  title: string;
  desc: string;
  btn: string;
  exploreLabel: string;
}) {
  const locale = useLocale();

  return (
    <section
      aria-label={title}
      className="relative mt-10 overflow-hidden rounded-2xl border border-glaze/20 bg-gradient-to-b from-white/85 to-glaze/[0.08] px-5 py-7 text-center shadow-[0_10px_30px_rgba(43,91,132,0.10)] sm:px-8 sm:py-9"
    >
      {/* 装饰：极淡的同心环，呼应全站宣纸+釉蓝的调性 */}
      <svg
        viewBox="0 0 240 160"
        aria-hidden="true"
        className="pointer-events-none absolute -end-10 -top-10 h-40 w-56 opacity-[0.18]"
      >
        <circle cx="120" cy="80" r="76" fill="none" stroke="#2B5B84" strokeWidth="1" />
        <circle cx="120" cy="80" r="54" fill="none" stroke="#2B5B84" strokeWidth="1" />
        <circle cx="120" cy="80" r="32" fill="none" stroke="#2B5B84" strokeWidth="1" />
      </svg>

      <div className="relative">
        <h2 className="mx-auto max-w-md text-balance font-serif-cn text-[19px] font-semibold leading-snug text-ink sm:text-[22px]">
          {title}
        </h2>
        <p className="mx-auto mt-2 max-w-md text-[13px] leading-relaxed text-[#4A5A6A] sm:text-sm">{desc}</p>

        <div className="mt-5 flex flex-col items-center justify-center gap-3 sm:flex-row">
          <button
            type="button"
            onClick={() => window.dispatchEvent(new CustomEvent('tt-open-ai'))}
            className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-glaze px-6 py-3 text-sm font-semibold text-white shadow-[0_8px_20px_rgba(43,91,132,0.28)] transition hover:bg-glaze-dark hover:shadow-[0_10px_26px_rgba(43,91,132,0.36)] active:scale-[0.98] sm:w-auto"
          >
            <svg
              viewBox="0 0 24 24"
              className="h-4 w-4 shrink-0"
              fill="none"
              stroke="currentColor"
              strokeWidth={1.8}
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M12 3v4M12 17v4M3 12h4M17 12h4" />
              <path d="M12 7.5 13.6 10.4 16.5 12l-2.9 1.6L12 16.5 10.4 13.6 7.5 12l2.9-1.6z" />
            </svg>
            {btn}
          </button>

          <Link
            href={`/${locale}`}
            className="text-[13px] font-medium text-glaze/80 underline-offset-4 transition hover:text-glaze hover:underline"
          >
            {exploreLabel}{' '}
            <span className="inline-block rtl:rotate-180" aria-hidden="true">
              →
            </span>
          </Link>
        </div>
      </div>
    </section>
  );
}
