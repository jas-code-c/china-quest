import type { ReactNode } from 'react';
import { Analytics } from '@vercel/analytics/next';
import type { Metadata, Viewport } from 'next';
import Link from 'next/link';
import Script from 'next/script';
import '../globals.css';
import { NextIntlClientProvider } from 'next-intl';
import { getMessages } from 'next-intl/server';
import { notFound } from 'next/navigation';
import { headers } from 'next/headers';
import { pickHomeMessages } from '@/lib/client-message-keys';
import { locales, isRTL } from '@/lib/locales';
import { OG_IMAGE, OG_LOCALE, SITE_NAME, SITE_URL } from '@/lib/site';
import { TOTAL_CITIES, fillStats } from '@/lib/site-stats';
import LangSwitcher from '@/components/LangSwitcher';
import BrandLogo from '@/components/BrandLogo';
import AuthButton from '@/components/AuthButton';
import SiteFooter from '@/components/SiteFooter';
import AIChatWidget from '@/components/AIChatWidget';

/**
 * GA4：代码不硬编码 ID。
 * 首选 NEXT_PUBLIC_GA_MEASUREMENT_ID；兼容 NEXT_PUBLIC_GA_ID / GA_MEASUREMENT_ID，
 * 避免 Railway 用了常见别名时白等。格式校验挡住占位符和误填值。
 */
