import type { Metadata } from 'next';
import Link from 'next/link';
import { getMessages } from 'next-intl/server';
import i18n from '@/utils/i18n';
import { locales } from '@/lib/locales';
import { OG_IMAGE, OG_LOCALE, SITE_NAME } from '@/lib/site';
import { faqRichToPlain } from '@/lib/faq-rich';
import FaqAccordion, { type FaqItem } from '@/components/FaqAccordion';
import FaqCta from '@/components/FaqCta';
import VisaFreeList from '@/components/VisaFreeList';

/** 五个痛点的固定顺序与锚点 id（GEO：稳定的 URL 片段便于被引用） */
const FAQ_IDS = ['visa', 'payment', 'internet', 'transport', 'language'] as const;

/** FAQ 是强权重页，回链热门城市行程；给 110 个城市页增加一条稳定爬虫入口 */
const POPULAR_ROUTE_IDS = [
  'bj', 'shanghai', 'xian', 'chengdu', 'guilin', 'hangzhou',
  'chongqing', 'zhangjiajie', 'guangzhou', 'shenzhen', 'suzhou', 'kunming',
  'dali', 'lijiang', 'qingdao', 'xiamen'
] as const;

export async function generateMetadata({ params }: { params: { locale: string } }): Promise<Metadata> {
  const locale = locales.includes(params.locale as any) ? params.locale : 'en';

  // 与页面同源取文案，避免语言包出现两套读取路径
  const messages = (await getMessages({ locale })) as Record<string, string>;
  const pick = (k: string) => String(messages[k] ?? '');

  const languages: Record<string, string> = { 'x-default': '/en/faq' };
  for (const l of locales) languages[l] = `/${l}/faq`;

  return {
    title: pick('faq_meta_title'),
    description: pick('faq_meta_desc'),
    keywords: [
      'China travel FAQ',
      'China visa free 30 days',
      'Alipay foreign card',
      'WeChat Pay tourist',
      'eSIM China',
      '12306 English',
      'Didi English',
      'foreigners friendly hotels China',
      'how to avoid smoking rooms in China',
      'advance booking',
      'Potala Palace tickets for foreigners',
      'Forbidden City tickets',
      'China attractions reservation',
      'best places to buy clothes in China',
      'cheap outdoor gear China',
      'shopping in Guangzhou for foreigners',
      'China high-speed train luggage size',
      '28 inch suitcase on China train',
      'emergency medical care in China for tourists',
      'international clinic China English speaking',
      'hospital ER China passport registration'
    ],
    alternates: {
      canonical: `/${locale}/faq`,
      languages
    },
    openGraph: {
      type: 'article',
      siteName: SITE_NAME,
      title: pick('faq_meta_title'),
      description: pick('faq_meta_desc'),
      url: `/${locale}/faq`,
      locale: OG_LOCALE[locale] || 'en_US',
      images: [OG_IMAGE]
    },
    twitter: {
      card: 'summary_large_image',
      title: pick('faq_meta_title'),
      description: pick('faq_meta_desc'),
      images: [OG_IMAGE.url]
    }
  };
}

