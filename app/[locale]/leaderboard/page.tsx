import type { Metadata } from 'next';
import { getMessages } from 'next-intl/server';
import routes from '@/data/routes';
import { computeLevelStats } from '@/lib/level';
import { locales } from '@/lib/locales';
import { OG_IMAGE, OG_LOCALE, SITE_NAME } from '@/lib/site';
import LeaderboardClient from '@/components/LeaderboardClient';

// 全球排行榜：等级阈值等静态统计在服务端按 routes 算好，
// 打卡数据在客户端分页拉取 web_checkins 后聚合（见 lib/leaderboard.ts）。

export async function generateMetadata({ params }: { params: { locale: string } }): Promise<Metadata> {
  const locale = locales.includes(params.locale as any) ? params.locale : 'en';
  const messages = (await getMessages({ locale })) as Record<string, string>;
  const title = `${String(messages.leaderboard ?? 'Leaderboard')} | ${SITE_NAME}`;
  const description = String(messages.app_tagline ?? '');

  const languages: Record<string, string> = { 'x-default': '/en/leaderboard' };
  for (const l of locales) languages[l] = `/${l}/leaderboard`;

  return {
    title,
    description,
    alternates: { canonical: `/${locale}/leaderboard`, languages },
    openGraph: {
      type: 'website',
      siteName: SITE_NAME,
      locale: OG_LOCALE[locale] || 'en_US',
      url: `/${locale}/leaderboard`,
      title,
      description,
      images: [OG_IMAGE]
    },
    twitter: { card: 'summary_large_image', title, description, images: [OG_IMAGE.url] }
  };
}

export default function LeaderboardPage({ params }: { params: { locale: string } }) {
  const stats = computeLevelStats(routes.getPlannableRoutes());
  return <LeaderboardClient stats={stats} locale={params.locale} />;
}