const GA_RAW = (
  process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID ||
  process.env.NEXT_PUBLIC_GA_ID ||
  process.env.GA_MEASUREMENT_ID ||
  ''
).trim();
const GA_MEASUREMENT_ID = /^G-[A-Z0-9]+$/.test(GA_RAW) ? GA_RAW : '';
import CloudSync from '@/components/CloudSync';
import LevelUpWatcher from '@/components/LevelUpWatcher';
import BadgeLockHost from '@/components/BadgeLockHost';
import ToastHost from '@/components/ToastHost';
import TripShortcut from '@/components/TripShortcut';
import { GuideHost } from '@/components/GuideModal';
import GuideButton from '@/components/GuideButton';
import GlobalSearch from '@/components/GlobalSearch';
import MobileNav from '@/components/MobileNav';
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
  // 首页 SEO 覆盖（17 语种各一条）；缺失时回退到旧的品牌拼接
  // 文案里的 {cities}/{routes} 在这里换成真实数量（城市数取自 data/cities.js）
  const seoTitle = fillStats(String(messages.seo_home_title ?? '').trim());
  const seoDesc = fillStats(String(messages.seo_home_desc ?? '').trim());
  const suffix = String(messages.meta_home_title ?? '');
  const fallbackTitle = suffix
    ? local
      ? `${name} · ${local} | ${suffix}`
      : `${name} | ${suffix}`
    : local
      ? `${name} · ${local}`
      : name;
  const title = seoTitle || fallbackTitle;
  const description = seoDesc || tagline;

  // 首页的 17 语种互链，登录页之外的页面各自再声明自己的语言组
  const languages: Record<string, string> = { 'x-default': '/en' };
  for (const l of locales) languages[l] = `/${l}`;

  return {
    // ★ 所有相对 URL（og:image、canonical）都以正式域名为基准
    metadataBase: new URL(SITE_URL),
    title,
    description,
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

  const fullMessages = await getMessages();
  // 首页 root document 只注入客户端真正会用的 key；其他页面仍是完整词库，避免缺译
  const isHome = headers().get('x-route-family') === 'home';
  const messages = isHome ? pickHomeMessages(fullMessages as Record<string, string>) : fullMessages;
  const dir = isRTL(locale) ? 'rtl' : 'ltr';

  return (
    <html lang={locale} dir={dir}>
      {/* pt 补偿 fixed 导航条占位；移动端用更小的留白（导航条更矮） */}
      <body className="flex min-h-screen flex-col pt-14 sm:pt-16">
        {/* GA4：afterInteractive 不阻塞首屏；anonymize_ip 保护欧盟访客隐私；未配置时不注入 */}
        {GA_MEASUREMENT_ID ? (
          <>
            <Script
              src={`https://www.googletagmanager.com/gtag/js?id=${GA_MEASUREMENT_ID}`}
              strategy="afterInteractive"
            />
            <Script id="ga4-init" strategy="afterInteractive">
              {`window.dataLayer = window.dataLayer || [];
function gtag(){dataLayer.push(arguments);}
gtag('js', new Date());
gtag('config', '${GA_MEASUREMENT_ID}', { anonymize_ip: true });`}
            </Script>
          </>
        ) : null}
        <NextIntlClientProvider messages={messages}>
          {/* 毛玻璃浮动导航条：半透明背景 + 极细底边框，固定顶部 */}
          <header className="fixed inset-x-0 top-0 z-40 border-b border-gray-200/80 bg-white/80 backdrop-blur-md">
            <div className="mx-auto flex max-w-6xl items-center gap-1 px-2 py-2.5 sm:gap-3 sm:px-4 sm:py-3">
              {/* Logo 是锚点，任何宽度下都不参与压缩 */}
              <div className="shrink-0">
                <BrandLogo />
              </div>

              {/* 右侧整组：min-w-0 让内部可以收缩（原来 shrink-0 会顶出屏幕、把语言切换器挤飞） */}
              <div className="ms-auto flex min-w-0 items-center gap-1 sm:gap-2">
                {/* 五个入口共用 navStyles 的胶囊样式：图标 + 文字，< lg 只留图标。
                    顺序按「去哪 → 怎么用 → 疑问 → 榜单 → 账号」排，使用指南紧挨 FAQ 形成帮助组。
                    ≥lg 才显示；1024~1279 长语种（vi/ms）万一还超宽，可横向滑动且不显示滚动条 */}
                <nav
                  aria-label={String(messages.nav_primary ?? 'Main navigation')}
                  className="no-scrollbar hidden min-w-0 items-center gap-0.5 overflow-x-auto lg:flex lg:gap-1"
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
                    title={String(messages.nav_travel_guides ?? 'Travel Guides')}
                    aria-label={String(messages.nav_travel_guides ?? 'Travel Guides')}
                    className={NAV_PILL_OUTLINE}
                  >
                    <HelpIcon className={NAV_ICON} />
                    <span className={NAV_PILL_LABEL}>{String(messages.nav_travel_guides ?? 'Travel Guides')}</span>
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

                {/* < lg：只留「我的行程」这一个一级入口，其余 4 个收进汉堡抽屉 */}
                <Link
                  href={`/${locale}/my-trip`}
                  title={String(messages.nav_my_trip ?? 'My Trip')}
                  aria-label={String(messages.nav_my_trip ?? 'My Trip')}
                  className={NAV_PILL_SOLID + ' lg:hidden'}
                >
                  <SendIcon className={NAV_ICON} />
                </Link>
                <MobileNav />

                <AuthButton />
                {/* 语言切换器：flex-shrink-0 防压缩 + ms-auto 永远贴阅读方向末端（LTR 右 / RTL 左） */}
                <div className="ms-auto shrink-0">
                  <LangSwitcher />
                </div>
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
          <GuideHost totalCities={TOTAL_CITIES} />
          {/* 登录后把本地打卡/行程与云端做并集合并（任意页面登录都生效） */}
          <CloudSync />
          {/* 升级弹窗：全局监听任意页面的用户打卡，合并展示全局 + 多维升级 */}
          <LevelUpWatcher />
          {/* 未登录打卡拦截：展示灰色未解锁勋章，引导登录收集 */}
          <BadgeLockHost />
          {/* 全局轻提示容器（未登录打卡、同步完成等） */}
          <ToastHost />
          {/* 全局搜索：Header 图标已删（搜索已并入左栏），此处仅挂载以保留 Cmd+K 监听 / 非首页浮层 */}
          <GlobalSearch totalCities={TOTAL_CITIES} />
        </NextIntlClientProvider>
        {/* Vercel Web Analytics：放在 body 末尾，不包进 Provider，避免多包一层影响现有布局 */}
        <Analytics />
      </body>
    </html>
  );
}
