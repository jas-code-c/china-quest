'use client';

// components/ModalCloseButton.tsx —— 全站弹窗统一右上角关闭按钮
// 视觉规范：36px 命中区（移动端可达性）、浅底高对比、hover 加深、键盘 focus 环。
// onDark：用于深色/彩色头部（天气卡等），反白配色。
// className 可追加定位类（默认调用方给 absolute end-3 top-3），不强制定位。
import { useTranslations } from 'next-intl';

export default function ModalCloseButton({
  onClose,
  onDark = false,
  className = ''
}: {
  onClose: () => void;
  onDark?: boolean;
  className?: string;
}) {
  const t = useTranslations();
  return (
    <button
      type="button"
      onClick={onClose}
      aria-label={t('item_detail_close')}
      className={`tt-modal-close ${onDark ? 'tt-modal-close-on-dark' : ''} ${className}`}
    >
      <svg
        viewBox="0 0 24 24"
        className="h-[18px] w-[18px]"
        fill="none"
        stroke="currentColor"
        strokeWidth={2.2}
        strokeLinecap="round"
        aria-hidden="true"
      >
        <path d="M6 6l12 12M18 6L6 18" />
      </svg>
    </button>
  );
}
