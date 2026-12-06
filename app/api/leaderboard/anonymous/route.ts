import { NextResponse } from 'next/server';
import { reportAnonymousScore } from '@/lib/anon-score-store';

/** POST /api/leaderboard/anonymous —— 静默上报访客最高分（只存 uuid + score） */
export async function POST(request: Request) {
  try {
    const body = await request.json();
    const uuid = String(body?.uuid || '').trim();
    const score = Number(body?.score);
    if (!uuid || uuid.length > 80 || !Number.isFinite(score) || score < 0) {
      return NextResponse.json({ ok: false, error: 'invalid payload' }, { status: 400 });
    }
    const info = await reportAnonymousScore(uuid, score);
    return NextResponse.json(
      { ok: true, ...(info || {}) },
      { headers: { 'Cache-Control': 'no-store' } }
    );
  } catch {
    return NextResponse.json({ ok: false }, { status: 400 });
  }
}
