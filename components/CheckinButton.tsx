'use client';

import { useTranslations } from 'next-intl';
import { useCheckins, toggleCheckin } from '@/lib/checkins';

interface CheckinButtonProps {
  item: { id: string; key: string; type: string };
  size?: 'sm' | 'md';
}

export default function CheckinButton({ item, size = 'md' }: CheckinButtonProps) {
  const t = useTranslations();
  const checkedSet = useCheckins();
  const checked = checkedSet.some((c) => c.itemKey === item.key);
  const dim = size === 'sm' ? 'h-5 w-5 text-[10px]' : 'h-6 w-6 text-xs';

  return (
    <button
      type="button"
      onClick={(e) => {
        e.stopPropagation();
        toggleCheckin({ id: item.id, itemKey: item.key, type: item.type });
      }}
      aria-label={checked ? t('web_checked') : t('web_checkin')}
      title={checked ? t('web_checked') : t('web_checkin')}
      className={
        'flex ' +
        dim +
        ' shrink-0 items-center justify-center rounded-full border transition ' +
        (checked
          ? 'border-glaze bg-glaze text-white'
          : 'border-gray-300 bg-white text-gray-400 hover:border-glaze hover:text-glaze')
      }
    >
      {checked ? '✓' : '○'}
    </button>
  );
}
