import { NextRequest, NextResponse } from 'next/server';
import { getMessages } from 'next-intl/server';
import { locales } from '@/lib/locales';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

/** 首页 hydration 后补齐全量词库：避免客户端跳详情页时沿用精简字典导致 MISSING_MESSAGE */
export async function GET(req: NextRequest) {
  const locale = req.nextUrl.searchParams.get('locale') || '';
  if (!locales.includes(locale as any)) {
    return NextResponse.json({ error: 'BAD_LOCALE' }, { status: 400 });
  }
  const messages = await getMessages({ locale });
  return NextResponse.json(messages, {
    headers: { 'Cache-Control': 'public, s-maxage=86400, stale-while-revalidate=604800' }
  });
}
