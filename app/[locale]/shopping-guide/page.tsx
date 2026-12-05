import type { Metadata } from 'next';
import Link from 'next/link';
import { getMessages } from 'next-intl/server';
import i18n from '@/utils/i18n';
import { locales } from '@/lib/locales';
import { OG_IMAGE, OG_LOCALE, SITE_NAME, SITE_URL } from '@/lib/site';
import { fillStats } from '@/lib/site-stats';
import { getTripToursUrl } from '@/lib/affiliates';

/**
 * 购物指南落地页（SEO/GEO 长尾）。
 * - H1 / Answer Capsule / 4 模块卡片服务端直出，供 Google 与 AI 引擎抓取。
 * - JSON-LD 用 @graph 注入 Article（整页指南）+ FAQPage（3 组问-答）。
 * - 长尾词自然融入正文：best places to buy clothes in China / cheap outdoor gear China /
 *   shopping in Guangzhou for foreigners。
 */

const SECTIONS = [
  { id: 'price', titleKey: 'shop_price_title', bodyKey: 'shop_price_body', icon: 'tag' },
  { id: 'where', titleKey: 'shop_where_title', bodyKey: 'shop_where_body', icon: 'pin' },
  { id: 'haggle', titleKey: 'shop_haggle_title', bodyKey: 'shop_haggle_body', icon: 'chat' },
  { id: 'size', titleKey: 'shop_size_title', bodyKey: 'shop_size_body', icon: 'ruler' }
] as const;

/** 每个模块的小图标（无 emoji，SVG line icon） */
function SectionIcon({ kind }: { kind: (typeof SECTIONS)[number]['icon'] }) {
  const common = {
    viewBox: '0 0 24 24',
    className: 'h-4 w-4 shrink-0 text-glaze',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 1.8,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
    'aria-hidden': true as const
  };
  if (kind === 'tag')
    return (
      <svg {...common}>
        <path d="M20.6 13.4 12 22l-9-9V3h10l7.6 7.6a2 2 0 0 1 0 2.8Z" />
        <circle cx="7.5" cy="7.5" r="1.2" />
      </svg>
    );
  if (kind === 'pin')
    return (
      <svg {...common}>
        <path d="M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 1 1 16 0Z" />
        <circle cx="12" cy="10" r="2.5" />
      </svg>
    );
  if (kind === 'chat')
    return (
      <svg {...common}>
        <path d="M21 11.5a8.4 8.4 0 0 1-9 8.4 9 9 0 0 1-4-.9L3 20l1.4-4.2A8.4 8.4 0 0 1 21 11.5Z" />
        <path d="M8 11h8M8 8h5" />
      </svg>
    );
  return (
    <svg {...common}>
      <path d="M3 8h18M3 16h12" />
      <path d="m6 5-3 3 3 3M18 13l3 3-3 3" />
    </svg>
  );
}

export async function generateMetadata({ params }: { params: { locale: string } }): Promise<Metadata> {
  const locale = locales.includes(params.locale as any) ? params.locale : 'en';
  const messages = (await getMessages({ locale })) as Record<string, string>;
  const pick = (k: string) => fillStats(String(messages[k] ?? ''));

  const languages: Record<string, string> = { 'x-default': '/en/shopping-guide' };
  for (const l of locales) languages[l] = `/${l}/shopping-guide`;

  return {
    title: pick('shop_meta_title'),
    description: pick('shop_meta_desc'),
    keywords: [
      'best places to buy clothes in China',
      'cheap outdoor gear China',
      'shopping in Guangzhou for foreigners',
      'buy North Face in China',
      'haggling in Chinese markets',
      'China clothing sizes'
    ],
    alternates: { canonical: `/${locale}/shopping-guide`, languages },
    openGraph: {
      type: 'article',
      siteName: SITE_NAME,
      title: pick('shop_meta_title'),
      description: pick('shop_meta_desc'),
      url: `/${locale}/shopping-guide`,
      locale: OG_LOCALE[locale] || 'en_US',
      images: [OG_IMAGE]
    },
    twitter: {
      card: 'summary_large_image',
      title: pick('shop_meta_title'),
      description: pick('shop_meta_desc'),
      images: [OG_IMAGE.url]
    }
  };
}

