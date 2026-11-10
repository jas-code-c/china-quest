'use client';

// components/GuideButton.tsx —— 新手引导的常驻入口（派发全局事件，弹窗在 layout 的 GuideHost）
//
// 两种形态，样式全部来自 components/navStyles：
//   · variant="pill"（Header）：与 FAQ / 排行榜 / 个人中心完全同款的描边胶囊，
//     lg 起显示「🧭 使用指南」文字，< lg 只留罗盘图标（带 aria-label 保无障碍）
//   · variant="footer"（页脚）：与 FAQ / 我的行程 同款的文字链接，图标 + 文字
// 改版前 Header 这里是个 28px 独立圆形按钮，和其它入口的胶囊不同高不同宽，
// 视觉上像不属于同一组，所以统一走同一套 class。
import { useTranslations } from 'next-intl';
import { GUIDE_EVENT } from '@/components/GuideModal';
import { CompassIcon } from '@/components/NavIcons';
import { FOOTER_LINK, NAV_ICON, NAV_PILL_LABEL, NAV_PILL_OUTLINE } from '@/components/navStyles';

const openGuide = () => window.dispatchEvent(new CustomEvent(GUIDE_EVENT));

export default function GuideButton({ variant = 'pill' }: { variant?: 'pill' | 'footer' }) {
  const t = useTranslations();
  // 可见文字与无障碍名同一份文案，避免读屏念的和大字看到的不一致
  const label = t('guide_nav_label');

  if (variant === 'footer') {
    return (
      <button type="button" onClick={openGuide} title={t('guide_nav_tooltip')} className={FOOTER_LINK}>
        <CompassIcon className={NAV_ICON} />
        {label}
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={openGuide}
      aria-label={label}
      title={t('guide_nav_tooltip')}
      className={NAV_PILL_OUTLINE}
    >
      <CompassIcon className={NAV_ICON} />
      <span className={NAV_PILL_LABEL}>{label}</span>
    </button>
  );
}
