import type { Metadata } from 'next';
import { getMessages } from 'next-intl/server';
import i18n from '@/utils/i18n';
import { locales } from '@/lib/locales';
import { OG_IMAGE, OG_LOCALE, SITE_NAME, metaDescription } from '@/lib/site';
import LegalDoc, { type LegalSection } from '@/components/LegalDoc';

/**
 * 隐私政策（17 语种静态路由）
 *
 * 为什么是静态页：内容仅随发版变化，没有用户态，整页可预渲染 ⇒ 审核爬虫与
 * 搜索引擎都能直接拿到正文，不依赖任何客户端 JS。
 */
const SECTION_IDS = [1, 2, 3, 4] as const;

export async function generateMetadata({ params }: { params: { locale: string } }): Promise<Metadata> {
  const locale = locales.includes(params.locale as any) ? params.locale : 'en';
  const messages = (await getMessages({ locale })) as Record<string, string>;
  const pick = (k: string) => String(messages[k] ?? '');

  const languages: Record<string, string> = { 'x-default': '/en/privacy' };
  for (const l of locales) languages[l] = `/${l}/privacy`;

  const title = pick('legal_privacy_meta_title');
  const description = metaDescription(pick('legal_privacy_meta_desc'));

  return {
    title,
    description,
    alternates: { canonical: `/${locale}/privacy`, languages },
    openGraph: {
      type: 'article',
      siteName: SITE_NAME,
      title,
      description,
      url: `/${locale}/privacy`,
      locale: OG_LOCALE[locale] || 'en_US',
      images: [OG_IMAGE]
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: [OG_IMAGE.url]
    }
  };
}

export default async function PrivacyPage({ params }: { params: { locale: string } }) {
  const locale = i18n.normalize(params.locale);
  const messages = await getMessages({ locale });
  const t = (k: string) => String((messages as any)[k] ?? '');

  const sections: LegalSection[] = SECTION_IDS.map((n) => ({
    title: t(`legal_privacy_s${n}_title`),
    body: t(`legal_privacy_s${n}_body`)
  }));

  return (
    <LegalDoc
      locale={locale}
      kicker="China Quest · Legal"
      title={t('legal_privacy_h1')}
      updated={t('legal_privacy_updated')}
      intro={t('legal_privacy_intro')}
      sections={sections}
      backLabel={t('web_back')}
      otherHref={`/${locale}/terms`}
      otherLabel={t('footer_terms')}
    />
  );
}
