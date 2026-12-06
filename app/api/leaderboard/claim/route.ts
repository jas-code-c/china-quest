import { NextResponse } from 'next/server';
import { claimAnonymousRank } from '@/lib/anon-score-store';

/** POST /api/leaderboard/claim —— 登录后认领匿名最高分（Math.max 合并，不回退） */
export async function POST(request: Request) {
  try {
    const body = await request.json();
    const uuid = String(body?.anonymousUuid || '').trim();
    const userId = String(body?.userId || '').trim();
    if (!uuid || !userId || uuid.length > 80 || userId.length > 128) {
      return NextResponse.json({ ok: false, error: 'invalid payload' }, { status: 400 });
    }
    const info = await claimAnonymousRank(uuid, userId);
    return NextResponse.json(
      { ok: true, ...(info || {}) },
      { headers: { 'Cache-Control': 'no-store' } }
    );
  } catch {
    return NextResponse.json({ ok: false }, { status: 400 });
  }
}
