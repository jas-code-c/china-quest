'use client';

import { useEffect, useRef, useState } from 'react';
import { useRouter, usePathname } from '@/lib/navigation';
import { useLocale, useTranslations } from 'next-intl';
import { Globe, Check, ChevronDown } from 'lucide-react';
import { LANG_LIST, LANG_GROUPS } from '@/data/lang-list';
import { stableTextCompare } from '@/lib/sort-utils';

/**
 * 语言选择器：自绘下拉面板（不使用原生 <select>）。
 * 触发器为「地球图标 + 当前语言缩写」按钮；面板按语系分组、可滚动，
 * 选中项打勾高亮，hover 有浅色背景。点击外部或按 ESC 关闭。
 */
export default function LangSwitcher() {
  const locale = useLocale();
  const router = useRouter();
  const pathname = usePathname();
  const t = useTranslations();

  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);

  // 点击外部 / ESC 关闭
  useEffect(() => {
    if (!open) return;

    const onPointerDown = (e: MouseEvent | TouchEvent) => {
      const el = rootRef.current;
      if (el && !el.contains(e.target as Node)) setOpen(false);
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };

    document.addEventListener('mousedown', onPointerDown);
    document.addEventListener('touchstart', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('mousedown', onPointerDown);
      document.removeEventListener('touchstart', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [open]);

  // 面板打开时把当前语言滚入视野
  useEffect(() => {
    if (!open || !panelRef.current) return;
    const active = panelRef.current.querySelector('[data-active="true"]');
    if (active) {
      (active as HTMLElement).scrollIntoView({ block: 'nearest' });
    }
  }, [open]);

  const groups = (LANG_GROUPS as string[]).map((g) => ({
    key: g,
    label: t(`lang_group_${g}` as any),
    items: (LANG_LIST as any[])
      .filter((m) => m.group === g)
      .sort((a, b) => stableTextCompare(a.native, b.native))
  }));

  const current = (LANG_LIST as any[]).find((m) => m.code === locale);

  const pick = (code: string) => {
    setOpen(false);
    if (code === locale) return;
    router.replace(pathname || '/', { locale: code as any });
  };

  return (
    <div ref={rootRef} className="relative">
      {/* 触发器 */}
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={t('lang_switch')}
        title={t('lang_switch')}
        className={
          'flex items-center gap-1 rounded-full border border-gray-200 bg-white/70 px-1 py-1.5 text-sm text-ink shadow-sm backdrop-blur transition hover:border-glaze/40 hover:bg-white focus:outline-none focus-visible:ring-2 focus-visible:ring-glaze/40 ' +
          'sm:gap-2 sm:px-2 xl:px-3'
        }
      >
        <Globe className="h-4 w-4 shrink-0 text-glaze" strokeWidth={1.8} aria-hidden="true" />
        {/* 与导航胶囊同一断点（xl）：低于 xl 只留地球 + 箭头，把横向空间让给导航
            （当前语言进面板即可确认，触发器仍有 aria-label） */}
        <span className="hidden font-medium tracking-wide xl:inline">
          {current?.short ?? locale.toUpperCase()}
        </span>
        <ChevronDown
          className={'h-3.5 w-3.5 shrink-0 text-gray-400 transition-transform ' + (open ? 'rotate-180' : '')}
          strokeWidth={2}
          aria-hidden="true"
        />
      </button>

      {/* 下拉面板 */}
      {open ? (
        <div
          ref={panelRef}
          role="listbox"
          className="absolute right-0 z-50 mt-2 max-h-[min(24rem,60vh)] w-56 overflow-y-auto overscroll-contain rounded-2xl border border-gray-200/80 bg-white p-1.5 shadow-xl shadow-black/10 sm:w-64"
        >
          {/* 内层再铺一层纯白，彻底隔绝底层内容（backdrop-blur 在深色背景上仍会透字） */}
          <div className="pointer-events-none absolute inset-0 rounded-2xl bg-white" aria-hidden="true" />
          <div className="relative">
            {groups.map((g) => (
              <div key={g.key} className="mb-1 last:mb-0">
                <div className="px-2.5 pb-1 pt-2 text-[10px] font-semibold uppercase tracking-[0.16em] text-gray-400">
                  {g.label}
                </div>
                {g.items.map((m) => {
                  const active = m.code === locale;
                  return (
                    <button
                      key={m.code}
                      type="button"
                      role="option"
                      aria-selected={active}
                      data-active={active ? 'true' : 'false'}
                      onClick={() => pick(m.code)}
                      className={
                        'flex w-full items-center justify-between gap-2 rounded-lg px-2.5 py-1.5 text-left text-sm transition ' +
                        (active
                          ? 'bg-glaze/10 font-medium text-glaze'
                          : 'text-gray-700 hover:bg-gray-100')
                      }
                    >
                      <span className="flex items-center gap-2">
                        <span className="w-6 shrink-0 text-[11px] font-semibold tracking-wider text-gray-400">
                          {m.short}
                        </span>
                        <span>{m.native}</span>
                      </span>
                      {active ? (
                        <Check className="h-4 w-4 shrink-0 text-glaze" strokeWidth={2.2} aria-hidden="true" />
                      ) : null}
                    </button>
                  );
                })}
              </div>
            ))}
          </div>
        </div>
      ) : null}
    </div>
  );
}
