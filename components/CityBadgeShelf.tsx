'use client';

// components/CityBadgeShelf.tsx —— Profile 的「我的城市勋章」货架
//
// 渐进式奖励的落地点：只要某城打卡 ≥1 条就能在这里打开并下载基础版勋章，
// 100% 全收集则显示大师版（3 星 + MASTERED）。

import { useMemo, useState } from 'react';
import { useTranslations } from 'next-intl';
import BadgeThumb, { type BadgeThumbTier } from './BadgeThumb';
import CityBadgeModal from './CityBadgeModal';
import { stableTextCompare } from '@/lib/sort-utils';

export interface CityBadgeEntry {
  id: string;
  checked: number;
  total: number;
  lastAt: number;
}

export default function CityBadgeShelf({ cities }: { cities: CityBadgeEntry[] }) {
  const t = useTranslations();
  const [active, setActive] = useState<CityBadgeEntry | null>(null);

  const earned = useMemo(
    () => cities.filter((c) => c.checked > 0).sort((a, b) => b.checked - a.checked || stableTextCompare(a.id, b.id)),
    [cities]
  );

  if (!earned.length) return null;

  const tierOf = (c: CityBadgeEntry): BadgeThumbTier =>
    c.total > 0 && c.checked >= c.total ? 'mastered' : 'explored';

  const dateOf = (n: number) =>
    new Date(n || Date.now()).toISOString().slice(0, 10);

  return (
    <section className="mb-5 rounded-2xl bg-white p-5 shadow-sm">
      <div className="mb-1 flex flex-wrap items-baseline justify-between gap-2">
        <h2 className="text-sm font-semibold text-ink">{t('trophy_shelf_title')}</h2>
        <span className="text-[11px] tabular-nums text-gray-500" dir="ltr">
          {earned.length}
        </span>
      </div>
      <p className="mb-3 text-[11.5px] leading-relaxed text-gray-500">{t('trophy_shelf_sub')}</p>

      <ul className="grid grid-cols-3 gap-2 sm:grid-cols-5 lg:grid-cols-6">
        {earned.map((c) => {
          const tier = tierOf(c);
          const cityName = t(`route_${c.id}_city` as any) || c.id;
          return (
            <li key={c.id}>
              <button
                type="button"
                onClick={() => setActive(c)}
                className="flex w-full flex-col items-center gap-1 rounded-xl border border-[#EADFC6] bg-[#FBF8F0] p-2 text-center transition hover:-translate-y-0.5 hover:border-[#D4A843] hover:shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4A843]"
              >
                <BadgeThumb
                  cityId={c.id}
                  tier={tier}
                  className={'h-10 w-10 ' + (tier === 'mastered' ? 'tt-badge-unlocked' : '')}
                />
                <span className="w-full truncate text-[11px] font-semibold text-ink">{cityName}</span>
                <span className="w-full truncate text-[9.5px] text-gray-400" dir="ltr">
                  {c.checked}/{c.total} ·{' '}
                  {tier === 'mastered' ? t('trophy_unlocked') : t('trophy_explored')}
                </span>
              </button>
            </li>
          );
        })}
      </ul>

      {active ? (
        <CityBadgeModal
          open
          onClose={() => setActive(null)}
          cityId={active.id}
          cityEn={t(`route_${active.id}_city` as any) || active.id}
          cityLocal={t(`route_${active.id}_city` as any) || active.id}
          date={dateOf(active.lastAt)}
          checked={active.checked}
          entries={active.total}
        />
      ) : null}
    </section>
  );
}
