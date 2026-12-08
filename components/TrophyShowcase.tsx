// components/TrophyShowcase.tsx —— 首页「战利品橱窗」
//
// 目标：让只想查攻略的人第一眼看到「还有一堆勋章没解锁」。
// 纯展示 + 一个链接，不依赖 JS；滚动用 CSS，尊重 prefers-reduced-motion。

import Link from 'next/link';
import { useTranslations } from 'next-intl';
// 首页横幅只显示轻量字形，不内联完整城市勋章 SVG（20×2 枚就能把 HTML 撑到 MB 级）。
// 完整勋章在 /check-in-challenge 与 /profile 里按需展示。
const SHOWCASE = [
  'beijing', 'shanghai', 'xian', 'chengdu', 'guilin', 'hangzhou',
  'chongqing', 'suzhou', 'guangzhou', 'shenzhen', 'lasa', 'nanjing',
  'lijiang', 'dali', 'sanya', 'xiamen', 'tianjin', 'chengde', 'wuhan', 'zhangjiajie'
];

export default function TrophyShowcase({ locale }: { locale: string }) {
  const t = useTranslations();
  const items = [...SHOWCASE, ...SHOWCASE]; // 两份拼接，marquee 无缝循环
  // 每枚徽章约 4.2s 恒定线速度：数量增减时周期自动伸缩，不会忽快忽慢。
  const durationSec = +(SHOWCASE.length * 4.2).toFixed(1);

  return (
    <Link
      href={`/${locale}/check-in-challenge`}
      className="group mx-auto mt-2 flex h-10 w-full max-w-3xl items-center gap-2 overflow-hidden rounded-full border border-[#E4D5B2] bg-gradient-to-r from-[#0B1F2E] via-[#122B3A] to-[#0B1F2E] px-3 text-start shadow-[0_3px_10px_rgba(11,31,46,0.16)] transition hover:border-[#D4A843] hover:shadow-[0_6px_16px_rgba(11,31,46,0.24)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4A843]"
      aria-label={t('trophy_banner')}
    >
      {/* 单行紧凑文案：只留一句标签，去掉大段辅助说明 */}
      <span className="relative z-10 shrink-0 whitespace-nowrap text-[11px] font-semibold text-[#D4A843]">
        🏅 {t('cic_showcase')}
      </span>

      {/* 滚动徽章带：遮罩让两端淡出 */}
      <span
        aria-hidden="true"
        className="relative min-w-0 flex-1 overflow-hidden"
        style={{
          maskImage: 'linear-gradient(90deg, transparent, #000 12%, #000 88%, transparent)',
          WebkitMaskImage: 'linear-gradient(90deg, transparent, #000 12%, #000 88%, transparent)'
        }}
      >
        <span
          className="tt-trophy-track flex w-max items-center gap-3"
          style={{ animationDuration: `${durationSec}s` }}
        >
          {items.map((city, i) => (
            <span key={`${city}-${i}`} className="tt-trophy-badge relative flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-[#D4A843]/60 bg-[#102733]">
              <span aria-hidden="true" className="text-[13px] leading-none text-[#D4A843]">★</span>
            </span>
          ))}
        </span>
      </span>

      <svg viewBox="0 0 24 24" aria-hidden="true" className="h-3.5 w-3.5 shrink-0 text-[#D4A843] transition group-hover:translate-x-0.5 rtl:rotate-180" fill="none" stroke="currentColor" strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round">
        <path d="M9 18l6-6-6-6" />
      </svg>
    </Link>
  );
}
