import { NextRequest } from 'next/server';
import routes from '@/data/routes';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';
/** 与天气接口统一：CDN 缓存 6h，过期后 24h 内先回旧内容再后台刷新 */
const CACHE_CONTROL = 'public, s-maxage=21600, stale-while-revalidate=86400';

/**
 * GET /api/city-items?routeId=chengdu&locale=zh
 * 返回某城市的策展 POI（口袋区数据源）。
 * 只回必要字段，避免把 全量城市的数据一次性推给浏览器。
 */
export async function GET(req: NextRequest) {
  const url = new URL(req.url);
  const routeId = url.searchParams.get('routeId') || '';
  const locale = url.searchParams.get('locale') || 'en';

  if (!routeId) {
    return Response.json({ error: 'BAD_REQUEST' }, { status: 400 });
  }

  let list: any[] = [];
  try {
    list = routes.getAllRoutes(locale as any, []) as any[];
    if (!list.length) list = routes.getAllRoutes('en', []) as any[];
  } catch {
    return Response.json({ error: 'DATA' }, { status: 500 });
  }

  const r = list.find((x) => x.id === routeId);
  if (!r) return Response.json({ error: 'NOT_FOUND' }, { status: 404 });

  interface Item {
    key: string;
    name: string;
    type: string;
    group: string;
  }

  const items: Item[] = (r.groups || []).flatMap((g: any) =>
    (g.items || []).map((it: any) => ({
      key: it.key,
      name: it.name,
      type: it.type,
      group: g.title || it.group || ''
    }))
  );

  // 只回调用方真正读的 city + items：原来重复的 byType / days / routeId 已无消费者，
  // 单城响应体积直接减半（北京 2.9KB → 1.4KB）。
  return Response.json(
    { city: r.city, items },
    { headers: { 'Cache-Control': CACHE_CONTROL } }
  );
}
