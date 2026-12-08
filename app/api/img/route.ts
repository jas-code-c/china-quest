import { NextRequest } from 'next/server';
import { imageOf } from '@/lib/city-images';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

/** 同城代理 Wikimedia 500px 缩略图：浏览器只访问本站 /api/img，Cloudflare 可长期缓存。 */
const CACHE_CONTROL = 'public, s-maxage=31536000, stale-while-revalidate=86400, immutable';

export async function GET(req: NextRequest) {
  const city = req.nextUrl.searchParams.get('city') || '';
  const remote = imageOf(city);
  if (!remote) return new Response('Not Found', { status: 404 });

  try {
    const upstream = await fetch(remote, {
      headers: { 'User-Agent': 'Mozilla/5.0 (compatible; ChinaQuest/1.0)' },
      cache: 'no-store',
      signal: AbortSignal.timeout(15000)
    });
    if (!upstream.ok) return new Response('Upstream error', { status: 502 });
    const buf = await upstream.arrayBuffer();
    return new Response(buf, {
      status: 200,
      headers: {
        'Content-Type': upstream.headers.get('content-type') || 'image/jpeg',
        'Cache-Control': CACHE_CONTROL,
        'X-Content-Type-Options': 'nosniff'
      }
    });
  } catch {
    return new Response('Upstream error', { status: 502 });
  }
}
