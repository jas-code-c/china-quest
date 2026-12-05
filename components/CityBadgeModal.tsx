'use client';

// components/CityBadgeModal.tsx —— 城市专属电子勋章（800×800）
//
// 触发点：某座城市条目全部打卡完成（100%）。勋章也是纯前端 Canvas 生成，
// 但**不做自动下载**：用户点「下载」才落盘，避免一进详情页就弹下载框。

import { useCallback, useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { useLocale, useTranslations } from 'next-intl';
import ModalCloseButton from './ModalCloseButton';
import { badgeTierOf, canvasToBlob, downloadCanvas, facebookIntent, renderCityBadge, xIntent, type BadgeTier } from '@/lib/poster';

export default function CityBadgeModal({
  open,
  onClose,
  cityId,
  cityEn,
  cityLocal,
  date,
  checked,
  entries
}: {
  open: boolean;
  onClose: () => void;
  cityId: string;
  /** 英文城市名（勋章主标题，外国人看得懂） */
  cityEn: string;
  /** 当前语言城市名（英文页与 cityEn 相同则不重复显示） */
  cityLocal: string;
  /** 完成日期 YYYY-MM-DD */
  date: string;
  /** 该城已打卡条目数 */
  checked: number;
  /** 该城条目总数，与 checked 一起决定基础/大师等级 */
  entries: number;
}) {
  const t = useTranslations();
  const locale = useLocale();
  const tier: BadgeTier = badgeTierOf(checked, entries);
  const titleKey = tier === 'mastered' ? 'badge_title' : 'badge_title_explored';
  // 0 打卡（从详情页勋章入口预览）不显示「You've explored」——改为引导打卡文案
  const heading =
    checked <= 0 ? t('badge_peek_progress', { city: cityEn }) : t(titleKey as any, { city: cityEn });
  const [busy, setBusy] = useState(false);
  const [canvas, setCanvas] = useState<HTMLCanvasElement | null>(null);
  const [preview, setPreview] = useState('');
  const [hint, setHint] = useState('');
  const [error, setError] = useState('');
  /** portal 需要 document：挂载后才渲染，避免 SSR 报错 */
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  const build = useCallback(async () => {
    setBusy(true);
    setError('');
    try {
      const c = await renderCityBadge({
        cityId,
        cityEn,
        cityLocal,
        date,
        checked,
        entries,
        tier: badgeTierOf(checked, entries)
      });
      const blob = await canvasToBlob(c);
      setCanvas(c);
      setPreview(blob ? URL.createObjectURL(blob) : c.toDataURL('image/png'));
      return c;
    } catch {
      setError(t('poster_fail'));
      return null;
    } finally {
      setBusy(false);
    }
  }, [cityId, cityEn, cityLocal, date, checked, entries, t]);

  useEffect(() => {
    if (!open) return;
    void build();
    return () => {
      setPreview((p) => {
        if (p.startsWith('blob:')) URL.revokeObjectURL(p);
        return '';
      });
      setCanvas(null);
    };
  }, [open, build]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = prev;
    };
  }, [open, onClose]);

  useEffect(() => {
    if (!hint) return;
    const id = setTimeout(() => setHint(''), 4200);
    return () => clearTimeout(id);
  }, [hint]);

  if (!open || !mounted) return null;

  const fileName = `china-quest-badge-${cityId}.png`;
  const pageUrl = typeof window === 'undefined' ? '' : `${window.location.origin}/${locale}/route/${cityId}`;
  const shareText = t('badge_share_text', { city: cityEn });

  async function download() {
    const c = canvas || (await build());
    if (!c) return;
    const ok = await downloadCanvas(c, fileName);
    if (!ok) setError(t('poster_fail'));
  }

  async function saveForSocial() {
    await download();
    setHint(t('poster_ig_hint'));
  }

  return createPortal(
    <div className="fixed inset-0 z-[1600] flex items-center justify-center px-4 py-6">
      <button
        type="button"
        aria-label={t('item_detail_close')}
        onClick={onClose}
        className="absolute inset-0 h-full w-full cursor-default bg-black/65 backdrop-blur-[2px]"
      />

      <div
        role="dialog"
        aria-modal="true"
        aria-label={heading}
        className="relative max-h-[90dvh] w-full max-w-[90vw] sm:max-w-md overflow-y-auto rounded-2xl bg-white shadow-2xl"
      >
        <div className="relative flex items-center justify-center bg-[#F6EFDF] p-5">
          {busy ? (
            <p className="py-16 text-sm text-gray-500">{t('poster_working')}</p>
          ) : preview ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={preview} alt={heading} className="w-full max-w-[340px] rounded-xl shadow-lg" />
          ) : (
            <p className="py-16 text-sm text-gray-500">{error || t('poster_fail')}</p>
          )}

          <ModalCloseButton onClose={onClose} className="absolute end-3 top-3" />
        </div>

        <div className="p-5">
          <h2 className="text-base font-bold text-ink">{heading}</h2>
          <p className="mt-1 text-[12.5px] leading-relaxed text-gray-500">{t((tier === 'mastered' ? 'badge_desc' : 'badge_desc_explored') as any)}</p>

          <div className="mt-4 flex flex-col gap-2">
            <button
              type="button"
              onClick={download}
              disabled={busy}
              className="w-full rounded-xl bg-glaze px-4 py-2.5 text-[13px] font-bold text-[#F3E7C8] transition hover:bg-glaze-dark disabled:opacity-50"
            >
              {t('badge_download')}
            </button>
            <div className="grid grid-cols-2 gap-2">
              <a
                href={xIntent(shareText, pageUrl)}
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-xl border border-gray-200 px-3 py-2 text-center text-[12px] font-semibold text-ink transition hover:border-glaze/40 hover:text-glaze"
              >
                {t('poster_share_x')}
              </a>
              <a
                href={facebookIntent(pageUrl, shareText)}
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-xl border border-gray-200 px-3 py-2 text-center text-[12px] font-semibold text-ink transition hover:border-glaze/40 hover:text-glaze"
              >
                {t('poster_share_fb')}
              </a>
            </div>
            <button
              type="button"
              onClick={saveForSocial}
              disabled={busy}
              className="w-full rounded-xl border border-dashed border-[#D9CFBB] bg-[#FBF8F0] px-3 py-2 text-[11.5px] font-semibold text-[#8A6A25] transition hover:border-[#D4A843] disabled:opacity-50"
            >
              {t('badge_save_ig')}
            </button>
            <p className="text-[10.5px] leading-relaxed text-gray-400">{t('poster_ig_hint')}</p>
            {hint ? <p className="text-[11px] font-medium text-[#2E7D6B]">{hint}</p> : null}
            {error ? <p className="text-[11px] font-medium text-red-500">{error}</p> : null}
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
}
