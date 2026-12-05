import { NextRequest, NextResponse } from 'next/server';
import { getWeather, weatherLang } from '@/lib/qweather';

/**
 * GET /api/weather?location=<和风LocationID>&lang=<locale>
 *
 * 纯粹的 API 转发：不做数据库缓存，只靠两层缓存省钱 ——
 *   1) 下游 fetch 带 `next: { revalidate: 21600 }`（见 lib/qweather.ts），同一城市 6 小时内不重复回源；
 *   2) 本响应带 `s-maxage=21600`，Vercel 边缘节点直接命中，连函数都不用执行。
 */
// 路由级 revalidate：兼作 handler 内 fetch 的默认缓存周期（与 lib/qweather 的 21600 一致）。
// 注意：真正让「连函数都不执行」的是下面的响应头 Cache-Control（Vercel 边缘缓存），
// 本路由读取 searchParams 属动态处理器，revalidate 不会把它变成静态页。
export const revalidate = 21600;

const CACHE_CONTROL = 'public, s-maxage=21600, stale-while-revalidate=86400';

export async function GET(req: NextRequest) {
  const loc = req.nextUrl.searchParams.get('location');
  const rawLang = req.nextUrl.searchParams.get('lang') || 'en';
  // 和风只支持 zh/en/ja/ko/fr/de/es/ru/ar/pt/it/th/vi/tr；id / ms / nl 等回退 en，防止接口报错
  const lang = weatherLang(rawLang);

  // —— 请求来源日志 + 反爬：搜索引擎会疯狂爬 17 语种页面，必须拦在和风之外 ——
  const ua = req.headers.get('user-agent') || '';
  const referer = req.headers.get('referer') || '';
  const isBot = /bot|spider|crawl|slurp|bingpreview|googlebot|baiduspider|yandex/i.test(ua);
  console.log('[weather] hit', {
    loc,
    lang: rawLang,
    isBot,
    ua: ua.slice(0, 90),
    referer: referer.slice(0, 90)
  });

  if (!loc) {
    return NextResponse.json({ ok: false, error: 'missing location' }, { status: 400 });
  }

  // 爬虫：allowFetch=false → 只复用本实例内存缓存，未命中由下方发兜底，绝不调用和风
  const res = await getWeather(loc, { allowFetch: !isBot });

  if (!res.ok) {
    // 爬虫冷命中：返回无害兜底（☁️ --°）。no-store 防止污染边缘缓存、误伤真实用户
    if (isBot) {
      return NextResponse.json(
        { ok: true, today: { text: '', type: 'cloudy' }, daily: [] },
        { headers: { 'Cache-Control': 'no-store' } }
      );
    }
    // 详细报文已由 lib/qweather 输出，这里只补一行带参数的摘要
    console.error('[qweather] 天气获取失败：', res.error || '', `(location=${loc}, lang=${rawLang}→${lang})`);
    // 失败不缓存，避免把一次网络抖动钉在边缘节点上 12 小时
    return NextResponse.json(res, { status: 502, headers: { 'Cache-Control': 'no-store' } });
  }

  return NextResponse.json(res, { headers: { 'Cache-Control': CACHE_CONTROL } });
}