export default async function FaqPage({ params }: { params: { locale: string } }) {
  const locale = i18n.normalize(params.locale);
  const messages = await getMessages({ locale });
  const t = (k: string) => String((messages as any)[k] ?? '');

  const items: FaqItem[] = FAQ_IDS.map((id, i) => ({
    id: `faq-${id}`,
    q: t(`faq_q${i + 1}`),
    a: t(`faq_a${i + 1}`)
  }));

  // 酒店选择指南：新增条目（Reddit 高频痛点），附跳转完整指南的按钮。
  // 答案始终在 DOM 里（折叠用 grid-rows），CTA 也在 DOM 中，抓取器可见。
  items.push({
    id: 'faq-hotel',
    q: t('faq_hotel_q'),
    a: t('faq_hotel_a'),
    cta: { label: t('faq_hotel_cta'), href: `/${locale}/hotel-guide` }
  });

  // 景点实名预约：Reddit 高频痛点。Potala 走 Trip.com 带导游套餐、故宫走 Klook 免排队，
  // 两条联盟链接都随答案常驻 DOM（折叠用 grid-rows），抓取器可见。
  items.push({
    id: 'faq-booking',
    q: t('faq_booking_q'),
    a: t('faq_booking_a'),
    links: [
      { label: t('faq_booking_link_trip'), program: 'tripTours', query: 'Potala Palace' },
      { label: t('faq_booking_link_klook'), program: 'klook', query: 'Forbidden City' }
    ]
  });

  // 购物指南：Reddit 高频痛点（来华买便宜衣服/鞋/户外装备），跳转独立落地页。
  items.push({
    id: 'faq-shopping',
    q: t('faq_shop_q'),
    a: t('faq_shop_a'),
    cta: { label: t('faq_shop_cta'), href: `/${locale}/shopping-guide` }
  });

  // 行李限制：高铁/航班实名与安检痛点。答案走结构化列表（faqRich），
  // 末尾挂 Trip.com 高铁票联盟链接，方便外国游客用护照直接进站。
  items.push({
    id: 'faq-luggage',
    q: t('faq_luggage_q'),
    a: t('faq_luggage_a'),
    links: [{ label: t('faq_luggage_link_trip'), program: 'train', query: '' }]
  });

  // 就医 / 急诊：外国游客高频安全问题。结构化答案由 FaqAccordion 渲染成 5 条干货，
  // JSON-LD 用 faqRichToPlain() 转成连贯纯文本，页面与结构化数据共用同一份翻译。
  items.push({
    id: 'faq-medical',
    q: t('faq_medical_q'),
    a: t('faq_medical_a')
  });

  // JSON-LD：Schema.org FAQPage —— 让生成式引擎直接拿到「问-答」对
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    inLanguage: locale,
    name: t('faq_h1'),
    description: t('faq_meta_desc'),
    mainEntity: items.map((it) => ({
      '@type': 'Question',
      name: it.q,
      acceptedAnswer: {
        '@type': 'Answer',
        // 结构化答案在 UI 走列表；JSON-LD 用纯文本连贯版，避免 L|/I| 标记进抓取结果
        text: faqRichToPlain(it.a)
      }
    }))
  };

  return (
    <article className="mx-auto max-w-3xl px-4 pb-28 pt-10 sm:py-14">
      {/* 结构化数据 */}
      <script
        type="application/ld+json"
        // 防止内容里的 </script> 提前闭合；JSON-LD 必须内联在 HTML 中才能被抓取
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c') }}
      />

      <header className="mb-7">
        {/* 返回首页：复用详情页的返回样式（← 文字，RTL 下箭头自动翻转） */}
        <Link
          href={`/${locale}`}
          className="mb-4 inline-flex items-center gap-1 text-sm text-glaze hover:underline"
        >
          <span className="rtl:rotate-180" aria-hidden="true">
            ←
          </span>{' '}
          {t('web_back')}
        </Link>

        <p className="mb-2 text-[11px] font-medium uppercase tracking-[0.2em] text-glaze/70">China Quest · FAQ</p>
        <h1 className="font-serif-cn text-[26px] font-semibold leading-tight text-ink sm:text-[32px]">{t('faq_h1')}</h1>

        {/* 摘要：50 词以内，同时作为 meta description 的语义补充 */}
        <p className="mt-3 border-s-[3px] border-glaze/30 bg-white/55 py-2.5 pe-3 ps-3.5 text-[13.5px] leading-relaxed text-[#4A5A6A] sm:text-sm">
          {t('faq_summary')}
        </p>
      </header>

      <section aria-labelledby="faq-list-heading">
        <h2 id="faq-list-heading" className="sr-only">
          {t('faq_h1')}
        </h2>
        <FaqAccordion items={items} defaultOpen={0} />
      </section>

      <VisaFreeList
        locale={locale}
        title={t('faq_visa_title')}
        desc={t('faq_visa_desc')}
        note={t('faq_visa_note')}
        labels={{
          europe: t('continent_europe'),
          asia: t('continent_asia'),
          americas: t('continent_americas'),
          oceania: t('continent_oceania')
        }}
      />

      {/* 热门路线回链：FAQ 是强抓取页，给城市长尾页补稳定的站内入口 */}
      <section aria-label={t('home_templates_title')} className="mt-8 border-t border-[#EAE3D4] pt-5">
        <h2 className="font-serif-cn text-[17px] font-semibold text-ink">{t('home_templates_title')}</h2>
        <div className="mt-3 grid grid-cols-2 gap-1.5 sm:grid-cols-4">
          {POPULAR_ROUTE_IDS.map((id) => (
            <Link
              key={id}
              href={`/${locale}/route/${id}`}
              className="flex items-center justify-between gap-1 rounded-lg border border-[#EAE3D4] bg-white/70 px-2.5 py-2 text-[12px] font-medium text-glaze transition hover:border-glaze/40 hover:bg-glaze/5"
            >
              <span className="truncate">{t(`route_${id}_city`)}</span>
              <span aria-hidden="true" className="shrink-0 rtl:rotate-180">→</span>
            </Link>
          ))}
        </div>
      </section>

      {locale === 'en' ? (
        <section aria-label="Seasonal travel guide" className="mt-6 rounded-2xl border border-[#E4D5B2] bg-[#FBF9F5] p-4">
          <Link href="/en/guide/china-winter-travel" className="group block">
            <strong className="block text-[13px] font-semibold text-ink group-hover:text-[#8A6A25]">
              China Winter Travel Guide 2026/27: snow, hot springs &amp; warm escapes →
            </strong>
            <span className="mt-1 block text-[11.5px] leading-relaxed text-gray-500">
              Weather by region, the best snow and hot-spring destinations, Spring Festival tips and four prefilled winter routes.
            </span>
          </Link>
          <div className="my-3 h-px bg-[#E7DDCB]" />
          <Link href="/en/guide/china-spring-festival-2027" className="group block">
            <strong className="block text-[13px] font-semibold text-ink group-hover:text-[#8A6A25]">
              China Spring Festival 2027: dates, where to go &amp; itineraries →
            </strong>
            <span className="mt-1 block text-[11.5px] leading-relaxed text-gray-500">
              2027 dates and the 9-day holiday, what stays open, the best cities for lantern fairs and 7-, 10- or 12-day routes with a prefilled planner.
            </span>
          </Link>
        </section>
      ) : null}

      <p className="mt-8 border-t border-[#EAE3D4] pt-4 text-[11.5px] leading-relaxed text-gray-500">{t('faq_note')}</p>

      {/* 底部转化引导：唤起 AI 助手 / 回首页逛路线 */}
      <FaqCta
        title={t('faq_cta_title')}
        desc={t('faq_cta_desc')}
        btn={t('faq_cta_btn')}
        exploreLabel={t('web_explore')}
      />
    </article>
  );
}
