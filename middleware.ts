import createMiddleware from 'next-intl/middleware';
import { locales, defaultLocale, localePrefix } from './lib/locales';

export default createMiddleware({
  locales,
  defaultLocale,
  localePrefix
});

export const config = {
  // 跳过 api、_next 静态资源与带后缀的文件
  matcher: ['/((?!api|_next|_vercel|.*\\..*).*)']
};
