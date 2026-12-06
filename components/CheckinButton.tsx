'use client';

import { useTranslations } from 'next-intl';
import { useCheckins, toggleCheckin, cityIdOf, getCheckins } from '@/lib/checkins';
import { useAuthUser } from '@/lib/cloudbase';
import { showToast } from '@/lib/toast';
import { reportGuestScore } from '@/lib/anonymous-rank';

interface CheckinButtonProps {
  item: { id: string; key: string; type: string };
  size?: 'sm' | 'md';
  /** 当前路线已打卡 / 总条目数：用于「🎉 Checked in! 1/15」 */
  count?: number;
  total?: number;
}

export default function CheckinButton({ item, size = 'md', count = 0, total = 0 }: CheckinButtonProps) {
  const t = useTranslations();
  const checkedSet = useCheckins();
  const user = useAuthUser();
  const checked = checkedSet.some((c) => c.itemKey === item.key);
  const box = size === 'sm' ? 'h-5 w-5' : 'h-6 w-6';
  /** 访客第一次打卡：只给轻提示，不强制登录 */
  const nowGuestFirstCheckin = () => !user && !checked && checkedSet.length === 0;

  return (
    <span className="inline-flex shrink-0 items-center gap-1.5" dir="ltr">
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          // 访客模式：未登录也能打卡，数据照常写 localStorage。
          const firstGuestCheckin = nowGuestFirstCheckin();
          const nowChecked = toggleCheckin({ id: item.id, itemKey: item.key, type: item.type });
          // 只标记「用户真的点了打卡」：成就页据此做升级快照比对。
          // 不能监听 tt-checkin-change —— 登录后的云端合并也会广播它，会误弹升级弹窗。
          // detail 统一携带城市/条目/类目上下文：详情页与打卡 Tab 共用本组件，结构天然一致；
          // LevelUpWatcher 在缺 cityId 时可用 itemKey 反查兜底。
          window.dispatchEvent(
            new CustomEvent('tt-checkin-user', {
              detail: {
                cityId: cityIdOf({ id: item.id, itemKey: item.key, type: item.type } as any) || '',
                itemKey: item.key,
                type: item.type,
                checked: nowChecked,
                checkedAt: Date.now()
              }
            })
          );
          if (nowChecked) {
            // ① 访客第一下：只出极轻 Toast + 小按钮，不拦截打卡
            if (firstGuestCheckin) {
              showToast(t('guest_first_checkin_toast'), 4200, {
                label: t('guest_signin_short'),
                event: 'tt-open-signin'
              });
            } else if (total > 0) {
              showToast(t('checkin_success', { a: Math.min(count + 1, total), b: total }));
            }
            // ② 城市 100%：此时才强制登录保存大师勋章
            if (!user && total > 0 && count + 1 >= total) {
              const cityId = cityIdOf({ id: item.id, itemKey: item.key, type: item.type } as any) || '';
              window.dispatchEvent(
                new CustomEvent('tt-open-badge-lock', {
                  detail: {
                    cityId,
                    cityName: cityId ? t(`route_${cityId}_city` as any) || cityId : t('app_name'),
                    message: t('guest_master_signin_msg')
                  }
                })
              );
            }
            // ③ 静默上报当前最高分 + 立刻显示超越百分比
            void reportGuestScore(getCheckins()).then((info) => {
              if (info && Number.isFinite(info.percentile)) {
                showToast(t('top_percent_travelers', { x: info.percentile }), 5000);
              }
            });
          }
        }}
        aria-label={checked ? t('web_checked') : t('web_checkin')}
        title={checked ? t('web_checked') : t('web_checkin')}
        className={
          'flex ' +
          box +
          ' shrink-0 items-center justify-center rounded-full transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-glaze/40 ' +
          (checked ? 'text-glaze' : 'text-stone-300 hover:bg-glaze/[0.07] hover:text-glaze')
        }
      >
        {checked ? (
          /* 已打卡：实心釉蓝圆 + 白色对勾 */
          <svg viewBox="0 0 24 24" className="h-full w-full" aria-hidden="true">
            <circle cx="12" cy="12" r="10" fill="currentColor" />
            <path
              d="M7.4 12.4l3.1 3.1 6.2-6.6"
              fill="none"
              stroke="#fff"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        ) : (
          /* 未打卡：镂空线稿圆环 */
          <svg viewBox="0 0 24 24" className="h-full w-full" aria-hidden="true">
            <circle cx="12" cy="12" r="9.2" fill="none" stroke="currentColor" strokeWidth="1.7" />
          </svg>
        )}
      </button>
      <span className={'whitespace-nowrap text-[10px] leading-tight ' + (checked ? 'text-glaze' : 'text-gray-400')}>
        {checked ? t('checkin_visited') : t('checkin_tap_hint')}
      </span>
    </span>
  );
}
