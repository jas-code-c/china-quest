import type { Metadata } from 'next';
import { getMessages } from 'next-intl/server';
import { locales } from '@/lib/locales';
import { OG_IMAGE, OG_LOCALE, SITE_NAME } from '@/lib/site';
import ShareTripClient from '@/components/ShareTripClient';

/**
 * 分享行程：只读页，数据在客户端用 shareId 从 CloudBase 拉取。
 * 卡片抓取方（WhatsApp / X / iMessage / 微信）不执行 JS，所以这里只给
 * 站点级标题与绝对 URL + 分享图，标题不会出现「未命名页面」。
 */
export async function generateMetadata({
  params
}: {
  params: { locale: string; shareId: string };
}): Promise<Metadata> {
  const locale = locales.includes(params.locale as any) ? params.locale : 'en';
  const messages = (await getMessages({ locale })) as Record<string, string>;
  const title = `${String(messages.share_title ?? 'Shared trip')} | ${SITE_NAME}`;
  const description = String(messages.share_hint ?? '');
  const path = `/${locale}/share/${params.shareId}`;

  return {
    title,
    description,
    alternates: { canonical: path },
    // 分享页内容随行程变化，且可能含个人信息，不进搜索索引
    robots: { index: false, follow: true },
    openGraph: {
      type: 'website',
      siteName: SITE_NAME,
      locale: OG_LOCALE[locale] || 'en_US',
      url: path,
      title,
      description,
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

export default function SharePage({ params }: { params: { locale: string; shareId: string } }) {
  return <ShareTripClient shareId={params.shareId} />;
}
