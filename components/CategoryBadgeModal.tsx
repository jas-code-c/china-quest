'use client';

// components/CategoryBadgeModal.tsx —— 类别成就勋章弹窗（解锁 / 查看两用）
//
// 两种入口：
//   · 解锁模式 unlocked=true：LevelUpWatcher 在打卡跨 10/30/60 阈值时弹出，
//     带彩带 + "Unlocked: Silver Foodie Badge!" 标题；
//   · 查看模式：Profile「类别荣誉册」点击勋章弹出，看大图 / 下载 / 分享。
//
// 复用 lib/poster.ts 的 renderCategoryBadge + downloadCanvas + xIntent/facebookIntent，
// 与城市勋章弹窗同一套下载分享链路，不新造轮子。

import { useCallback, useEffect, useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import ModalCloseButton from './ModalCloseButton';
import { useLocale, useTranslations } from 'next-intl';
import {
  canvasToBlob,
  downloadCanvas,
  facebookIntent,
  renderCategoryBadge,
  xIntent
} from '@/lib/poster';
import {
  CATEGORY_NAME_KEY,
  CATEGORY_TIER_KEY,
  type CategoryTier
} from '@/data/category-badge-tiers';
import type { CategoryUnlock, DimCounts } from '@/lib/category-badges';
import { DIM_STYLE } from '@/lib/dimension-style';

const CONFETTI = ['#C79B37', '#2E9E86', '#2B5B84', '#B5653B', '#6B5B95'];

export default function CategoryBadgeModal({
  unlocks,
  counts,
  unlocked = false,
  onClose
}: {
  unlocks: CategoryUnlock[];
  counts?: DimCounts;
  /** 解锁模式：彩带 + Unlocked 标题 */
  unlocked?: boolean;
  onClose: () => void;
}) {
  const t = useTranslations();
  const locale = useLocale();
  const [activeIdx, setActiveIdx] = useState(Math.max(0, unlocks.length - 1));
  const [busy, setBusy] = useState(false);
  const [canvas, setCanvas] = useState<HTMLCanvasElement | null>(null);
  const [preview, setPreview] = useState('');
  const [error, setError] = useState('');

  const active = unlocks[Math.min(activeIdx, unlocks.length - 1)] || unlocks[0];
  const dim = active?.dim ?? 'food';
  const tier: CategoryTier = active?.tier ?? 'bronze';

  const tierLabel = t(CATEGORY_TIER_KEY[tier] as any);
  const nameLabel = t(CATEGORY_NAME_KEY[dim] as any);
  const heading = unlocked
    ? t('cat_unlock_title', { tier: tierLabel, name: nameLabel })
    : `${tierLabel} ${nameLabel} · Badge`;
  const sub = unlocked
    ? t('cat_unlock_sub', { n: counts?.[dim] ?? 0, dim: t(dim as any) })
    : `${t(dim as any)} · ${counts?.[dim] ?? 0}`;

  const build = useCallback(async () => {
    setBusy(true);
    setError('');
    try {
      const c = await renderCategoryBadge(dim, tier);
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
  }, [dim, tier, t]);

  useEffect(() => {
    let alive = true;
    setCanvas(null);
    setPreview('');
    void (async () => {
      const c = await build();
      if (!alive || !c) return;
    })();
    return () => {
      alive = false;
      setPreview((p) => {
        if (p.startsWith('blob:')) URL.revokeObjectURL(p);
        return '';
      });
    };
    // 切换勋章时重新渲染
  }, [build]);

  useEffect(() => {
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
  }, [onClose]);

  const pieces = useMemo(
    () =>
      Array.from({ length: 34 }).map((_, i) => ({
        left: (i * 37 + 7) % 100,
        delay: (i % 9) * 0.19,
        dur: 2.6 + (i % 5) * 0.3,
        drift: ((i % 7) - 3) * 26,
        color: CONFETTI[i % CONFETTI.length],
        size: 5 + (i % 3) * 2
      })),
    []
  );

  if (!active) return null;

  const glow = DIM_STYLE[dim].color + '55';
  const pageUrl = typeof window === 'undefined' ? '' : `${window.location.origin}/${locale}/profile`;
  const shareText = t('cat_share_text', { tier: tierLabel, name: nameLabel });

  async function download() {
    const c = canvas || (await build());
    if (!c) return;
    const ok = await downloadCanvas(c, `china-quest-${dim}-${tier}-badge.png`);
    if (!ok) setError(t('poster_fail'));
  }

  return createPortal(
    <div className="fixed inset-0 z-[1500] flex items-center justify-center px-4 py-6">
      <button
        type="button"
        aria-label={t('item_detail_close')}
        onClick={onClose}
        className="absolute inset-0 h-full w-full cursor-default bg-black/65 backdrop-blur-[2px]"
      />

      {unlocked ? (
        <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
          {pieces.map((p, i) => (
            <span
              key={i}
              className="tt-confetti absolute top-0 rounded-[2px]"
              style={
                {
                  left: p.left + '%',
                  width: p.size,
                  height: p.size * 1.8,
                  backgroundColor: p.color,
                  '--delay': p.delay + 's',
                  '--dur': p.dur + 's',
                  '--drift': p.drift + 'px'
                } as React.CSSProperties
              }
            />
          ))}
        </div>
      ) : null}

      <div
        role="dialog"
        aria-modal="true"
        aria-label={heading}
        className="tt-level-pop relative max-h-[90dvh] w-full max-w-[90vw] sm:max-w-md overflow-y-auto rounded-3xl bg-[#FDFBF6] shadow-2xl"
      >
        <div
          className="pointer-events-none absolute inset-x-0 top-0 h-44 opacity-50"
          style={{ background: `radial-gradient(ellipse at 50% -20%, ${glow}, transparent 70%)` }}
          aria-hidden="true"
        />

        <div className="relative flex items-center justify-center bg-[#F6EFDF] px-5 pb-4 pt-6">
          {busy ? (
            <p className="py-16 text-sm text-gray-500">{t('poster_working')}</p>
          ) : preview ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={preview} alt={heading} className="w-full max-w-[320px] rounded-xl shadow-lg" />
          ) : (
            <p className="py-16 text-sm text-gray-500">{error || t('poster_fail')}</p>
          )}
          <ModalCloseButton onClose={onClose} className="absolute end-3 top-3" />
        </div>

        <div className="relative px-5 pb-5 pt-4">
          {unlocked ? (
            <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-[#8A6A22]">
              {t('cat_unlock_eyebrow')}
            </p>
          ) : null}
          <h2 id="category-badge-title" className="mt-1 font-serif-cn text-[21px] font-bold leading-snug text-ink">
            {heading}
          </h2>
          <p className="mt-1 text-[12.5px] leading-relaxed text-gray-500">{sub}</p>

          {/* 一次打卡跨多档 / 多维度：小卡可切换主视觉 */}
          {unlocks.length > 1 ? (
            <div className="mt-3 grid grid-cols-2 gap-2">
              {unlocks.map((u, i) => (
                <button
                  key={`${u.dim}-${u.tier}`}
                  type="button"
                  onClick={() => setActiveIdx(i)}
                  className={
                    'flex items-center gap-2 rounded-xl px-2.5 py-2 text-start text-[11px] font-semibold transition ring-1 ' +
                    (i === activeIdx
                      ? 'bg-white text-ink ring-[#D4A843]'
                      : 'bg-white/60 text-gray-500 ring-black/5 hover:bg-white')
                  }
                >
                  <span
                    className="h-2 w-2 shrink-0 rounded-full"
                    style={{ backgroundColor: DIM_STYLE[u.dim].color }}
                  />
                  <span className="truncate">
                    {t(CATEGORY_TIER_KEY[u.tier] as any)} {t(CATEGORY_NAME_KEY[u.dim] as any)}
                  </span>
                </button>
              ))}
            </div>
          ) : null}

          <div className="mt-4 flex flex-col gap-2">
            <button
              type="button"
              onClick={() => void download()}
              disabled={busy}
              className="w-full rounded-xl bg-glaze px-4 py-2.5 text-[13px] font-bold text-[#F3E7C8] transition hover:bg-glaze-dark disabled:opacity-50"
            >
              {t('cat_download')}
            </button>
            <div className="grid grid-cols-2 gap-2">
              <a
                href={xIntent(shareText, pageUrl)}
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-xl border border-[#D9CFBB] px-3 py-2 text-center text-[12px] font-semibold text-ink transition hover:border-glaze/40 hover:text-glaze"
              >
                {t('poster_share_x')}
              </a>
              <a
                href={facebookIntent(pageUrl, shareText)}
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-xl border border-[#D9CFBB] px-3 py-2 text-center text-[12px] font-semibold text-ink transition hover:border-glaze/40 hover:text-glaze"
              >
                {t('poster_share_fb')}
              </a>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="w-full rounded-xl border border-gray-200 px-4 py-2 text-[12px] font-semibold text-gray-600 transition hover:bg-gray-50"
            >
              {t('level_up_continue')}
            </button>
            {error ? <p className="text-[11px] font-medium text-red-500">{error}</p> : null}
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
}
