import type { ReactNode } from 'react';
import type { Metadata, Viewport } from 'next';
import Link from 'next/link';
import '../globals.css';
import { NextIntlClientProvider } from 'next-intl';
import { getMessages } from 'next-intl/server';
import { notFound } from 'next/navigation';
import { locales, isRTL } from '@/lib/locales';
import { OG_IMAGE, OG_LOCALE, SITE_NAME, SITE_URL } from '@/lib/site';
import LangSwitcher from '@/components/LangSwitcher';
import BrandLogo from '@/components/BrandLogo';
import AuthButton from '@/components/AuthButton';
import SiteFooter from '@/components/SiteFooter';
import AIChatWidget from '@/components/AIChatWidget';
import TripShortcut from '@/components/TripShortcut';
import { GuideHost } from '@/components/GuideModal';
import GuideButton from '@/components/GuideButton';
import { HelpIcon, SendIcon, TrophyIcon, UserIcon } from '@/components/NavIcons';
import { NAV_ICON, NAV_PILL_LABEL, NAV_PILL_OUTLINE, NAV_PILL_SOLID } from '@/components/navStyles';

export function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

// 站名与描述随语种读取：中文版附带原中文别名「行迹记录」，其余语种只用 China Quest
export async function generateMetadata({
  params
}: {
  params: { locale: string };
}): Promise<Metadata> {
  const locale = locales.includes(params.locale as any) ? params.locale : 'en';
  const messages = await getMessages({ locale });
  const name = String(messages.app_name ?? SITE_NAME);
  const local = String(messages.app_name_local ?? '');
  const tagline = String(messages.app_tagline ?? '');
  // 首页标题带关键词后缀（meta_home_title，17 语种各一条），内页各自覆盖
  const suffix = String(messages.meta_home_title ?? '');
  const title = suffix
    ? local
      ? `${name} · ${local} | ${suffix}`
      : `${name} | ${suffix}`
    : local
      ? `${name} · ${local}`
      : name;

  // 首页的 17 语种互链，登录页之外的页面各自再声明自己的语言组
  const languages: Record<string, string> = { 'x-default': '/en' };
  for (const l of locales) languages[l] = `/${l}`;

  return {
    // ★ 所有相对 URL（og:image、canonical）都以正式域名为基准
    metadataBase: new URL(SITE_URL),
    title,
    description: tagline,
    applicationName: SITE_NAME,
    icons: {
      icon: [
        { url: '/favicon.ico', sizes: 'any' },
        { url: '/icon.png', type: 'image/png', sizes: '512x512' }
      ],
      apple: [{ url: '/apple-icon.png', sizes: '180x180' }]
    },
    alternates: {
      canonical: `/${locale}`,
      languages
    },
    openGraph: {
      type: 'website',
      siteName: SITE_NAME,
      locale: OG_LOCALE[locale] || 'en_US',
      url: `/${locale}`,
      title,
      description: tagline,
      images: [OG_IMAGE]
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description: tagline,
      images: [OG_IMAGE.url]
    }
  };
}

// 移动端浏览器地址栏配色（与釉蓝主色一致）
export const viewport: Viewport = {
  themeColor: '#2B5B84',
  width: 'device-width',
  initialScale: 1
};

export default async function LocaleLayout({
  children,
  params
}: {
  children: ReactNode;
  params: { locale: string };
}) {
  const { locale } = params;
  if (!locales.includes(locale as any)) notFound();

  const messages = await getMessages();
  const dir = isRTL(locale) ? 'rtl' : 'ltr';

  return (
    <html lang={locale} dir={dir}>
      {/* pt 补偿 fixed 导航条占位；移动端用更小的留白（导航条更矮） */}
      <body className="flex min-h-screen flex-col pt-14 sm:pt-16">
        <NextIntlClientProvider messages={messages}>
          {/* 毛玻璃浮动导航条：半透明背景 + 极细底边框，固定顶部 */}
          <header className="fixed inset-x-0 top-0 z-40 border-b border-gray-200/80 bg-white/80 backdrop-blur-md">
            <div className="mx-auto flex max-w-6xl items-center justify-between gap-1 px-2 py-2.5 sm:gap-3 sm:px-4 sm:py-3">
              <BrandLogo />
              <div className="flex shrink-0 items-center gap-1 sm:gap-2">
                {/* 五个入口共用 navStyles 的胶囊样式：图标 + 文字，< lg 只留图标。
                    顺序按「去哪 → 怎么用 → 疑问 → 榜单 → 账号」排，使用指南紧挨 FAQ 形成帮助组 */}
                <nav
                  aria-label={String(messages.nav_primary ?? 'Main navigation')}
                  className="flex items-center gap-0.5 sm:gap-1.5 lg:gap-1"
                >
                  <Link
                    href={`/${locale}/my-trip`}
                    title={String(messages.nav_my_trip ?? 'My Trip')}
                    aria-label={String(messages.nav_my_trip ?? 'My Trip')}
                    className={NAV_PILL_SOLID}
                  >
                    <SendIcon className={NAV_ICON} />
                    <span className={NAV_PILL_LABEL}>{String(messages.nav_my_trip ?? 'My Trip')}</span>
                  </Link>

                  <GuideButton variant="pill" />

                  <Link
                    href={`/${locale}/faq`}
                    title={String(messages.faq_nav ?? 'FAQ')}
                    aria-label={String(messages.faq_nav ?? 'FAQ')}
                    className={NAV_PILL_OUTLINE}
                  >
                    <HelpIcon className={NAV_ICON} />
                    <span className={NAV_PILL_LABEL}>{String(messages.faq_nav ?? 'FAQ')}</span>
                  </Link>

                  <Link
                    href={`/${locale}/leaderboard`}
                    title={String(messages.leaderboard ?? 'Leaderboard')}
                    aria-label={String(messages.leaderboard ?? 'Leaderboard')}
                    className={NAV_PILL_OUTLINE}
                  >
                    <TrophyIcon className={NAV_ICON} />
                    <span className={NAV_PILL_LABEL}>{String(messages.leaderboard ?? 'Leaderboard')}</span>
                  </Link>

                  <Link
                    href={`/${locale}/profile`}
                    title={String(messages.profile_my_profile ?? 'My Profile')}
                    aria-label={String(messages.profile_my_profile ?? 'My Profile')}
                    className={NAV_PILL_OUTLINE}
                  >
                    <UserIcon className={NAV_ICON} />
                    <span className={NAV_PILL_LABEL}>
                      {String(messages.profile_my_profile ?? 'My Profile')}
                    </span>
                  </Link>
                </nav>
                <AuthButton />
                <LangSwitcher />
              </div>
            </div>
          </header>
          <div className="flex-1">{children}</div>
          <SiteFooter />
          {/* AI 行程规划悬浮窗：全局挂载，自动感知当前路线上下文 */}
          <AIChatWidget />
          {/* 有行程时的快捷入口：坐在 AI 悬浮球上方，不抢主入口的位置 */}
          <TripShortcut />
          {/* 新手引导：首次访问 1s 后自动弹一次，之后从页脚「?」重新打开 */}
          <GuideHost />
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
