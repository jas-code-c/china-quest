'use client';

import { useTranslations, useLocale } from 'next-intl';
import Link from 'next/link';

/**
 * 品牌标识：图形 + 文字组合。
 *
 * 图形直接取自开源图标库 **Lucide** 的 `Compass`（ISC License, https://lucide.dev），
 * 路径逐字符照搬自 lucide-react，不手绘：
 *   - 外圆：circle cx=12 cy=12 r=10
 *   - 指针：m16.24 7.76-1.804 5.411a2 2 0 0 1-1.265 1.265L7.76 16.24l1.804-5.411a2 2 0 0 1 1.265-1.265z
 * 取釉蓝主色 #2B5B84（stroke 继承，不填色），圆头圆角保证线条圆润。
 *
 * 尺寸：32px（h-8 w-8），外层 flex items-center 与右侧文字垂直居中对齐。
 */
export default function BrandLogo() {
  const t = useTranslations();
  const locale = useLocale();
  const local = t('app_name_local');

  return (
    // 点击 Logo 回到当前语种首页（全站通用，FAQ / 排行榜等内页都靠它兜底返回）
    <Link
      href={`/${locale}`}
      aria-label={t('app_name')}
      title={t('app_name')}
      className="flex items-center gap-2.5 rounded-lg transition-opacity hover:opacity-80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-glaze/30 sm:gap-3"
    >
      <svg
        viewBox="0 0 24 24"
        aria-hidden="true"
        className="h-7 w-7 shrink-0 sm:h-8 sm:w-8"
        fill="none"
        stroke="#2B5B84"
        strokeWidth={1.75}
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        {/* Lucide `Compass` — 罗盘外圈 */}
        <circle cx="12" cy="12" r="10" />
        {/* Lucide `Compass` — 菱形指针 */}
        <path d="m16.24 7.76-1.804 5.411a2 2 0 0 1-1.265 1.265L7.76 16.24l1.804-5.411a2 2 0 0 1 1.265-1.265z" />
      </svg>

      <span className="flex min-w-0 flex-col leading-none">
        {/* whitespace-nowrap + 移动端更小字号：Header 右侧有多个入口，避免 "China Quest" 被挤断行 */}
        <span className="whitespace-nowrap font-serif-cn text-sm font-semibold tracking-[0.08em] text-glaze sm:text-xl sm:tracking-[0.18em]">
          {t('app_name')}
        </span>
        {local ? (
          <span className="mt-0.5 whitespace-nowrap text-[10px] font-normal tracking-[0.2em] text-gray-400 sm:text-[11px] sm:tracking-[0.3em]">
            {local}
          </span>
        ) : null}
      </span>
    </Link>
  );
}
