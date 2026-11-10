import { NextRequest } from 'next/server';
import routes from '@/data/routes';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

/**
 * GET /api/city-items?routeId=chengdu&locale=zh
 * 返回某城市的策展 POI（口袋区数据源）。
 * 只回必要字段，避免把 100 城的数据一次性推给浏览器。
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

  // 按类型分组，前端直接渲染，不用再算
  const byType: Record<string, Item[]> = {};
  for (const it of items) (byType[it.type] ||= []).push(it);

  return Response.json(
    { routeId: r.id, city: r.city, days: r.days, items, byType },
    { headers: { 'Cache-Control': 'public, max-age=300' } }
  );
}
