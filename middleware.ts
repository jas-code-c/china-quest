import { NextRequest, NextResponse } from 'next/server';
import createMiddleware from 'next-intl/middleware';
import { locales, defaultLocale, localePrefix } from './lib/locales';

/**
 * 语言协商（首访落地语言）
 *
 * 目标用户是来华外国游客，**任何无法明确匹配的浏览器语言都必须落到 en**，
 * 绝不能因为「语言相近」把用户导向非英文版本。
 *
 * next-intl 自带的匹配器是 `@formatjs/intl-localematcher` 的「最接近语言」算法：
 * 它会把 uk-UA / be-BY / kk-KZ 这类西里尔语种判给 ru（实测确实如此），
 * 而这三种语言都不在我们的 17 种里 —— 属于把用户导向了他看不懂的版本。
 *
 * 所以这里在调用 next-intl 之前，先把 Accept-Language **收紧成「主语言标签精确命中」**：
 *   · zh-CN / zh-TW / zh-Hant  → 保留（主标签 zh 受支持，交给 next-intl 归到 /zh）
 *   · pt-BR / es-419 / fr-CA   → 保留（同理）
 *   · uk / be / kk / hi / sv … → 丢弃
 *   · 全部被丢弃时删掉该请求头 → next-intl 直接回退 defaultLocale（en）
 *
 * 这样 `/` 的落点完全可预测：命中 17 种之一就用它，否则一定 /en。
 */

const SUPPORTED = new Set<string>(locales as readonly string[]);

const handleI18n = createMiddleware({
  locales,
  defaultLocale,
  localePrefix
});

/**
 * 历史/外部链接的城市别名 → 真实 route id。
 * 放在 middleware 最前面直接 301，能同时吃掉带尾斜杠的变体，
 * 不再出现「308 补斜杠 → 301 别名」这种两跳重定向链。
 */
const ROUTE_ALIASES: Record<string, string> = {
  // 已合并城市（GSC 9 条 404：shennongjia 17 语种中的 9 个）
  shennongjia: 'shiyan',
  // 旧英文城市 ID / 常见拼写 → 当前 data/routes.js 的真实 id
  beijing: 'bj',
  macao: 'macau',
  'hong-kong': 'hongkong',
  'xi-an': 'xian',
  'zhang-jia-jie': 'zhangjiajie',
  shangrila: 'xianggelila',
  'shangri-la': 'xianggelila',
  hohhot: 'huhehaote',
  harbin: 'haerbin',
  kashgar: 'kashi',
  lhasa: 'lasa'
};

/** 只保留主语言标签受支持的条目，保留原顺序与 q 值；一条都不剩时返回 null */
function strictAcceptLanguage(header: string | null): string | null {
  if (!header) return null;

  const kept: string[] = [];
  for (const part of header.split(',')) {
    const raw = part.trim();
    if (!raw) continue;

    const [tag, ...params] = raw.split(';');
    const base = tag.trim().toLowerCase().split('-')[0];
    // `*` 是「任意语言」，不构成明确偏好，丢弃
    if (!base || base === '*' || !SUPPORTED.has(base)) continue;

    kept.push([tag.trim(), ...params].join(';'));
  }

  return kept.length ? kept.join(',') : null;
}

/** 根路径的 307 是「按 Accept-Language 变化」的响应，必须声明 Vary，避免 CDN 把某个语种的跳转缓存给所有人 */
function tagVary(res: NextResponse): NextResponse {
  if (res.status === 307 || res.status === 308) {
    const prev = res.headers.get('vary');
    if (!prev) res.headers.set('vary', 'Accept-Language');
    else if (!/accept-language/i.test(prev)) res.headers.set('vary', `${prev}, Accept-Language`);
  }
  return res;
}

/**
 * next-intl 中间件会对所有本地化路径做一次同路径 rewrite，Next 因此把这些页面
 * 一律标成 `Cache-Control: no-store`，每次请求都回源（Fast Origin Transfer 暴涨）。
 * 对纯公开、无用户态的页面显式覆盖成 CDN 可缓存头：24h + 7 天 SWR。
 * 🔴 个人页（my-trip / profile / share / check-in-challenge）绝不在此列。
 */
const PUBLIC_PAGE_CACHE = 'public, s-maxage=86400, stale-while-revalidate=604800';
const PUBLIC_PAGE_PATH =
  /^\/[^/]+(?:\/(?:route\/[^/]+|hotel-guide|shopping-guide|faq|how-it-works|leaderboard|guide\/(?:china-spring-festival-2027|china-winter-travel)))?\/?$/;

