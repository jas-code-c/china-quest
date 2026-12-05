'use client';

// components/LevelUpModal.tsx —— Web 端升级强反馈（支持全局 + 多维合并展示）
//
// 一次打卡可能同时跨全局档和多个维度档：只弹一次，全局升档做主视觉，
// 维度升档降级为下方卡片网格；纯维度升档时直接用该维度图标做主视觉。

import { useEffect, useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import { useTranslations } from 'next-intl';
import type { Dim } from '@/lib/level';
import LevelBadge from './LevelBadge';
import ModalCloseButton from './ModalCloseButton';
import DimensionGlyph from './DimIcon';
import { DIM_STYLE } from '@/lib/dimension-style';
import { levelStyle } from '@/lib/level-style';
import { facebookIntent, xIntent } from '@/lib/share';

export interface LevelUpgrade {
  kind: 'global' | 'dim';
  tier: number;
  dim?: Dim;
}

const BASE_COLORS = ['#C79B37', '#2E9E86', '#2B5B84', '#B5653B', '#6B5B95'];

export default function LevelUpModal({
  upgrades,
  onClose
}: {
  upgrades: LevelUpgrade[];
  onClose: () => void;
}) {
  const t = useTranslations();
  const [mounted, setMounted] = useState(false);

  const global = upgrades.find((u) => u.kind === 'global');
  const dims = upgrades.filter((u) => u.kind === 'dim');
  const hero = global || dims[0];
  const globalTitle = global ? t(`level_badge_${global.tier}` as any) : '';
  const heroDimTitle = hero?.kind === 'dim' && hero.dim ? t(`title_${hero.dim}_${hero.tier}` as any) : '';
  const heroTitle = global ? globalTitle : heroDimTitle;
  const heading = upgrades.length > 1 ? t('level_up_unlocked') : global ? t('level_up_congrats') : heroDimTitle;
  const sub = global
    ? t('level_up_overall', { level: `Lv.${global.tier} · ${globalTitle}` })
    : hero?.kind === 'dim' && hero.dim
      ? `${t(hero.dim as any)} · ${t('achievement_tier', { n: hero.tier })}`
      : '';
  const showDimGrid = global ? dims.length > 0 : dims.length > 1;
  const glow =
    global && global.kind === 'global'
      ? levelStyle(global.tier).glow
      : hero?.dim
        ? DIM_STYLE[hero.dim].color + '55'
        : 'rgba(199,155,55,0.35)';

  const confettiColors = useMemo(() => {
    const dimColors = dims.map((u) => (u.dim ? DIM_STYLE[u.dim].color : '')).filter(Boolean);
    return Array.from(new Set([...BASE_COLORS, ...dimColors]));
  }, [dims]);

  const pieces = useMemo(
    () =>
      Array.from({ length: 34 }).map((_, i) => ({
        left: (i * 37 + 7) % 100,
        delay: (i % 9) * 0.19,
        dur: 2.6 + (i % 5) * 0.3,
        drift: ((i % 7) - 3) * 26,
        color: confettiColors[i % confettiColors.length],
        size: 5 + (i % 3) * 2
      })),
    [confettiColors]
  );

  useEffect(() => {
    setMounted(true);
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

  const shareText = t('share_level_title', { level: heroTitle });
  const shareUrl = typeof window === 'undefined' ? '' : window.location.href;
  const openShare = (url: string) => window.open(url, '_blank', 'noopener,noreferrer');

  if (!mounted || !hero) return null;

  return createPortal(
    <div className="fixed inset-0 z-[1500] flex items-center justify-center px-4">
      <button
        type="button"
        aria-label={t('item_detail_close')}
        onClick={onClose}
        className="absolute inset-0 h-full w-full cursor-default bg-black/55 backdrop-blur-[2px]"
      />

      {/* 彩带层 */}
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

      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="level-up-title"
        className="tt-level-pop relative max-h-[90dvh] w-full max-w-[90vw] sm:max-w-md overflow-y-auto rounded-3xl bg-[#FDFBF6] px-6 pb-7 pt-10 text-center shadow-2xl"
      >
        <ModalCloseButton onClose={onClose} className="absolute end-3 top-3 z-10" />
        <div
          className="pointer-events-none absolute inset-x-0 top-0 h-44 opacity-50"
          style={{ background: `radial-gradient(ellipse at 50% -20%, ${glow}, transparent 70%)` }}
          aria-hidden="true"
        />

        <p className="relative text-[11px] font-semibold uppercase tracking-[0.24em] text-[#8A6A22]">
          {heading}
        </p>

        {/* 主视觉：有全局升级就是材质徽章，否则用首位升级维度的专属图标 */}
        <div className="relative mt-3 flex justify-center">
          {global ? (
            <LevelBadge tier={global.tier} size={124} halo />
          ) : hero.dim ? (
            <span className="relative inline-flex" style={{ width: 124, height: 124 }}>
              <span
                className="tt-halo absolute inset-[-14%] rounded-full blur-xl"
                style={{ background: glow }}
                aria-hidden="true"
              />
              <DimensionGlyph dim={hero.dim} value={Math.max(20, hero.tier * 25)} size={124} />
            </span>
          ) : null}
        </div>

        <h2 id="level-up-title" className="relative mt-3 truncate font-serif-cn text-[26px] font-bold text-ink">
          {heroTitle}
        </h2>
        <p className="relative mt-1 text-[12.5px] text-gray-500">{sub}</p>

        {/* 维度升级卡：全局升级时全部展示；纯维度升级时仅在多项时展示（单项已是主视觉） */}
        {showDimGrid ? (
          <div className={`relative mt-5 grid gap-2 text-start ${dims.length > 1 ? 'grid-cols-2' : 'grid-cols-1'}`}>
            {dims.map((u, i) => (
              <div
                key={`${u.dim}-${u.tier}-${i}`}
                className="flex min-w-0 items-center gap-2 rounded-xl bg-white/90 p-2.5 shadow-sm ring-1 ring-black/5"
              >
                {u.dim ? <DimensionGlyph dim={u.dim} value={Math.max(20, u.tier * 25)} size={34} /> : null}
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[10px] text-gray-400">{u.dim ? t(u.dim as any) : ''}</p>
                  <p
                    className="truncate text-[11.5px] font-semibold"
                    style={{ color: u.dim ? DIM_STYLE[u.dim].color : undefined }}
                  >
                    {u.dim ? t(`title_${u.dim}_${u.tier}` as any) : ''}
                  </p>
                </div>
                <span className="shrink-0 rounded-full bg-gray-100 px-1.5 py-0.5 text-[9px] font-semibold text-gray-500">
                  {t('achievement_tier', { n: u.tier })}
                </span>
              </div>
            ))}
          </div>
        ) : null}

        <div className="relative mt-6 flex flex-col gap-2 sm:flex-row">
          <button
            type="button"
            onClick={onClose}
            className="flex-1 rounded-xl bg-glaze px-4 py-3 text-sm font-semibold text-white transition hover:bg-glaze-dark"
          >
            {t('level_up_continue')}
          </button>
          <button
            type="button"
            onClick={() => openShare(xIntent(shareText, shareUrl))}
            className="flex-1 rounded-xl border border-[#D4A843]/60 bg-[#D4A843]/10 px-4 py-3 text-sm font-semibold text-[#8A6A22] transition hover:bg-[#D4A843]/20"
          >
            {t('level_share_x')}
          </button>
          <button
            type="button"
            onClick={() => openShare(facebookIntent(shareUrl, shareText))}
            className="flex-1 rounded-xl border border-[#D4A843]/60 bg-[#D4A843]/10 px-4 py-3 text-sm font-semibold text-[#8A6A22] transition hover:bg-[#D4A843]/20"
          >
            {t('poster_share_fb')}
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
}
