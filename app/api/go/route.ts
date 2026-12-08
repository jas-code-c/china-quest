import { NextResponse, type NextRequest } from 'next/server';
import {
  getFlightUrl,
  getHotelUrl,
  getKlookUrl,
  getTrainUrl,
  getTripToursUrl,
  getWelcomePickupsUrl
} from '@/lib/affiliates';

export const dynamic = 'force-dynamic';

const ALLOWED_HOSTS = new Set([
  'joinchinaquest.com',
  'www.joinchinaquest.com',
  'localhost',
  '127.0.0.1'
]);

/** 明显机器 UA：这些请求一律不给真实联盟 URL */
const BOT_UA = /bot|spider|crawl|slurp|ahrefs|semrush|facebookexternalhit|twitterbot|linkedinbot|whatsapp|telegrambot|python|curl|wget|httpclient|go-http-client|phantomjs/i;

function allowedReferer(req: NextRequest): boolean {
  const raw = req.headers.get('referer');
  if (!raw) return false;
  try {
    const host = new URL(raw).hostname.toLowerCase();
    if (ALLOWED_HOSTS.has(host)) return true;
    // Railway 预览域名放行，正式域名由上面白名单覆盖
    return host.endsWith('.up.railway.app') || host.endsWith('.railway.app');
  } catch {
    return false;
  }
}

function buildRealUrl(target: string, item: string, from: string): string | null {
  const clean = String(item || '').trim().slice(0, 200);
  const cleanFrom = String(from || '').trim().slice(0, 200);
  switch (target) {
    case 'hotel':
      return getHotelUrl(clean);
    case 'flight':
      return getFlightUrl(clean);
    case 'train':
      return getTrainUrl(clean, cleanFrom);
    case 'tripTours':
      return getTripToursUrl(clean);
    case 'klook':
      return getKlookUrl(clean);
    case 'welcome':
      return getWelcomePickupsUrl(clean);
    default:
      return null;
  }
}

/** GET /api/go?target=klook&item=Tiananmen%20Square
 *  只在服务端拼真实联盟地址并 302；客户端 HTML/JS 永远不出现真实域名。
 */
export async function GET(req: NextRequest) {
  const ua = req.headers.get('user-agent') || '';
  if (BOT_UA.test(ua)) {
    return new NextResponse('Forbidden', {
      status: 403,
      headers: { 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex, nofollow' }
    });
  }
  if (!allowedReferer(req)) {
    return new NextResponse('Forbidden', {
      status: 403,
      headers: { 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex, nofollow' }
    });
  }

  const params = req.nextUrl.searchParams;
  const target = String(params.get('target') || '');
  const item = String(params.get('item') || '');
  const from = String(params.get('from') || '');
  const realUrl = buildRealUrl(target, item, from);
  if (!realUrl) {
    return new NextResponse('Bad Request', {
      status: 400,
      headers: { 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex, nofollow' }
    });
  }

  const res = NextResponse.redirect(realUrl, 302);
  res.headers.set('Cache-Control', 'no-store, no-cache, must-revalidate');
  res.headers.set('X-Robots-Tag', 'noindex, nofollow');
  res.headers.set('Referrer-Policy', 'no-referrer');
  return res;
}
