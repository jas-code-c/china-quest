'use client';

// components/CategoryHonors.tsx —— Profile「类别荣誉册」（Category Honors）
//
// 与「城市勋章货架」并列但独立：这里按四大维度（景点/美食/文化/城市）各展示
// 当前最高档的类别勋章（青铜 10 / 白银 30 / 黄金 60）。
//   · 未达青铜 → 灰色锁定态 + 还差几条解锁；
//   · 已解锁   → 显示真实材质勋章缩略图（Canvas 现渲），点击弹大图 / 下载。
//
// 缩略图与弹窗大图都来自 lib/poster.ts 的 renderCategoryBadge，同一套素材不会错位。

import { useEffect, useState } from 'react';
import { useTranslations } from 'next-intl';
import { canvasToBlob, renderCategoryBadge } from '@/lib/poster';
import {
  CATEGORY_DIMS,
  CATEGORY_NAME_KEY,
  CATEGORY_TIER_KEY,
  highestTierOf,
  nextTierOf,
  remainingToNext,
  type CategoryTier
} from '@/data/category-badge-tiers';
import type { CategoryUnlock, DimCounts } from '@/lib/category-badges';
import type { Dim } from '@/lib/level';
import { DIM_STYLE } from '@/lib/dimension-style';
import CategoryBadgeModal from './CategoryBadgeModal';

/** 单个勋章缩略图：按需渲染，卸载时回收 objectURL */
function MedalThumb({
  dim,
  tier,
  locked
}: {
  dim: Dim;
  tier: CategoryTier;
  locked: boolean;
}) {
  const [url, setUrl] = useState('');

  useEffect(() => {
    let alive = true;
    let objectUrl = '';
    void (async () => {
      try {
        const c = await renderCategoryBadge(dim, tier);
        const blob = await canvasToBlob(c);
        if (!alive) return;
        if (blob) {
          objectUrl = URL.createObjectURL(blob);
          setUrl(objectUrl);
        } else {
          setUrl(c.toDataURL('image/png'));
        }
      } catch {
        /* 渲染失败保持骨架，不阻塞页面 */
      }
    })();
    return () => {
      alive = false;
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [dim, tier]);

  if (!url) {
    return <span className="block aspect-square w-full animate-pulse rounded-full bg-[#E7DFCE]" />;
  }
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={url}
      alt=""
      aria-hidden="true"
      className={
        'block aspect-square w-full rounded-full object-cover transition duration-300 ' +
        (locked ? 'opacity-45 grayscale' : 'group-hover:scale-[1.04]')
      }
    />
  );
}

export default function CategoryHonors({ counts, className = '' }: { counts: DimCounts; className?: string }) {
  const t = useTranslations();
  const [active, setActive] = useState<CategoryUnlock | null>(null);

  return (
    <section className={`flex flex-col rounded-2xl bg-white p-5 shadow-sm ${className}`}>
      <div className="mb-1 flex flex-wrap items-baseline justify-between gap-2">
        <h2 className="text-sm font-semibold text-ink">{t('cat_honors_title')}</h2>
        <span className="text-[11px] text-gray-400" dir="ltr">
          10 · 30 · 60
        </span>
      </div>
      <p className="mb-4 text-[11.5px] leading-relaxed text-gray-500">{t('cat_honors_sub')}</p>

      <ul className="grid flex-1 grid-cols-2 gap-3 sm:grid-cols-4">
        {CATEGORY_DIMS.map((dim) => {
          const count = counts[dim] ?? 0;
          const tier = highestTierOf(count);
          const locked = !tier;
          const next = nextTierOf(count);
          const pct = next ? Math.min(100, Math.round((count / next.threshold) * 100)) : 100;
          const color = DIM_STYLE[dim].color;

          return (
            <li key={dim} className="lg:h-full">
              <button
                type="button"
                disabled={locked}
                onClick={() => tier && setActive({ dim, tier })}
                className={
                  'group flex h-full w-full flex-col items-center justify-center rounded-2xl border bg-[#FDFCF9] p-3 text-center transition duration-300 ' +
                  (locked
                    ? 'cursor-default border-black/[0.05]'
                    : 'border-[#EADFC6] hover:-translate-y-1 hover:border-[#D4A843] hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4A843]')
                }
                style={{ borderInlineStart: `3px solid ${locked ? '#D9D5CD' : color}` }}
              >
                <span className="relative block w-full max-w-[104px]">
                  <MedalThumb dim={dim} tier={tier ?? 'bronze'} locked={locked} />
                  {locked ? (
                    <span
                      className="absolute bottom-0 end-0 flex h-6 w-6 items-center justify-center rounded-full bg-white text-[11px] shadow ring-1 ring-black/5"
                      aria-hidden="true"
                    >
                      🔒
                    </span>
                  ) : null}
                </span>

                <span className="mt-2 w-full truncate text-[12px] font-semibold text-ink">
                  {t(dim as any)}
                </span>
                <span className="mt-0.5 w-full truncate text-[10.5px]" style={{ color: locked ? '#9A958C' : color }}>
                  {locked
                    ? t('cat_locked')
                    : `${t(CATEGORY_TIER_KEY[tier!] as any)} · ${t(CATEGORY_NAME_KEY[dim] as any)}`}
                </span>

                <span className="mt-2 h-1 w-full overflow-hidden rounded-full bg-gray-100">
                  <span
                    className="block h-full rounded-full transition-all duration-500"
                    style={{ width: `${Math.max(pct, count > 0 ? 3 : 0)}%`, backgroundColor: locked ? '#C9C5BD' : color }}
                  />
                </span>
                <span className="mt-1.5 w-full truncate text-[10px] tabular-nums text-gray-400" dir="ltr">
                  {locked
                    ? t('cat_locked_hint', { n: remainingToNext(count) })
                    : next
                      ? `${count} / ${next.threshold}`
                      : `${count} · MAX`}
                </span>
              </button>
            </li>
          );
        })}
      </ul>

      {active ? (
        <CategoryBadgeModal
          unlocks={[active]}
          counts={counts}
          onClose={() => setActive(null)}
        />
      ) : null}
    </section>
  );
}
