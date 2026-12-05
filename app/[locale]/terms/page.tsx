import type { Metadata } from 'next';
import { getMessages } from 'next-intl/server';
import i18n from '@/utils/i18n';
import { locales } from '@/lib/locales';
import { OG_IMAGE, OG_LOCALE, SITE_NAME, metaDescription } from '@/lib/site';
import LegalDoc, { type LegalSection } from '@/components/LegalDoc';

/** 服务条款（17 语种静态路由），与隐私政策共用同一套长文排版 */
const SECTION_IDS = [1, 2, 3, 4, 5] as const;

export async function generateMetadata({ params }: { params: { locale: string } }): Promise<Metadata> {
  const locale = locales.includes(params.locale as any) ? params.locale : 'en';
  const messages = (await getMessages({ locale })) as Record<string, string>;
  const pick = (k: string) => String(messages[k] ?? '');

  const languages: Record<string, string> = { 'x-default': '/en/terms' };
  for (const l of locales) languages[l] = `/${l}/terms`;

  const title = pick('legal_terms_meta_title');
  const description = metaDescription(pick('legal_terms_meta_desc'));

  return {
    title,
    description,
    alternates: { canonical: `/${locale}/terms`, languages },
    openGraph: {
      type: 'article',
      siteName: SITE_NAME,
      title,
      description,
      url: `/${locale}/terms`,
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

export default async function TermsPage({ params }: { params: { locale: string } }) {
  const locale = i18n.normalize(params.locale);
  const messages = await getMessages({ locale });
  const t = (k: string) => String((messages as any)[k] ?? '');

  const sections: LegalSection[] = SECTION_IDS.map((n) => ({
    title: t(`legal_terms_s${n}_title`),
    body: t(`legal_terms_s${n}_body`)
  }));

  return (
    <LegalDoc
      locale={locale}
      kicker="China Quest · Legal"
      title={t('legal_terms_h1')}
      updated={t('legal_terms_updated')}
      intro={t('legal_terms_intro')}
      sections={sections}
      backLabel={t('web_back')}
      otherHref={`/${locale}/privacy`}
      otherLabel={t('footer_privacy')}
    />
  );
}
