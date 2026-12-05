import { NextRequest } from 'next/server';
import routes from '@/data/routes';
import i18n from '@/utils/i18n';
import { toSeed } from '@/lib/route-seed';
import type { Route } from '@/components/types';

export const runtime = 'nodejs';
// 依赖 locale（标题随语种变），不能静态化；但结果本身是常量，用 CDN 缓存兜住
export const dynamic = 'force-dynamic';

/**
 * GET /api/route-seed?routeId=chengdu&locale=zh
 *
 * 首页「规划我的行程」弹窗点击经典路线时，按需取这条路线的精简种子。
 * 为什么不随首页下发：全量路线 seed ≈ 45KB RSC，而多数用户只会点其中一两条；
 * 详情页仍然在服务端直接算好随 props 下发（首屏可点即用）。
 */
export async function GET(req: NextRequest) {
  const url = new URL(req.url);
  const routeId = url.searchParams.get('routeId') || '';
  const locale = url.searchParams.get('locale') || 'en';

  if (!routeId) return Response.json({ error: 'BAD_REQUEST' }, { status: 400 });

  const lang = i18n.normalize(locale);
  let route: Route | null = null;
  try {
    route = routes.getRouteById(routeId, lang, []) as Route | null;
  } catch {
    return Response.json({ error: 'DATA' }, { status: 500 });
  }
  if (!route) return Response.json({ error: 'NOT_FOUND' }, { status: 404 });

  return Response.json(
    { seed: toSeed(route) },
    {
      headers: {
        // 路线内容是静态的；一天缓存 + 一周 stale 足够，语种维度已体现在 query 里
        'Cache-Control': 'public, s-maxage=86400, stale-while-revalidate=604800'
      }
    }
  );
}
