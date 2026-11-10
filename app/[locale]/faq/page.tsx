import type { Metadata } from 'next';
import Link from 'next/link';
import { getMessages } from 'next-intl/server';
import i18n from '@/utils/i18n';
import { locales } from '@/lib/locales';
import { OG_IMAGE, OG_LOCALE, SITE_NAME } from '@/lib/site';
import FaqAccordion, { type FaqItem } from '@/components/FaqAccordion';
import FaqCta from '@/components/FaqCta';

/** 五个痛点的固定顺序与锚点 id（GEO：稳定的 URL 片段便于被引用） */
const FAQ_IDS = ['visa', 'payment', 'internet', 'transport', 'language'] as const;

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
      'Didi English'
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
        text: it.a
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
