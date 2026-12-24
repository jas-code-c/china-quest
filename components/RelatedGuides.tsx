'use client';

// components/RelatedGuides.tsx —— 城市行程页底部的内链集群
//
// 目的：110 个城市页不该是孤岛。每个行程页都把权重导向酒店指南 / FAQ /
// 我的行程 / 多城串联，既增加爬虫可走路径，也给准备下单的用户下一步。

import Link from 'next/link';
import { useTranslations } from 'next-intl';

const SPRING_FESTIVAL_GUIDE_CITY_IDS = new Set([
  'haerbin', 'shanghai', 'bj', 'chengdu', 'chongqing', 'hongkong', 'macau', 'xian', 'sanya', 'xiamen', 'kunming',
  'guangzhou', 'chaozhou', 'foshan'
]);

const WINTER_GUIDE_CITY_IDS = new Set([
  'haerbin', 'bj', 'xian', 'yanji', 'nanjing', 'chongqing', 'chengdu', 'sanya', 'xiamen', 'kunming', 'dali',
  'baoshan', 'zhangjiajie', 'shenzhen', 'guangzhou', 'shanghai'
]);

export default function RelatedGuides({ locale, cityId, nearby = [] }: { locale: string; cityId?: string; nearby?: string[] }) {
  const t = useTranslations();

  const items = [
    ...(locale === 'en' && cityId && WINTER_GUIDE_CITY_IDS.has(cityId)
      ? [{
          href: '/en/guide/china-winter-travel',
          label: 'China Winter Travel Guide 2026/27',
          note: 'Snow, hot springs, warm escapes and Spring Festival — plus winter routes.'
        }]
      : []),
    ...(locale === 'en' && cityId && SPRING_FESTIVAL_GUIDE_CITY_IDS.has(cityId)
      ? [{
          href: '/en/guide/china-spring-festival-2027',
          label: 'China Spring Festival 2027',
          note: 'Dates, lantern fairs, temple fairs, itineraries and prefilled routes.'
        }]
      : []),
    { href: `/${locale}/hotel-guide`, label: t('guides_hotels'), note: t('hotel_meta_title') },
    { href: `/${locale}/faq`, label: t('faq_h1'), note: t('faq_summary') },
    { href: `/${locale}/my-trip`, label: t('mytrip_title'), note: t('mytrip_sub') },
    { href: `/${locale}/my-trip?multi=1`, label: t('multi_city_button'), note: t('multi_city_intro') }
  ];

  return (
    <section aria-label={t('guides_title')} className="mb-8">
      <div className="mb-3 flex items-baseline justify-between gap-2">
        <h2 className="font-serif-cn text-[19px] font-semibold text-ink">{t('guides_title')}</h2>
        <span className="text-[10.5px] uppercase tracking-[0.16em] text-[#A89154]">China Quest</span>
      </div>
      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
        {items.map((item, i) => (
          <Link
            key={`${item.href}-${i}`}
            href={item.href}
            className="group rounded-xl border border-[#E4D5B2] bg-[#FBF9F5] px-3.5 py-3 transition hover:border-[#D4A843] hover:bg-[#FBF3DD]"
          >
            <span className="flex items-center justify-between gap-2">
              <span className="text-[13px] font-semibold text-ink group-hover:text-[#8A6A25]">{item.label}</span>
              <span aria-hidden="true" className="text-[12px] text-[#A89154] transition group-hover:translate-x-0.5 rtl:rotate-180">
                →
              </span>
            </span>
            <span className="mt-1 line-clamp-2 block text-[10.5px] leading-relaxed text-gray-500">{item.note}</span>
          </Link>
        ))}
      </div>

      {nearby.length ? (
        <div className="mt-4">
          <p className="mb-2 text-[10px] font-semibold uppercase tracking-[0.16em] text-[#A89154]">
            {t('home_templates_title')}
          </p>
          <div className="flex flex-wrap gap-1.5">
            {nearby.map((id) => (
              <Link
                key={id}
                href={`/${locale}/route/${id}`}
                className="inline-flex items-center gap-1 rounded-full border border-[#E4D5B2] bg-white/70 px-2.5 py-1 text-[11.5px] font-medium text-glaze transition hover:border-glaze/40 hover:bg-glaze/5"
              >
                {t(`route_${id}_city` as any)}
                <span aria-hidden="true" className="text-[10px] text-[#A89154] rtl:rotate-180">→</span>
              </Link>
            ))}
          </div>
        </div>
      ) : null}
    </section>
  );
}
