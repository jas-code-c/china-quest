import type { Metadata } from 'next';
import Link from 'next/link';
import { getMessages } from 'next-intl/server';
import i18n from '@/utils/i18n';
import { locales } from '@/lib/locales';
import { OG_IMAGE, OG_LOCALE, SITE_NAME, SITE_URL } from '@/lib/site';
import { fillStats } from '@/lib/site-stats';
import AffiliateLink from '@/components/AffiliateLink';
import { goHref } from '@/lib/affiliate-go';

/**
 * 酒店选择指南落地页（SEO/GEO 主力长尾）。
 * - H1 / Answer Capsule / 品牌卡片都在服务端直出，供 Google 与 AI 引擎抓取。
 * - JSON-LD 用 @graph 同时注入 FAQPage（问-答）、ItemList（品牌）与 HowTo（避烟味房 4 步），
 *   明确告诉搜索引擎：「这些是面向外国游客的中国酒店品牌推荐 + 实操避坑步骤」。
 * - 页面下方 Top Cities Hotel Tips 硬链 5 个城市路线页，把酒店流量导向长尾城市页。
 * - 品牌名为国际专名，17 语保持一致；释义走语言包。
 */

/** 品牌专名（不随语种变化）+ 档位归属，供 ItemList 结构化数据复用 */
const BRANDS = [
  { name: 'Ibis', tier: 'budget', priceRange: '$', descKey: 'hotel_budget_desc' },
  { name: 'Home Inn', tier: 'budget', priceRange: '$', descKey: 'hotel_budget_desc' },
  { name: 'Hanting', tier: 'budget', priceRange: '$', descKey: 'hotel_budget_desc' },
  { name: 'Atour', tier: 'comfort', priceRange: '$$', descKey: 'hotel_comfort_desc' },
  { name: 'Orange Hotel', tier: 'comfort', priceRange: '$$', descKey: 'hotel_comfort_desc' },
  { name: 'Ji Hotel', tier: 'comfort', priceRange: '$$', descKey: 'hotel_comfort_desc' },
  { name: 'Hilton', tier: 'luxury', priceRange: '$$$', descKey: 'hotel_luxury_desc' },
  { name: 'Marriott', tier: 'luxury', priceRange: '$$$', descKey: 'hotel_luxury_desc' },
  { name: 'Banyan Tree', tier: 'luxury', priceRange: '$$$', descKey: 'hotel_luxury_desc' }
] as const;

const TIERS = [
  { id: 'budget', titleKey: 'hotel_budget_title', descKey: 'hotel_budget_desc', sellKey: 'hotel_sell_budget' },
  { id: 'comfort', titleKey: 'hotel_comfort_title', descKey: 'hotel_comfort_desc', sellKey: 'hotel_sell_comfort' },
  { id: 'luxury', titleKey: 'hotel_luxury_title', descKey: 'hotel_luxury_desc', sellKey: 'hotel_sell_luxury' }
] as const;

/** 城市级住宿建议：id 必须是真实存在的路线页（getRouteById 已逐一确认） */
const CITY_TIPS = [
  { id: 'bj', tipKey: 'hotel_city_tip_bj' },
  { id: 'shanghai', tipKey: 'hotel_city_tip_shanghai' },
  { id: 'xian', tipKey: 'hotel_city_tip_xian' },
  { id: 'chengdu', tipKey: 'hotel_city_tip_chengdu' },
  { id: 'macau', tipKey: 'hotel_city_tip_macau' }
] as const;

export async function generateMetadata({ params }: { params: { locale: string } }): Promise<Metadata> {
  const locale = locales.includes(params.locale as any) ? params.locale : 'en';
  const messages = (await getMessages({ locale })) as Record<string, string>;
  const pick = (k: string) => fillStats(String(messages[k] ?? ''));

  const languages: Record<string, string> = { 'x-default': '/en/hotel-guide' };
  for (const l of locales) languages[l] = `/${l}/hotel-guide`;

  return {
    title: pick('hotel_meta_title'),
    description: pick('hotel_meta_desc'),
    keywords: [
      'foreigners friendly hotels China',
      'how to avoid smoking rooms in China',
      'best hotels in China for foreigners',
      'Atour vs Ji Hotel',
      'non smoking hotel China',
      'China hotel guide',
      'hotels in Beijing for foreigners',
      'where to stay in Xian',
      'Macau hotel tips for foreigners',
      'how to avoid smoking rooms in China 2026'
    ],
    alternates: { canonical: `/${locale}/hotel-guide`, languages },
    openGraph: {
      type: 'article',
      siteName: SITE_NAME,
      title: pick('hotel_meta_title'),
      description: pick('hotel_meta_desc'),
      url: `/${locale}/hotel-guide`,
      locale: OG_LOCALE[locale] || 'en_US',
      images: [OG_IMAGE]
    },
    twitter: {
      card: 'summary_large_image',
      title: pick('hotel_meta_title'),
      description: pick('hotel_meta_desc'),
      images: [OG_IMAGE.url]
    }
  };
}

