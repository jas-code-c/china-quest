import { NextResponse } from 'next/server';
import { getAnonymousRank } from '@/lib/anon-score-store';

/** GET /api/leaderboard/percentile?score=XXX —— Top X% 与估算排名 */
export async function GET(request: Request) {
  const score = Number(new URL(request.url).searchParams.get('score'));
  if (!Number.isFinite(score) || score < 0) {
    return NextResponse.json({ ok: false, error: 'invalid score' }, { status: 400 });
  }
  const info = await getAnonymousRank(score);
  return NextResponse.json(
    { ok: true, ...(info || { percentile: 1, beat: 0, rank: 1, total: 1, score }) },
    { headers: { 'Cache-Control': 'no-store' } }
  );
}
