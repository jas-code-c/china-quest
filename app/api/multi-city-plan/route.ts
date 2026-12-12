import { NextRequest, NextResponse } from 'next/server';
import {
  buildMultiCityPlan,
  MAX_CITY_COUNT,
  MAX_TRIP_DAYS,
  MIN_CITY_COUNT
} from '@/lib/multi-city';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

/** POST /api/multi-city-plan —— 多城贪心 TSP + 真实 POI 填充 + 城际交通节点 */
export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const cityIds = Array.isArray(body?.cityIds)
      ? body.cityIds.filter((x: unknown): x is string => typeof x === 'string' && x.length > 0)
      : [];
    const totalDays = Number(body?.totalDays);
    const locale = typeof body?.locale === 'string' ? body.locale : 'en';

    if (cityIds.length < MIN_CITY_COUNT || cityIds.length > MAX_CITY_COUNT) {
      return NextResponse.json({ error: 'CITY_COUNT' }, { status: 400 });
    }
    if (!Number.isFinite(totalDays) || totalDays < cityIds.length || totalDays > MAX_TRIP_DAYS) {
      return NextResponse.json({ error: 'DAYS' }, { status: 400 });
    }

    const result = buildMultiCityPlan({ cityIds, totalDays, locale });
    return NextResponse.json(result, { headers: { 'Cache-Control': 'no-store' } });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'PLAN_FAILED' },
      { status: 500 }
    );
  }
}
