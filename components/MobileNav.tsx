'use client';

// components/MobileNav.tsx —— 移动端汉堡菜单（< lg 才出现）
//
// 为什么需要它：Header 在手机上即使把 5 个入口全部压成图标，一行仍然放不下——
// 实测 390px（iPhone 12）预算：品牌 123 + 搜索 30 + 5 个图标胶囊 138 + 登录头像 68 + 语言 48
// ≈ 407px > 390，语言切换器必然被挤出屏幕。所以 < lg 只保留一级入口「我的行程」，
// 其余 4 个（使用指南 / FAQ / 排行榜 / 个人中心）收进这个抽屉。
//
// 三个实现要点：
//   1. 必须 Portal 到 body —— Header 上有 backdrop-blur，会形成包含块，
//      内部 position:fixed 会相对 Header 定位（登录 Toast 踩过同一个坑）。
//   2. RTL 用逻辑属性（inset-y-0 end-0）：LTR 从右侧滑出，ar 自动镜像到左侧，不写 rtl: 变体。
//   3. 关闭时机：遮罩点击 / Esc / 选中条目 / 路由变化，四种都要覆盖，否则抽屉会「粘」在页面上。

import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useLocale, useTranslations } from 'next-intl';
import { Menu, X } from 'lucide-react';
import { HelpIcon, CompassIcon, TrophyIcon, UserIcon } from '@/components/NavIcons';
import { GUIDE_EVENT } from '@/components/GuideModal';

/** 抽屉里的四个次级入口：与桌面端 nav 完全同一套文案 key 与图标，避免两套导航文案 */
const ITEMS = [
  { key: 'guide', labelKey: 'guide_nav_label', icon: CompassIcon },
  { key: 'faq', labelKey: 'nav_travel_guides', icon: HelpIcon },
  { key: 'leaderboard', labelKey: 'leaderboard', icon: TrophyIcon },
  { key: 'profile', labelKey: 'profile_my_profile', icon: UserIcon }
] as const;

export default function MobileNav() {
  const t = useTranslations();
  const locale = useLocale();
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => setMounted(true), []);

  // 路由变化自动收起（点条目跳转后不会残留遮罩）
  useEffect(() => setOpen(false), [pathname]);

  // Esc 关闭 + 打开时锁定页面滚动（抽屉自身可滚）
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKey);
    // 焦点移到关闭按钮，Tab 不会跑回被遮住的页面
    const id = setTimeout(() => closeRef.current?.focus(), 40);
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = prev;
      clearTimeout(id);
    };
  }, [open]);

  const close = () => {
    setOpen(false);
    triggerRef.current?.focus();
  };

  const href = (key: string) => (key === 'guide' ? '' : `/${locale}/${key}`);

  const openGuide = () => {
    setOpen(false);
    // 等抽屉卸载再派发，否则 GuideModal 会被同时挂载的两层遮罩抢焦点
    setTimeout(() => window.dispatchEvent(new CustomEvent(GUIDE_EVENT)), 60);
  };

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        onClick={() => setOpen(true)}
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-controls="tt-mobile-nav"
        aria-label={t('nav_menu')}
        title={t('nav_menu')}
        className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-gray-300 text-gray-600 transition hover:border-glaze hover:text-glaze focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-glaze/30 lg:hidden"
      >
        <Menu className="h-4 w-4" strokeWidth={1.9} aria-hidden="true" />
      </button>

      {mounted && open
        ? createPortal(
            <div id="tt-mobile-nav" role="dialog" aria-modal="true" aria-label={t('nav_menu')} className="fixed inset-0 z-[1300]">
              <button
                type="button"
                aria-label={t('nav_menu_close')}
                tabIndex={-1}
                onClick={close}
                className="absolute inset-0 h-full w-full cursor-default bg-black/40"
              />
              {/* end-0：LTR 贴右、RTL 贴左，靠逻辑属性自动镜像 */}
              <div className="absolute inset-y-0 end-0 flex w-[82vw] max-w-[20rem] flex-col bg-white shadow-2xl">
                <div className="flex items-center justify-between border-b border-gray-100 px-4 py-3">
                  <span className="text-sm font-semibold text-ink">{t('nav_menu')}</span>
                  <button
                    ref={closeRef}
                    type="button"
                    onClick={close}
                    aria-label={t('nav_menu_close')}
                    className="inline-flex h-8 w-8 items-center justify-center rounded-full text-gray-500 transition hover:bg-gray-100 hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-glaze/30"
                  >
                    <X className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
                  </button>
                </div>

                <nav aria-label={t('nav_primary')} className="no-scrollbar flex-1 overflow-y-auto p-2">
                  <ul className="flex flex-col gap-0.5">
                    {ITEMS.map(({ key, labelKey, icon: Icon }) => {
                      const label = String(t(labelKey as any));
                      return (
                        <li key={key}>
                          {key === 'guide' ? (
                            <button
                              type="button"
                              onClick={openGuide}
                              className="flex w-full items-center gap-3 rounded-xl px-3 py-3 text-start text-sm font-medium text-ink transition hover:bg-[#F4F7FA] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-glaze/30"
                            >
                              <Icon className="h-[18px] w-[18px] shrink-0 text-glaze" />
                              {label}
                            </button>
                          ) : (
                            <Link
                              href={href(key)}
                              onClick={() => setOpen(false)}
                              className="flex w-full items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium text-ink transition hover:bg-[#F4F7FA] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-glaze/30"
                            >
                              <Icon className="h-[18px] w-[18px] shrink-0 text-glaze" />
                              {label}
                            </Link>
                          )}
                        </li>
                      );
                    })}
                  </ul>
                </nav>
              </div>
            </div>,
            document.body
          )
        : null}
    </>
  );
}
