'use client';

// components/TripShortcut.tsx —— 全局「查看我的行程」快捷浮层
//
// 背景：AI 排期后用户常把弹窗关掉，然后就找不到入口了。
// 规则：
//   · 仅当 localStorage 里确实有行程（≥1 条且带 days）时出现；
//   · 停在 /my-trip 时不显示（已经在看，没必要再给入口）；
//   · 位置贴在 AI 悬浮球正上方（同用 end-*，RTL 自动镜像），不抢 AI 的主按钮位置；
//   · 监听 tt-trips-updated / storage，AI 保存后立刻出现，无需刷新。
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useLocale, useTranslations } from 'next-intl';
import { usePathname } from 'next/navigation';
import { TRIPS_KEY } from '@/lib/my-trips';

export default function TripShortcut() {
  const t = useTranslations();
  const locale = useLocale();
  const pathname = usePathname();

  /** null = 还没读过（避免 SSR/首帧闪一下） */
  const [count, setCount] = useState<number | null>(null);

  useEffect(() => {
    const read = () => {
      try {
        const raw = window.localStorage.getItem(TRIPS_KEY);
        const arr = raw ? JSON.parse(raw) : [];
        const n = Array.isArray(arr)
          ? arr.filter((x: any) => x && typeof x.tripId === 'string' && Array.isArray(x.days)).length
          : 0;
        setCount(n);
      } catch {
        setCount(0);
      }
    };

    read();
    window.addEventListener('tt-trips-updated', read);
    window.addEventListener('storage', read);
    window.addEventListener('focus', read);
    return () => {
      window.removeEventListener('tt-trips-updated', read);
      window.removeEventListener('storage', read);
      window.removeEventListener('focus', read);
    };
  }, []);

  // 已经在行程页 / 没有行程 → 不渲染
  if (!count || pathname?.includes('/my-trip')) return null;

  return (
    <Link
      href={`/${locale}/my-trip`}
      aria-label={t('shortcut_view_trip')}
      title={t('shortcut_view_trip')}
      className="group fixed bottom-[4.75rem] end-5 z-[1090] flex items-center gap-1.5 rounded-full border border-glaze/25 bg-white/95 px-3 py-2 text-[12px] font-semibold text-glaze shadow-[0_6px_20px_rgba(23,43,63,0.16)] backdrop-blur-sm transition hover:-translate-y-0.5 hover:border-glaze/50 hover:shadow-[0_10px_26px_rgba(23,43,63,0.22)] active:scale-95 sm:bottom-[5.25rem] sm:end-6"
    >
      <span aria-hidden="true" className="text-[13px] leading-none">
        📅
      </span>
      <span className="hidden sm:inline">{t('shortcut_view_trip')}</span>
      <span
        className="flex h-4 min-w-4 items-center justify-center rounded-full bg-glaze/10 px-1 text-[10px] font-bold tabular-nums text-glaze"
        aria-hidden="true"
      >
        {count}
      </span>
    </Link>
  );
}
