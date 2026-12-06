'use client';

// components/BadgeLockHost.tsx —— 未登录打卡拦截（损失厌恶）
//
// CheckinButton 在「未登录 + 想打卡」时派发 tt-open-badge-lock，
// 这里全局弹一次 Modal：展示灰色未解锁勋章 + 两个选择。
// 不直接打卡成功，让用户明确意识到「这枚勋章会拿不到」。

import { useCallback, useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { useTranslations } from 'next-intl';
import BadgeThumb from './BadgeThumb';
import ModalCloseButton from './ModalCloseButton';

export interface BadgeLockDetail {
  cityId?: string;
  cityName?: string;
  /** 访客模式下的强制登录文案（大师勋章 / 生成海报） */
  message?: string;
}

export default function BadgeLockHost() {
  const t = useTranslations();
  const [mounted, setMounted] = useState(false);
  const [detail, setDetail] = useState<BadgeLockDetail | null>(null);

  useEffect(() => {
    setMounted(true);
    const onOpen = (e: Event) => {
      const d = (e as CustomEvent<BadgeLockDetail>).detail;
      if (d?.cityId || d?.message) setDetail(d);
    };
    window.addEventListener('tt-open-badge-lock', onOpen);
    return () => window.removeEventListener('tt-open-badge-lock', onOpen);
  }, []);

  const close = useCallback(() => setDetail(null), []);

  useEffect(() => {
    if (!detail) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') close();
    };
    document.addEventListener('keydown', onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = prev;
    };
  }, [detail, close]);

  if (!mounted || !detail) return null;

  return createPortal(
    <div className="fixed inset-0 z-[1500] flex items-center justify-center px-4">
      <button
        type="button"
        aria-label={t('item_detail_close')}
        onClick={close}
        className="absolute inset-0 h-full w-full cursor-default bg-black/60 backdrop-blur-[3px]"
      />

      <div
        role="dialog"
        aria-modal="true"
        aria-label={t('trophy_modal_title')}
        className="tt-modal-panel relative overflow-hidden rounded-3xl bg-white p-6 pt-9 text-center shadow-2xl"
      >
        <ModalCloseButton onClose={close} className="absolute end-3 top-3 z-10" />
        {/* 顶部暖光 */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-40"
          style={{ background: 'radial-gradient(circle at 50% 0%, #F6E6BE 0%, rgba(246,230,190,0) 72%)' }}
        />

        {detail.cityId ? (
          <div className="relative mx-auto flex h-28 w-28 items-center justify-center rounded-full border-2 border-dashed border-gray-300 bg-[#F4F2ED] opacity-80">
            <BadgeThumb cityId={detail.cityId} className="h-20 w-20" />
            <span
              aria-hidden="true"
              className="absolute -bottom-1 rounded-full bg-gray-200 px-2 py-0.5 text-[9px] font-bold uppercase tracking-wider text-gray-500"
            >
              🔒 {t('trophy_locked')}
            </span>
          </div>
        ) : (
          <div className="relative mx-auto flex h-28 w-28 items-center justify-center rounded-full bg-[#FBF8F0] text-4xl">
            🏅
          </div>
        )}

        <h2 className="relative mt-6 text-lg font-bold leading-snug text-ink">
          {detail.message ? t('trophy_save_title') : t('trophy_modal_title')}
        </h2>
        <p className="relative mt-2 text-[12.5px] leading-relaxed text-gray-500">
          {detail.message || t('trophy_modal_sub')}
        </p>
        {detail.cityName ? (
          <p className="relative mt-1 text-[11px] font-semibold text-[#A6762A]">{detail.cityName}</p>
        ) : null}

        <div className="relative mt-6 flex flex-col gap-2">
          <button
            type="button"
            onClick={() => {
              close();
              window.dispatchEvent(new Event('tt-open-signin'));
            }}
            className="w-full rounded-xl bg-glaze px-4 py-3 text-sm font-bold text-[#F3E7C8] shadow-[0_6px_18px_rgba(43,91,132,0.28)] transition hover:bg-glaze-dark"
          >
            {t('trophy_signin')}
          </button>
          <button
            type="button"
            onClick={close}
            className="w-full rounded-xl border border-gray-200 px-4 py-2.5 text-[12.5px] font-medium text-gray-500 transition hover:bg-gray-50 hover:text-ink"
          >
            {t('trophy_later')}
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
}
