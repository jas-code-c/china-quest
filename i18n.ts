// i18n.ts —— next-intl 请求配置（仅服务端使用）
// 语种常量放在 lib/locales.ts，避免把词库打进 middleware / 客户端 bundle

import { getRequestConfig } from 'next-intl/server';
import { locales, defaultLocale } from './lib/locales';

export { locales, defaultLocale, localePrefix, isRTL } from './lib/locales';
export type { Locale } from './lib/locales';

export default getRequestConfig(async ({ requestLocale }) => {
  let locale = await requestLocale;
  if (!locale || !locales.includes(locale as any)) {
    locale = defaultLocale;
  }
  // 非英文语种若个别 key 尚未翻译，用英文补齐，保证页面上永远不出现 key 本身
  const local = (await import(`./messages/${locale}.json`)).default;
  if (locale === 'en') {
    return { locale, messages: local };
  }
  const en = (await import('./messages/en.json')).default;
  return { locale, messages: { ...en, ...local } };
});