export default async function ShoppingGuidePage({ params }: { params: { locale: string } }) {
  const locale = i18n.normalize(params.locale);
  const messages = (await getMessages({ locale })) as Record<string, string>;
  const t = (k: string) => fillStats(String(messages[k] ?? ''));

  // 联盟托运/行李链接：走现成的 Trip.com 玩乐搜索 helper，配 env 后自动带 allianceid & sid
  const gearUrl = getTripToursUrl('luggage travel gear');
  const pageUrl = `${SITE_URL}/${locale}/shopping-guide`;

  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Article',
        headline: t('shop_h1'),
        description: t('shop_meta_desc'),
        inLanguage: locale,
        mainEntityOfPage: pageUrl,
        url: pageUrl,
        publisher: { '@type': 'Organization', name: SITE_NAME },
        image: [`${SITE_URL}${OG_IMAGE.url}`]
      },
      {
        '@type': 'FAQPage',
        inLanguage: locale,
        mainEntity: [
          {
            '@type': 'Question',
            name: t('faq_shop_q'),
            acceptedAnswer: { '@type': 'Answer', text: t('faq_shop_a') }
          },
          {
            '@type': 'Question',
            name: t('shop_h1'),
            acceptedAnswer: { '@type': 'Answer', text: t('shop_capsule') }
          },
          {
            '@type': 'Question',
            name: t('shop_size_title'),
            acceptedAnswer: { '@type': 'Answer', text: t('shop_size_body') }
          }
        ]
      }
    ]
  };

  return (
    <article className="mx-auto max-w-3xl px-4 pb-28 pt-10 sm:py-14" dir={locale === 'ar' ? 'rtl' : undefined}>
      {/* 结构化数据：Article + FAQPage，< 转义防止提前闭合 */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c') }}
      />

      <header className="mb-8">
        <Link
          href={`/${locale}/faq`}
          className="mb-4 inline-flex items-center gap-1 text-sm text-glaze hover:underline"
        >
          <span className="rtl:rotate-180" aria-hidden="true">
            ←
          </span>{' '}
          {t('nav_travel_guides')}
        </Link>

        <p className="mb-2 text-[11px] font-medium uppercase tracking-[0.2em] text-glaze/70">
          China Quest · Shopping Guide
        </p>
        <h1 className="text-balance font-serif-cn text-[26px] font-semibold leading-tight text-ink sm:text-[34px]">
          {t('shop_h1')}
        </h1>

        {/* Answer Capsule：置顶直接回答，AI 爬虫优先抓取 */}
        <section
          aria-label={t('shop_capsule_label')}
          className="mt-5 rounded-2xl border border-glaze/25 bg-gradient-to-b from-glaze/[0.06] to-white/70 p-4 shadow-[0_6px_20px_rgba(43,91,132,0.08)] sm:p-5"
        >
          <p className="mb-1.5 inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-glaze">
            <svg
              viewBox="0 0 24 24"
              className="h-3.5 w-3.5"
              fill="none"
              stroke="currentColor"
              strokeWidth={2}
              aria-hidden="true"
            >
              <path d="M12 3 3 8l9 5 9-5-9-5Z" />
              <path d="m3 13 9 5 9-5" />
            </svg>
            {t('shop_capsule_label')}
          </p>
          <p className="text-[14px] leading-[1.85] text-[#33465A] sm:text-[15px]">{t('shop_capsule')}</p>
        </section>
      </header>

      {/* 4 个模块卡片 */}
      <section className="space-y-4">
        {SECTIONS.map((s) => (
          <div key={s.id} className="rounded-2xl border border-[#EAE3D4] bg-white p-5 shadow-sm sm:p-6">
            <h2 className="flex items-center gap-2 font-serif-cn text-[18px] font-semibold text-ink sm:text-[20px]">
              <SectionIcon kind={s.icon} />
              {t(s.titleKey)}
            </h2>
            <p className="mt-2 text-[13.5px] leading-[1.9] text-[#4A5A6A] sm:text-[14px]">{t(s.bodyKey)}</p>
          </div>
        ))}
      </section>

      {/* 联盟导流：买大箱子装战利品 */}
      <section className="mt-6 rounded-2xl border border-glaze/20 bg-gradient-to-b from-white/85 to-glaze/[0.06] p-5 text-center shadow-sm">
        <a
          href={gearUrl}
          target="_blank"
          rel="noopener noreferrer sponsored"
          className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-glaze px-6 py-3 text-sm font-semibold text-white shadow-[0_8px_20px_rgba(43,91,132,0.28)] transition hover:bg-glaze-dark sm:w-auto"
        >
          <svg
            viewBox="0 0 24 24"
            className="h-4 w-4"
            fill="none"
            stroke="currentColor"
            strokeWidth={1.8}
            aria-hidden="true"
          >
            <rect x="4" y="7" width="16" height="14" rx="2" />
            <path d="M9 7V5a3 3 0 0 1 6 0v2M9 12v4M15 12v4" />
          </svg>
          {t('shop_gear_cta')}
          <span aria-hidden="true">↗</span>
        </a>
        <p className="mt-2.5 text-[11.5px] leading-relaxed text-gray-500">{t('shop_note')}</p>
        <p className="mt-1.5 text-[11px] leading-relaxed text-gray-400">{t('aff_note')}</p>
      </section>

      {/* 回链：FAQ / 首页 */}
      <div className="mt-8 flex flex-wrap items-center gap-5 border-t border-[#EAE3D4] pt-5">
        <Link
          href={`/${locale}/faq`}
          className="text-[13px] font-medium text-glaze/80 underline-offset-4 hover:text-glaze hover:underline"
        >
          {t('nav_travel_guides')} <span className="rtl:rotate-180" aria-hidden="true">→</span>
        </Link>
        <Link
          href={`/${locale}`}
          className="text-[13px] font-medium text-glaze/80 underline-offset-4 hover:text-glaze hover:underline"
        >
          {t('web_explore')} <span className="rtl:rotate-180" aria-hidden="true">→</span>
        </Link>
      </div>
    </article>
  );
}