export default async function HotelGuidePage({ params }: { params: { locale: string } }) {
  const locale = i18n.normalize(params.locale);
  const messages = (await getMessages({ locale })) as Record<string, string>;
  const t = (k: string) => fillStats(String(messages[k] ?? ''));

  // FAQPage：3 组问-答，直接对应页面上的避坑与选店卖点
  const faqJsonLd = {
    '@type': 'FAQPage',
    inLanguage: locale,
    name: t('hotel_h1'),
    mainEntity: [
      {
        '@type': 'Question',
        name: t('hotel_schema_q1'),
        acceptedAnswer: { '@type': 'Answer', text: t('hotel_capsule') }
      },
      {
        '@type': 'Question',
        name: t('hotel_schema_q2'),
        acceptedAnswer: { '@type': 'Answer', text: t('hotel_tip_smoking') }
      },
      {
        '@type': 'Question',
        name: t('hotel_schema_q3'),
        acceptedAnswer: { '@type': 'Answer', text: t('hotel_tip_reviews') }
      }
    ]
  };

  // ItemList：把 9 个推荐品牌包装成结构化数据，供 Google / AI 引擎识别
  const itemListJsonLd = {
    '@type': 'ItemList',
    name: 'Foreigners friendly hotels China — recommended brands',
    inLanguage: locale,
    numberOfItems: BRANDS.length,
    itemListElement: BRANDS.map((b, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      item: {
        '@type': 'Hotel',
        name: b.name,
        description: t(b.descKey),
        priceRange: b.priceRange,
        // 不把联盟 URL 写进 JSON-LD：爬虫读 schema 也会拿到真实地址
        url: `${SITE_URL}/${locale}/hotel-guide`,
        address: { '@type': 'PostalAddress', addressCountry: 'CN' }
      }
    }))
  };

  // HowTo：把「如何避免烟味房」拆成 4 步，争取 Google 搜索结果的步骤列表富摘要
  const howToJsonLd = {
    '@type': 'HowTo',
    name: t('hotel_howto_name'),
    description: t('hotel_howto_desc'),
    inLanguage: locale,
    step: [1, 2, 3, 4].map((n) => ({
      '@type': 'HowToStep',
      position: n,
      name: t(`hotel_howto_step${n}`),
      text: t(`hotel_howto_detail${n}`)
    }))
  };

  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [faqJsonLd, itemListJsonLd, howToJsonLd]
  };

  return (
    <article className="mx-auto max-w-3xl px-4 pb-28 pt-10 sm:py-14" dir={locale === 'ar' ? 'rtl' : undefined}>
      {/* 结构化数据：FAQPage + ItemList + HowTo，< 转义防止提前闭合 */}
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
          China Quest · Hotel Guide
        </p>
        <h1 className="text-balance font-serif-cn text-[27px] font-semibold leading-tight text-ink sm:text-[36px]">
          {t('hotel_h1')}
        </h1>

        {/* Answer Capsule：置顶答案胶囊，AI 爬虫优先抓取的精简结论 */}
        <section
          aria-label={t('hotel_capsule_label')}
          className="mt-5 rounded-2xl border border-glaze/25 bg-gradient-to-b from-glaze/[0.06] to-white/70 p-4 shadow-[0_6px_20px_rgba(43,91,132,0.08)] sm:p-5"
        >
          <p className="mb-1.5 inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-glaze">
            <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth={2} aria-hidden="true">
              <path d="M12 3 3 8l9 5 9-5-9-5Z" />
              <path d="m3 13 9 5 9-5" />
            </svg>
            {t('hotel_capsule_label')}
          </p>
          <p className="text-[14px] leading-[1.85] text-[#33465A] sm:text-[15px]">{t('hotel_capsule')}</p>
        </section>

        <p className="mt-4 text-[14px] leading-[1.9] text-[#4A5A6A]">{t('hotel_intro')}</p>
      </header>

      {/* 三档品牌推荐 */}
      <section aria-label={t('hotel_tiers_title')} className="space-y-4">
        {TIERS.map((tier) => (
          <div key={tier.id} className="rounded-2xl border border-[#EAE3D4] bg-white p-5 shadow-sm sm:p-6">
            {/* 档位级唯一 CTA：标题右侧；卡片内不再重复按钮 */}
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="min-w-0 flex-1">
                <h2 className="font-serif-cn text-[19px] font-semibold text-ink sm:text-[21px]">{t(tier.titleKey)}</h2>
                <p className="mt-1.5 text-[13.5px] leading-relaxed text-[#5A6A7A]">{t(tier.descKey)}</p>
              </div>
              <AffiliateLink
                href={goHref('hotel', 'Beijing')}
                target="_blank"
                rel="nofollow sponsored"
                className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-full bg-glaze px-4 py-2.5 text-[13px] font-semibold text-gold shadow-[0_4px_14px_rgba(43,91,132,0.22)] transition hover:-translate-y-0.5 hover:bg-glaze-dark hover:shadow-[0_7px_18px_rgba(43,91,132,0.3)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-glaze/40"
              >
                {t('hotel_tier_cta')}
                <span aria-hidden="true">↗</span>
              </AffiliateLink>
            </div>
            {/* 灰色极小提示，位于按钮与档位描述下方 */}
            <p className="mt-2 text-[11px] leading-relaxed text-gray-400">{t('hotel_tier_tip')}</p>
            {/* 信任徽章：只说「可筛选免费取消房型」，不承诺随时免费取消（Trip.com 通常有 24-48h 限制） */}
            <ul className="mt-1.5 flex flex-wrap gap-x-3 gap-y-1 text-[11px] leading-relaxed text-gray-400">
              <li>{t('hotel_trust_cancel')}</li>
              <li>{t('hotel_trust_instant')}</li>
              <li>{t('hotel_trust_secure')}</li>
            </ul>

            <ul className="mt-4 grid gap-2.5 sm:grid-cols-3">
              {BRANDS.filter((b) => b.tier === tier.id).map((b) => (
                <li
                  key={b.name}
                  className="flex flex-col rounded-xl border border-glaze/15 bg-glaze/[0.03] p-3.5"
                >
                  <p className="text-[15px] font-semibold text-glaze">{b.name}</p>
                  <p className="mt-0.5 font-mono text-[12px] tracking-wide text-[#9A7B3C]">{b.priceRange}</p>
                  <p className="mt-2 text-[11.5px] leading-[1.55] text-[#5A6A7A]">{t(tier.sellKey)}</p>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </section>

      {/* 避坑指南：直击两个真实痛点 */}
      <section aria-label={t('hotel_tip_smoking_title')} className="mt-6 grid gap-4 sm:grid-cols-2">
        <div className="rounded-2xl border border-amber-200/70 bg-amber-50/40 p-5">
          <h2 className="flex items-center gap-2 text-[16px] font-semibold text-[#8A5A16]">
            <svg viewBox="0 0 24 24" className="h-4 w-4 shrink-0" fill="none" stroke="currentColor" strokeWidth={2} aria-hidden="true">
              <path d="M12 9v4M12 17h.01" />
              <path d="M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0Z" />
            </svg>
            {t('hotel_tip_smoking_title')}
          </h2>
          <p className="mt-2 text-[13.5px] leading-[1.85] text-[#5A4630]">{t('hotel_tip_smoking')}</p>
        </div>
        <div className="rounded-2xl border border-amber-200/70 bg-amber-50/40 p-5">
          <h2 className="flex items-center gap-2 text-[16px] font-semibold text-[#8A5A16]">
            <svg viewBox="0 0 24 24" className="h-4 w-4 shrink-0" fill="none" stroke="currentColor" strokeWidth={2} aria-hidden="true">
              <path d="M12 9v4M12 17h.01" />
              <path d="M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0Z" />
            </svg>
            {t('hotel_tip_reviews_title')}
          </h2>
          <p className="mt-2 text-[13.5px] leading-[1.85] text-[#5A4630]">{t('hotel_tip_reviews')}</p>
        </div>
      </section>

      {/* 城市级住宿建议 + 内链：把「搜酒店」的意图流量导向 /route/<cityId> 长尾页 */}
      <section
        aria-label={t('hotel_cities_title')}
        className="mt-10 rounded-2xl border border-glaze/20 bg-white p-5 shadow-sm sm:p-6"
      >
        <h2 className="font-serif-cn text-[19px] font-semibold text-ink sm:text-[21px]">
          {t('hotel_cities_title')}
        </h2>
        <p className="mt-1.5 text-[13.5px] leading-relaxed text-[#5A6A7A]">{t('hotel_cities_intro')}</p>
        <ul className="mt-4 grid gap-2.5 sm:grid-cols-2">
          {CITY_TIPS.map((c) => {
            const city = t(`route_${c.id}_city`);
            return (
              <li key={c.id} className="rounded-xl border border-[#EAE3D4] bg-[#FCFAF5] p-4">
                <p className="text-[15px] font-semibold text-glaze">{city}</p>
                <p className="mt-1 text-[13px] leading-[1.75] text-[#4A5A6A]">{t(c.tipKey)}</p>
                <Link
                  href={`/${locale}/route/${c.id}`}
                  className="mt-2.5 inline-flex items-center gap-1 text-[12.5px] font-semibold text-glaze/85 underline-offset-4 hover:text-glaze hover:underline"
                >
                  {t('hotel_city_itinerary').replace('{city}', city)}
                  <span className="rtl:rotate-180" aria-hidden="true">→</span>
                </Link>
              </li>
            );
          })}
        </ul>
      </section>

      <p className="mt-6 text-[11.5px] leading-relaxed text-gray-500">{t('hotel_tier_note')}</p>
      <p className="mt-2 text-[11px] leading-relaxed text-gray-400">{t('aff_note')}</p>

      {/* 回链：回到 FAQ / 浏览精选路线 */}
      <div className="mt-8 flex flex-wrap items-center gap-5 border-t border-[#EAE3D4] pt-5">
        <Link href={`/${locale}/faq`} className="text-[13px] font-medium text-glaze/80 underline-offset-4 hover:text-glaze hover:underline">
          {t('nav_travel_guides')} <span className="rtl:rotate-180" aria-hidden="true">→</span>
        </Link>
        <Link href={`/${locale}`} className="text-[13px] font-medium text-glaze/80 underline-offset-4 hover:text-glaze hover:underline">
          {t('web_explore')} <span className="rtl:rotate-180" aria-hidden="true">→</span>
        </Link>
      </div>

      {locale === 'en' ? (
        <div className="mt-4 flex flex-wrap gap-2">
          <Link
            href="/en/guide/china-winter-travel"
            className="inline-flex flex-wrap items-center gap-1.5 rounded-xl border border-[#E4D5B2] bg-[#FBF9F5] px-4 py-3 text-[12.5px] font-semibold text-glaze transition hover:border-[#D4A843] hover:bg-[#FBF3DD]"
          >
            China Winter Travel 2026/27: snow, hot springs &amp; warm stays <span aria-hidden="true">→</span>
          </Link>
          <Link
            href="/en/guide/china-spring-festival-2027"
            className="inline-flex flex-wrap items-center gap-1.5 rounded-xl border border-[#E4D5B2] bg-[#FBF9F5] px-4 py-3 text-[12.5px] font-semibold text-glaze transition hover:border-[#D4A843] hover:bg-[#FBF3DD]"
          >
            China Spring Festival 2027: where to go, when to book &amp; where to stay <span aria-hidden="true">→</span>
          </Link>
        </div>
      ) : null}

      {/* 页尾强引导：把只看酒店的自然搜索流量导回行程规划（降低 70% 跳出） */}
      <section
        aria-label={t('hotel_cta_title')}
        className="relative mt-10 overflow-hidden rounded-3xl border border-glaze/20 bg-gradient-to-br from-glaze/[0.10] via-[#FBF8F0] to-[#F3E9D1] px-6 py-8 shadow-[0_12px_40px_rgba(43,91,132,0.12)] sm:px-9 sm:py-10"
      >
        <div aria-hidden="true" className="pointer-events-none absolute -end-12 -top-16 h-48 w-48 rounded-full bg-white/45 blur-3xl" />
        <div aria-hidden="true" className="pointer-events-none absolute -bottom-20 -start-10 h-40 w-40 rounded-full bg-[#D9B86A]/20 blur-3xl" />
        <div className="relative flex flex-col items-start gap-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="min-w-0">
            <p className="mb-1.5 inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.18em] text-glaze/70">
              <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth={2} aria-hidden="true">
                <path d="M12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.6l2.1 2.1M16.3 16.3l2.1 2.1M18.4 5.6l-2.1 2.1M7.7 16.3l-2.1 2.1" />
              </svg>
              China Quest · Trip Planner
            </p>
            <h2 className="font-serif-cn text-[22px] font-semibold leading-tight text-ink sm:text-[26px]">
              {t('hotel_cta_title')}
            </h2>
            <p className="mt-2 max-w-xl text-[13.5px] leading-[1.8] text-[#4A5A6A]">{t('hotel_cta_desc')}</p>
          </div>
          <Link
            href={`/${locale}`}
            className="inline-flex shrink-0 items-center justify-center gap-2 rounded-full bg-glaze px-6 py-3 text-[14px] font-semibold text-gold shadow-[0_8px_24px_rgba(43,91,132,0.28)] transition hover:-translate-y-0.5 hover:bg-glaze-dark focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-glaze/30"
          >
            {t('hotel_cta_button')}
            <span className="rtl:rotate-180" aria-hidden="true">→</span>
          </Link>
        </div>
      </section>
    </article>
  );
}
