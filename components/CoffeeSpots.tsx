'use client';

import { useTranslations } from 'next-intl';
import { Coffee } from 'lucide-react';
import type { CoffeeSpot } from './types';

/**
 * 行程末尾的「特色咖啡馆」区块。独立维度（route.coffeeSpots），不进打卡/徽章/积分分母。
 *
 * GEO/SEO 优化（2026-11）：
 * - 标题下方「答案胶囊」：一句含城市名+店名的总结句，便于 AI 引擎直接摘取（17 语）。
 * - 语义化：列表用 <ul>/<li>，店名用 <strong>，爬虫一眼识别这是推荐清单。
 * - 咖啡杯图标带 aria-label（role="img"），可访问名称含城市名+店名，等价于图片 alt。
 * - 描述保留「自家烘焙 / 手冲」等关键词，匹配 "best pour-over in Shanghai" 类查询。
 */
export default function CoffeeSpots({ spots, city }: { spots: CoffeeSpot[]; city?: string }) {
  const t = useTranslations();
  if (!spots || spots.length === 0) return null;

  const cityName = city || '';
  // 答案胶囊只列前两家，避免句子过长；用逗号分隔各语种都自然可读。
  const shopNames = spots
    .slice(0, 2)
    .map((s) => s.name)
    .join(', ');

  return (
    <section className="mb-8" data-coffee-spots>
      <h2 className="mb-2 flex items-center gap-2 text-lg font-semibold text-ink">
        <Coffee className="h-5 w-5 text-[#7A4E2D]" strokeWidth={1.8} aria-hidden="true" />
        {t('type_coffee')}
      </h2>

      {/* 答案胶囊：AI/搜索引擎可直接摘取的推荐总结句 */}
      <p
        className="mb-3 rounded-lg bg-[#FBF6F0] px-3 py-2 text-xs leading-relaxed text-[#6B4A2E]"
        data-coffee-answer
      >
        {t('coffee_answer', { city: cityName, shops: shopNames })}
      </p>

      <ul className="space-y-2">
        {spots.map((spot) => (
          <li
            key={spot.key}
            data-coffee-key={spot.key}
            className="rounded-xl bg-white p-3 shadow-sm transition hover:bg-[#FBF6F0]"
            style={{ borderLeft: '3px solid #7A4E2D' }}
          >
            <div className="flex items-center gap-3">
              <span
                role="img"
                aria-label={t('coffee_icon_alt', { city: cityName, name: spot.name })}
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full"
                style={{ backgroundColor: '#F3E7D9' }}
              >
                <Coffee className="h-5 w-5 text-[#7A4E2D]" strokeWidth={1.8} aria-hidden="true" />
              </span>
              <div className="min-w-0 flex-1">
                <strong className="block truncate font-semibold text-ink">{spot.name}</strong>
                {spot.desc ? (
                  <p className="truncate text-xs text-gray-500">{spot.desc}</p>
                ) : null}
              </div>
            </div>
            <a
              href={spot.amapUrl}
              target="_blank"
              rel="noopener noreferrer"
              data-amap-link={spot.key}
              className="mt-2.5 flex w-full items-center justify-center gap-1.5 rounded-lg border border-[#7A4E2D]/30 bg-[#FBF6F0] px-3 py-2 text-xs font-semibold text-[#7A4E2D] transition hover:bg-[#7A4E2D] hover:text-white"
            >
              {t('view_on_amap')}
              <span aria-hidden="true">↗</span>
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}
