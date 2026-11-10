import { NextResponse } from 'next/server';
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { CITY_IMAGES } from '@/lib/city-images';
import { SITE_URL } from '@/lib/site';

/**
 * /api/og/[city] —— 路线页分享图代理
 *
 * 为什么要代理而不是直接把 Wikimedia 地址写进 og:image：
 *   1) 抓取端（WhatsApp / X / Facebook）不保证能连上第三方图床，图挂了卡片就是空白；
 *   2) 图床一旦换域名（2026-11 的 thumb.wikimedia.org 就整站不可达），全站分享图一起失效；
 *   3) 站内域名可以做超时控制 —— 上游 8s 不响应就换品牌图，抓取端不会一直干等。
 *
 * 上游成功 → 透传图片字节；上游失败 / 城市没有配图 → 返回 public/og.png（品牌图）。
 * 两种结果都带长缓存，CDN 命中后不再回源。
 */

const OK_CACHE = 'public, max-age=86400, s-maxage=604800, stale-while-revalidate=604800';
const FALLBACK_CACHE = 'public, max-age=300, s-maxage=600';
const UA = 'ChinaQuestBot/1.0 (+https://joinchinaquest.com; og image proxy)';

export const dynamic = 'force-dynamic';

async function brandCard(cacheControl: string) {
  try {
    const buf = await readFile(join(process.cwd(), 'public', 'og.png'));
    return new NextResponse(buf, {
      headers: { 'Content-Type': 'image/png', 'Cache-Control': cacheControl }
    });
  } catch {
    // 极端情况（public 没打进产物）退到静态资源，抓取端仍能拿到图
    return NextResponse.redirect(new URL('/og.png', SITE_URL), 302);
  }
}

export async function GET(_req: Request, { params }: { params: { city: string } }) {
  const src = CITY_IMAGES[params.city];
  if (!src) return brandCard(FALLBACK_CACHE);

  try {
    const res = await fetch(src, {
      signal: AbortSignal.timeout(8000),
      headers: { 'User-Agent': UA, Accept: 'image/*' },
      cache: 'no-store'
    });
    const type = res.headers.get('content-type') || '';
    if (res.ok && type.startsWith('image/')) {
      const buf = await res.arrayBuffer();
      return new NextResponse(buf, {
        headers: {
          'Content-Type': type,
          'Content-Length': String(buf.byteLength),
          'Cache-Control': OK_CACHE
        }
      });
    }
  } catch {
    // 超时 / DNS 失败 / TLS 失败：落到品牌图
  }

  return brandCard(FALLBACK_CACHE);
}
