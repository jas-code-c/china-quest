// i18n.ts —— next-intl 请求配置（仅服务端使用）
// 语种常量放在 lib/locales.ts，避免把词库打进 middleware / 客户端 bundle

import { getRequestConfig } from 'next-intl/server';
import { locales, defaultLocale } from './lib/locales';

export { locales, defaultLocale, localePrefix, isRTL } from './lib/locales';
export type { Locale } from './lib/locales';

/**
 * 全局时区：不配置时 use-intl 会抛 IntlErrorCode.ENVIRONMENT_FALLBACK
 * （Railway 日志里的 Error: ENVIRONMENT_FALLBACK 就是这个，不是 CloudBase）。
 * 中国旅行站统一按 Asia/Shanghai 渲染，服务端与客户端保持一致。
 */
const TIME_ZONE = 'Asia/Shanghai';

export default getRequestConfig(async ({ requestLocale }) => {
  let locale = await requestLocale;
  if (!locale || !locales.includes(locale as any)) {
    locale = defaultLocale;
  }
  // 非英文语种若个别 key 尚未翻译，用英文补齐，保证页面上永远不出现 key 本身
  const local = (await import(`./messages/${locale}.json`)).default;
  if (locale === 'en') {
    return { locale, messages: local, timeZone: TIME_ZONE, now: new Date() };
  }
  const en = (await import('./messages/en.json')).default;
  return { locale, messages: { ...en, ...local }, timeZone: TIME_ZONE, now: new Date() };
});
