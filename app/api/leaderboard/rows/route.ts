import { NextResponse } from 'next/server';
import { fetchPublicLeaderboard } from '@/lib/anon-score-store';

export const dynamic = 'force-dynamic';

/** GET /api/leaderboard/rows —— 公开榜单（未登录可读，NPC + 真人，只含名字与分数） */
export async function GET() {
  const payload = await fetchPublicLeaderboard();
  return NextResponse.json(
    payload || { ok: false, rows: [], total: 0 },
    { headers: { 'Cache-Control': 'no-store' } }
  );
}
