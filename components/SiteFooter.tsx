'use client';

import Link from 'next/link';
import { useLocale, useTranslations } from 'next-intl';
import GuideButton from '@/components/GuideButton';
import { HelpIcon, SendIcon } from '@/components/NavIcons';
import { FOOTER_LINK, NAV_ICON } from '@/components/navStyles';

/**
 * 页脚：品牌/口号一行 + 一排居中的导航链接。
 *
 * 三个入口（使用指南 / 常见问题 / 我的行程）必须长得一模一样：
 * 同款 16px 线条图标、同字号 text-sm、同色 text-gray-500、hover 转釉蓝，
 * 与 Header 的胶囊入口用同一套图标源（NavIcons），避免出现「页脚三种风格」。
 * 链接行在移动端可换行，但始终保持水平居中。
 */
export default function SiteFooter() {
  const t = useTranslations();
  const local = t('app_name_local');
  const locale = useLocale();

  return (
    <footer className="mt-12 border-t border-black/5 bg-white">
      {/* 底部留白：移动端预留 112px 给右下角的 AI 悬浮球 / 行程快捷入口，
          否则居中的那一排最右侧「我的行程」会被悬浮球盖住 */}
      <div className="mx-auto max-w-6xl px-4 pb-28 pt-8 sm:pb-8">
        {/* 品牌信息行：桌面左右分列，移动端居中堆叠 */}
        <div className="flex flex-col items-center gap-1 sm:flex-row sm:items-baseline sm:justify-between">
          <div className="flex items-baseline gap-2">
            <span className="font-semibold text-ink">{t('app_name')}</span>
            {local ? <span className="text-xs text-gray-500">{local}</span> : null}
          </div>
          <p className="text-center text-sm text-gray-500 sm:text-right">{t('app_slogan')}</p>
        </div>

        {/* 导航行：三个入口一排居中，样式统一（图标 + 文字，text-sm / gray-500 / hover 釉蓝） */}
        <nav
          aria-label={t('nav_footer')}
          className="mt-5 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 border-t border-black/5 pt-5"
        >
          <GuideButton variant="footer" />
          <Link href={`/${locale}/faq`} className={FOOTER_LINK}>
            <HelpIcon className={NAV_ICON} />
            {t('faq_nav')}
          </Link>
          <Link href={`/${locale}/my-trip`} className={FOOTER_LINK}>
            <SendIcon className={NAV_ICON} />
            {t('nav_my_trip')}
          </Link>
        </nav>
      </div>
    </footer>
  );
}
