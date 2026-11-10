// lib/navigation.ts —— 基于 next-intl 的本地化导航（localePrefix: always）
// 不能直接从 'next-intl/navigation' 导入 useRouter/usePathname，需先 createSharedPathnamesNavigation。
import { createSharedPathnamesNavigation } from 'next-intl/navigation';
import { locales, localePrefix } from './locales';

export const { Link, redirect, usePathname, useRouter } = createSharedPathnamesNavigation({
  locales,
  localePrefix
});
