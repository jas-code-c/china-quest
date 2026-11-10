// lib/locales.ts —— 语种常量（无词库依赖，可安全用于 middleware / client）
// 注意：不要在此处 import messages/*.json，否则会把 160KB+ 词库打进 middleware 与客户端 bundle

export const locales = [
  'en',
  'zh',
  'ja',
  'ko',
  'fr',
  'de',
  'es',
  'ru',
  'ar',
  'pt',
  'it',
  'th',
  'vi',
  'id',
  'ms',
  'tr',
  'nl'
] as const;

export type Locale = (typeof locales)[number];

export const defaultLocale: Locale = 'en';
export const localePrefix = 'always' as const;

// 从右向左书写的语种
const RTL_LOCALES: string[] = ['ar'];

export function isRTL(locale: string): boolean {
  return RTL_LOCALES.includes(locale);
}
