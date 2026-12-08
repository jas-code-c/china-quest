import { NextResponse } from 'next/server';
import { fetchPublicLeaderboard } from '@/lib/anon-score-store';

export const dynamic = 'force-dynamic';

/** 榜单是准实时数据：内存缓存 15s + CDN 30s，避免每次首屏都回源云函数。 */
const TTL_MS = 15_000;
let cached: { payload: any; at: number } | null = null;

/** GET /api/leaderboard/rows —— 公开榜单（未登录可读，NPC + 真人，只含名字与分数） */
export async function GET() {
  const now = Date.now();
  if (cached && now - cached.at < TTL_MS) {
    return NextResponse.json(cached.payload, {
      headers: { 'Cache-Control': 'public, s-maxage=30, stale-while-revalidate=300' }
    });
  }
  const payload = (await fetchPublicLeaderboard()) || { ok: false, rows: [], total: 0 };
  cached = { payload, at: now };
  return NextResponse.json(payload, {
    headers: { 'Cache-Control': 'public, s-maxage=30, stale-while-revalidate=300' }
  });
}
