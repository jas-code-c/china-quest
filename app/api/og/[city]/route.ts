import { NextResponse } from 'next/server';
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import sharp from 'sharp';
import { CITY_IMAGES } from '@/lib/city-images';
import { SITE_URL } from '@/lib/site';

/**
 * /api/og/[city] —— 路线页分享图（城市实景 · 裁切为 1200×630）
 *
 * 为什么要自己出图，而不是把 Wikimedia 地址写进 og:image：
 *   1) 抓取端（WhatsApp / X / Facebook）不保证能连上第三方图床，图挂了卡片就是空白；
 *   2) 图床一旦换域名（2026-11 的 thumb.wikimedia.org 就整站不可达），全站分享图一起失效；
 *   3) 站内域名能做超时控制 —— 上游 8s 不响应就换品牌图，抓取端不会一直干等；
 *   4) 原图是 16:9、动辄 520KB+，裁成 1.9:1 并压到 ~120KB，各端都按预期显示、也够快。
 *
 * 成功 → 1200×630 JPEG；城市没配图 / 上游失败 / 解码失败 → public/og.png（品牌图）。
 * 两种结果都带长缓存，CDN 命中后不再回源。
 */

const OK_CACHE = 'public, max-age=86400, s-maxage=86400, stale-while-revalidate=604800, immutable';
const FALLBACK_CACHE = 'public, max-age=300, s-maxage=600';
const UA = 'ChinaQuestBot/1.0 (+https://joinchinaquest.com; og image)';

const OG_WIDTH = 1200;
const OG_HEIGHT = 630;

// sharp 依赖 libvips，必须 Node runtime（不能跑在 edge）
export const runtime = 'nodejs';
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
      const input = Buffer.from(await res.arrayBuffer());
      // fit:cover = 等比放大到铺满再居中裁掉多余部分，不变形
      const out = await sharp(input)
        .resize(OG_WIDTH, OG_HEIGHT, { fit: 'cover', position: 'centre' })
        .jpeg({ quality: 82, mozjpeg: true })
        .toBuffer();
      return new NextResponse(out, {
        headers: {
          'Content-Type': 'image/jpeg',
          'Content-Length': String(out.byteLength),
          'Cache-Control': OK_CACHE
        }
      });
    }
  } catch {
    // 超时 / DNS 失败 / 图片解码失败：一律落到品牌图
  }

  return brandCard(FALLBACK_CACHE);
}