function tagPublicCache(res: NextResponse, pathname: string): NextResponse {
  if (res.status === 200 && PUBLIC_PAGE_PATH.test(pathname)) {
    res.headers.set('Cache-Control', PUBLIC_PAGE_CACHE);
  }
  return res;
}

/** 首页 root document 需要裁剪词库；用内部 request header 告诉 layout，不暴露给浏览器 */
function withRouteFamily(req: NextRequest, headers?: Headers): NextRequest {
  const h = headers || new Headers(req.headers);
  const parts = req.nextUrl.pathname.split('/').filter(Boolean);
  h.set('x-route-family', parts.length === 1 && locales.includes(parts[0] as any) ? 'home' : 'other');
  return new NextRequest(req, { headers: h });
}

export default function middleware(req: NextRequest) {
  // ── 幽灵爬虫急救：在 i18n 与任何渲染之前直接挡掉 ──────────────────────────
  // 放行 Googlebot / bingbot（SEO 命脉）；其余 bot/spider/crawl/scan/semrush/ahrefs
  // 一律 403，绝不进 Next 渲染层、API 或图片优化器。
  const ua = req.headers.get('user-agent') || '';
  const isSearchEngine = /googlebot|bingbot/i.test(ua);
  const isBadBot = !isSearchEngine && /bot|spider|crawl|scan|semrush|ahrefs/i.test(ua);
  if (isBadBot) {
    return new NextResponse(null, {
      status: 403,
      headers: { 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex' }
    });
  }
  // API 不走 next-intl 的语言重写；爬虫在上面已被挡住，其余请求直接放行
  if (req.nextUrl.pathname.startsWith('/api/')) return NextResponse.next();

  // 尾斜杠 + 城市别名合成一次 301：/en/route/beijing/ → /en/route/bj
  // skipTrailingSlashRedirect 已关闭 Next 自带 308，避免两跳重定向链。
  const rawPath = req.nextUrl.pathname;
  const cleanPath = rawPath.length > 1 ? rawPath.replace(/\/+$/, '') : rawPath;

  // 旧圣诞专题页已下线：任意语种路径统一 301 到春节专题页（英文主 SEO 页），保留 query，避免 404。
  const retiredChristmas = cleanPath.match(/^\/([^/]+)\/guide\/christmas-in-china-2026$/);
  if (retiredChristmas && locales.includes(retiredChristmas[1] as any)) {
    const target = new URL(`/en/guide/china-spring-festival-2027${req.nextUrl.search}`, req.url);
    return NextResponse.redirect(target, 301);
  }

  // 仅 /en 有内容的季节专题页（春节、冬季总览）：其他语种路径 301 回英文主 SEO 页，避免 404/错误页。
  // 放在 next-intl 之前直接返回，保持 canonical 唯一且不产生重复内容。
  const enOnlyGuide = cleanPath.match(/^\/([^/]+)\/guide\/(china-spring-festival-2027|china-winter-travel)$/);
  if (enOnlyGuide && locales.includes(enOnlyGuide[1] as any) && enOnlyGuide[1] !== 'en') {
    const target = new URL(`/en/guide/${enOnlyGuide[2]}${req.nextUrl.search}`, req.url);
    return NextResponse.redirect(target, 301);
  }

  const alias = cleanPath.match(/^\/([^/]+)\/route\/([^/]+)$/);
  let redirectTo = rawPath !== cleanPath ? cleanPath : '';
  if (alias && locales.includes(alias[1] as any)) {
    const canonical = ROUTE_ALIASES[alias[2].toLowerCase()];
    if (canonical) redirectTo = `/${alias[1]}/route/${canonical}`;
  }
  if (redirectTo) {
    // 不要用 req.nextUrl.clone()：它可能保留尾斜杠标记，把 /bj 又补成 /bj/ 造成自循环
    const target = new URL(`${redirectTo}${req.nextUrl.search}`, req.url);
    return NextResponse.redirect(target, 301);
  }

  const original = req.headers.get('accept-language');
  const strict = strictAcceptLanguage(original);

  // 只有在「确实需要收紧」时才重建请求，正常英文/中文用户走零拷贝路径
  if (original && strict !== original) {
    const headers = new Headers(req.headers);
    if (strict) headers.set('accept-language', strict);
    else headers.delete('accept-language');
    return tagPublicCache(tagVary(handleI18n(withRouteFamily(req, headers))), req.nextUrl.pathname);
  }

  return tagPublicCache(tagVary(handleI18n(withRouteFamily(req))), req.nextUrl.pathname);
}

export const config = {
  // _next 静态资源与带后缀的文件仍跳过；api 现在也要过爬虫拦截（在 handler 之前直接 next()）
  matcher: ['/((?!_next|_vercel|.*\\..*).*)']
};
