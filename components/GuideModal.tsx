'use client';

// components/GuideModal.tsx —— 首次访问的新手引导（3 步说明）
//
// 拆成两个导出：
//   · GuideModal  —— 纯展示，受控（open / onClose）
//   · GuideHost   —— 触发逻辑：首次访问 1s 后弹一次，之后靠 Header/Footer 的「?」手动唤起
//
// localStorage 只记一个标记 `travel_trace_guide_shown`，关掉（按钮 / ✖ / 遮罩 / Esc）即写死。
import { useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useLocale, useTranslations } from 'next-intl';

export const GUIDE_KEY = 'travel_trace_guide_shown';
/** 手动重新打开：window.dispatchEvent(new CustomEvent('tt-open-guide')) */
export const GUIDE_EVENT = 'tt-open-guide';

const STEPS = [
  {
    icon: '🌍',
    titleKey: 'guide_step1_title',
    descKey: 'guide_step1_desc',
    tags: ['guide_step1_tag1', 'guide_step1_tag2', 'guide_step1_tag3']
  },
  {
    icon: '✨',
    titleKey: 'guide_step2_title',
    descKey: 'guide_step2_desc',
    tags: ['guide_step2_tag1', 'guide_step2_tag2', 'guide_step2_tag3', 'guide_step2_tag4']
  },
  {
    icon: '📍',
    titleKey: 'guide_step3_title',
    descKey: 'guide_step3_desc',
    tags: ['guide_step3_tag1', 'guide_step3_tag2', 'guide_step3_tag3']
  }
] as const;

export default function GuideModal({
  open,
  onClose,
  totalCities
}: {
  open: boolean;
  onClose: () => void;
  /** 城市总数由 layout 注入（不要在客户端 import data/cities，避免进全站共享 chunk） */
  totalCities: number;
}) {
  const t = useTranslations();
  const locale = useLocale();
  const cardRef = useRef<HTMLDivElement | null>(null);

  // Esc 关闭 + 打开时锁滚动 + 聚焦主按钮
  useEffect(() => {
    if (!open) return;

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKey);

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    // 焦点移入弹窗（聚焦卡片本身，避免主按钮被 focus-visible 描边压一圈）
    const focusTimer = window.setTimeout(() => cardRef.current?.focus({ preventScroll: true }), 60);

    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = prevOverflow;
      window.clearTimeout(focusTimer);
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="tt-guide-fade fixed inset-0 z-[1500] flex items-center justify-center bg-[#0d1b26]/55 px-4 py-6 backdrop-blur-sm"
      role="presentation"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        ref={cardRef}
        tabIndex={-1}
        role="dialog"
        aria-modal="true"
        aria-labelledby="guide-title"
        className="tt-guide-pop relative flex max-h-[90dvh] w-full max-w-[90vw] sm:max-w-md flex-col overflow-hidden rounded-3xl bg-white shadow-[0_24px_70px_rgba(13,27,38,0.35)] outline-none"
      >
        {/* 关闭：贴右上角（RTL 自动镜像） */}
        <button
          type="button"
          onClick={onClose}
          aria-label={t('guide_close')}
          className="absolute end-3 top-3 flex h-8 w-8 items-center justify-center rounded-full text-gray-400 transition hover:bg-gray-100 hover:text-gray-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-glaze/40"
        >
          <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth={2.2} strokeLinecap="round" aria-hidden="true">
            <path d="M18 6 6 18M6 6l12 12" />
          </svg>
        </button>

        <header className="shrink-0 px-5 pb-3 pe-12 pt-6 sm:px-7 sm:pb-4 sm:pe-14 sm:pt-7">
          <h2 id="guide-title" className="font-serif-cn text-xl font-semibold leading-snug text-ink sm:text-[22px]">
            {t('guide_title')}
          </h2>
        </header>

        {/* 步骤区可滚动：小屏 / 长文案（德语 360px）时按钮与 ✖ 依然固定可见 */}
        <ol className="flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto overscroll-contain px-5 sm:px-7">
          {STEPS.map((s, i) => (
            <li key={s.titleKey} className="flex items-start gap-3 rounded-2xl bg-[#FBF9F5] px-3.5 py-3">
              <span
                aria-hidden="true"
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-glaze/10 text-[17px] leading-none"
              >
                {s.icon}
              </span>
              <span className="min-w-0 flex-1">
                <span className="flex items-center gap-1.5">
                  <span className="flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-glaze text-[9px] font-bold text-white">
                    {i + 1}
                  </span>
                  <span className="text-[13px] font-semibold leading-snug text-ink">{t(s.titleKey)}</span>
                </span>
                <span className="mt-1 block break-words text-[12px] leading-relaxed text-gray-500">
                  {t(s.descKey)}
                </span>
                {/* 卖点胶囊：浅釉蓝底，随内容自动换行 */}
                <span className="mt-1.5 flex flex-wrap gap-1">
                  {s.tags.map((tag) => (
                    <span
                      key={tag}
                      className="break-words rounded-full bg-glaze/[0.09] px-2 py-0.5 text-[10px] font-medium leading-relaxed text-glaze"
                    >
                      {t(tag, { cities: totalCities, routes: totalCities })}
                    </span>
                  ))}
                </span>
              </span>
            </li>
          ))}
        </ol>

        <div className="shrink-0 px-5 pb-5 pt-3 sm:px-7 sm:pb-6 sm:pt-4">
          <button
            type="button"
            onClick={onClose}
            className="w-full rounded-xl bg-glaze px-4 py-3 text-sm font-semibold text-white shadow-[0_8px_22px_rgba(43,91,132,0.32)] transition hover:bg-glaze-dark active:scale-[0.99] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-glaze/40 focus-visible:ring-offset-2"
          >
            {t('guide_start')}
          </button>
          <Link
            href={`/${locale}/how-it-works`}
            onClick={onClose}
            className="mt-2 block w-full rounded-xl border border-glaze/30 px-4 py-2.5 text-center text-[12.5px] font-semibold text-glaze transition hover:bg-glaze/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-glaze/40"
          >
            {t('guide_view_full')} →
          </Link>
        </div>
      </div>
    </div>
  );
}

/** 触发逻辑：首次访问自动弹一次；随时可通过事件重新打开 */
export function GuideHost({ totalCities }: { totalCities: number }) {
  const [open, setOpen] = useState(false);

  const close = useCallback(() => {
    setOpen(false);
    try {
      window.localStorage.setItem(GUIDE_KEY, 'true');
    } catch {
      /* 隐私模式：写不进去也不会重复弹（本次会话已关） */
    }
  }, []);

  useEffect(() => {
    let timer = 0;
    try {
      // 已经进完整指南页时不再自动弹 3 步摘要，避免自己盖自己
      const onFullGuide = /\/how-it-works\/?$/.test(window.location.pathname);
      if (!window.localStorage.getItem(GUIDE_KEY) && !onFullGuide) {
        // 等首屏渲染稳定再弹，避免和字体/图片加载抢帧
        timer = window.setTimeout(() => setOpen(true), 1000);
      }
    } catch {
      /* localStorage 不可用：不自动弹，仍可从「?」打开 */
    }

    const onOpen = () => setOpen(true);
    window.addEventListener(GUIDE_EVENT, onOpen);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener(GUIDE_EVENT, onOpen);
    };
  }, []);

  return <GuideModal open={open} onClose={close} totalCities={totalCities} />;
}
