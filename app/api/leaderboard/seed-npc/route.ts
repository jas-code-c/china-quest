import { NextResponse } from 'next/server';
import { seedNpcRows, type PublicLeaderRow } from '@/lib/anon-score-store';

/** POST /api/leaderboard/seed-npc —— 一次性注入冷启动 NPC（幂等） */
export async function POST(request: Request) {
  try {
    const body = await request.json();
    const items: PublicLeaderRow[] = Array.isArray(body?.items) ? body.items.slice(0, 100) : [];
    if (!items.length) {
      return NextResponse.json({ ok: false, error: 'invalid payload' }, { status: 400 });
    }
    const result = await seedNpcRows(items, body?.replace === true);
    return NextResponse.json(
      result || { ok: false, inserted: 0, total: 0 },
      { headers: { 'Cache-Control': 'no-store' } }
    );
  } catch {
    return NextResponse.json({ ok: false }, { status: 400 });
  }
}
