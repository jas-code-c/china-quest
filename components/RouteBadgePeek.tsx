'use client';

// components/RouteBadgePeek.tsx —— 路线详情页标题区的「城市专属勋章」视觉钩子
//
// 三态（复用 BadgeThumb 的 locked/explored/mastered）：
//   0 条        → 灰色轮廓态，hover「Collect this city badge」
//   1..n-1 条   → 彩色基础版 + 外圈进度环（如 30%）
//   n/n 全打卡  → 烫金 MASTERED + 呼吸金光 + 底部 MASTERED 胶囊（无皇冠）
// 点击在任意态都能打开 CityBadgeModal（大图 + 引导/祝贺文案）。
// 体积控制在 w-12(手机)/w-16(桌面)，不抢行程列表视觉重心；无方向性图标，RTL 自动适配。

import { useTranslations } from 'next-intl';
import BadgeThumb, { type BadgeThumbTier } from './BadgeThumb';

export default function RouteBadgePeek({
  cityId,
  cityEn,
  checked,
  total,
  onOpen
}: {
  cityId: string;
  cityEn: string;
  checked: number;
  total: number;
  onOpen: () => void;
}) {
  const t = useTranslations();
  const isMastered = total > 0 && checked >= total;
  const tier: BadgeThumbTier = checked <= 0 ? 'locked' : isMastered ? 'mastered' : 'explored';
  const pct = total ? Math.min(100, Math.round((checked / total) * 100)) : 0;

  const hint =
    tier === 'mastered'
      ? t('badge_mastered')
      : tier === 'explored'
        ? t('badge_peek_progress', { city: cityEn })
        : t('badge_peek_collect');

  // 进度环：半径 22，周长 2πr≈138.23；dashoffset 按剩余比例收缩
  const R = 22;
  const C = 2 * Math.PI * R;
  const dashOffset = C * (1 - pct / 100);

  return (
    <button
      type="button"
      onClick={onOpen}
      title={hint}
      aria-label={hint}
      data-badge-tier={tier}
      className="group relative inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-full transition hover:scale-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4A843] sm:h-16 sm:w-16"
    >
      <BadgeThumb
        cityId={cityId}
        tier={tier}
        className={
          'h-9 w-9 sm:h-12 sm:w-12 ' +
          (isMastered ? 'tt-badge-unlocked rounded-full ' : '') +
          (tier === 'locked' ? 'opacity-80 group-hover:opacity-100 transition ' : '')
        }
      />
      {/* 部分打卡：外圈进度环 */}
      {tier === 'explored' ? (
        <svg viewBox="0 0 48 48" className="pointer-events-none absolute inset-0 h-full w-full -rotate-90" aria-hidden="true">
          <circle cx="24" cy="24" r={R} fill="none" stroke="#E7E0D0" strokeWidth="2.5" />
          <circle
            cx="24"
            cy="24"
            r={R}
            fill="none"
            stroke="#D4A843"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeDasharray={C}
            strokeDashoffset={dashOffset}
          />
        </svg>
      ) : null}
      {/* 底部黑色进度胶囊：explored 显示百分比，mastered 显示 MASTERED（无皇冠） */}
      {tier !== 'locked' ? (
        <span
          className="pointer-events-none absolute bottom-0 end-0 rounded-full bg-[#1B333F] px-1 text-[8px] font-bold leading-[13px] text-[#F3E0AE] tabular-nums sm:text-[9px]"
          dir="ltr"
        >
          {isMastered ? t('badge_mastered') : `${pct}%`}
        </span>
      ) : null}
    </button>
  );
}
