import { NextRequest, NextResponse } from 'next/server';
import en from '@/messages/en.json';
import zh from '@/messages/zh.json';

/**
 * GET /api/en-names?keys=route_bj_city,route_bj_attr_1
 *
 * 联盟站（Klook / Trip.com）的站内搜索只认英文名，
 * 而客户端只拿到当前语种的词库 —— 所以把英文名单独做成一个只读接口。
 * 同时返回中文名（zhNames）：ItemModal 的百科 / 高德外链用中文名命中率更高。
 * 数据源是构建时打包进来的 en.json / zh.json，不查库、不变更，可以长缓存。
 */
const MAX_KEYS = 200;
const dict = en as Record<string, unknown>;
const zhDict = zh as Record<string, unknown>;

export function GET(req: NextRequest) {
  const raw = req.nextUrl.searchParams.get('keys') || '';
  const keys = raw
    .split(',')
    .map((k) => k.trim())
    .filter(Boolean)
    .slice(0, MAX_KEYS);

  const names: Record<string, string> = {};
  const zhNames: Record<string, string> = {};
  for (const k of keys) {
    const v = dict[k];
    if (typeof v === 'string' && v) names[k] = v;
    const z = zhDict[k];
    if (typeof z === 'string' && z) zhNames[k] = z;
  }

  return NextResponse.json(
    { names, zhNames },
    { headers: { 'Cache-Control': 'public, s-maxage=86400, stale-while-revalidate=604800' } }
  );
}
