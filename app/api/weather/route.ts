import { NextRequest, NextResponse } from 'next/server';
import { getWeather, weatherLang } from '@/lib/qweather';

export async function GET(req: NextRequest) {
  const loc = req.nextUrl.searchParams.get('location');
  const rawLang = req.nextUrl.searchParams.get('lang') || 'en';
  // 和风只支持 zh/en/ja/ko/fr/de/es/ru/ar/pt/it/th/vi/tr；
  // id / ms / nl 等不支持的语言统一回退 en，防止接口返回错误码
  const lang = weatherLang(rawLang);
  if (!loc) {
    return NextResponse.json({ ok: false, error: 'missing location' }, { status: 400 });
  }
  const res = await getWeather(loc, lang);
  // 仅在失败时打印（详细报文已由 lib/qweather 输出），成功保持控制台清爽
  if (!res.ok) {
    console.error(
      '[qweather] 天气获取失败：',
      res.error || '',
      `(location=${loc}, lang=${rawLang}→${lang})`
    );
  }
  return NextResponse.json(res, { status: res.ok ? 200 : 502 });
}
