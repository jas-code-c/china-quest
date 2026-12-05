'use client';

// components/EstimatedBudget.tsx —— 路线详情 / AI 规划共用的费用预估区块
// 无 Emoji、无多余解释：标题 + 三档胶囊 + 一行极小脚注（文案由 17 语词库提供）。

import { useTranslations } from 'next-intl';
import type { BudgetEstimate, BudgetTierKey } from '@/lib/budget';

/** 钱袋 / 费用图标：内联 SVG，走 currentColor，无 Emoji */
function CostIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth={1.7} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M4 7.5h16a1 1 0 0 1 1 1v9.2a1.8 1.8 0 0 1-1.8 1.8H5.8A1.8 1.8 0 0 1 4 17.7V8.5a1 1 0 0 1 1-1Z" />
      <path d="M4 10.5h16" />
      <path d="M15.5 14.8h1.8" />
      <path d="M8.5 7.5V5.2a1.7 1.7 0 0 1 1.7-1.7h3.6a1.7 1.7 0 0 1 1.7 1.7v2.3" />
    </svg>
  );
}

const TIERS: Array<{ key: BudgetTierKey; labelKey: string; active: boolean }> = [
  { key: 'economy', labelKey: 'budget_budget', active: false },
  { key: 'comfort', labelKey: 'budget_comfort', active: true },
  { key: 'luxury', labelKey: 'budget_luxury', active: false }
];

export default function EstimatedBudget({
  estimate,
  className = ''
}: {
  estimate: BudgetEstimate;
  className?: string;
}) {
  const t = useTranslations();
  return (
    <section className={`rounded-2xl border border-[#EADFC6] bg-gradient-to-br from-[#FBF8F0] to-white p-4 shadow-sm sm:p-5 ${className}`}>
      <div className="flex items-center gap-2">
        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-glaze/10 text-glaze">
          <CostIcon className="h-[18px] w-[18px]" />
        </span>
        <h2 className="text-sm font-semibold text-ink">{t('budget_title')}</h2>
      </div>

      <div className="mt-3 flex flex-wrap gap-2">
        {TIERS.map(({ key, labelKey, active }) => (
          <div
            key={key}
            className={`flex items-baseline gap-1.5 rounded-full border px-3 py-2 text-[12px] sm:text-[13px] ${
              active
                ? 'border-glaze bg-glaze text-white shadow-[0_6px_16px_rgba(43,91,132,0.22)]'
                : 'border-glaze/25 bg-white text-ink'
            }`}
            dir="ltr"
          >
            <span className={active ? 'font-medium text-white/85' : 'font-medium text-stone-500'}>{t(labelKey as any)}:</span>
            <span className="font-bold tabular-nums">${estimate[key].total}</span>
          </div>
        ))}
      </div>

      <p className="mt-2.5 text-[10.5px] leading-relaxed text-gray-400">{t('budget_note')}</p>
    </section>
  );
}
