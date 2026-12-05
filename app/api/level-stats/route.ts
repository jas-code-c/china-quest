import { NextResponse } from 'next/server';
import routes from '@/data/routes';
import { computeLevelStats } from '@/lib/level';

/**
 * GET /api/level-stats —— 完整等级统计（随路线数据变化，构建期即可确定）
 * 评论区的等级徽章用它把 totalScore 映射成 Lv.N；
 * 全局升级监听器用它实时算四维档位，所以必须下发 totals / thresholds。
 * 只依赖本地 routes 数据，不访问数据库，因此可以长缓存。
 */
export function GET() {
  const stats = computeLevelStats(routes.getPlannableRoutes());
  return NextResponse.json(
    stats,
    { headers: { 'Cache-Control': 'public, s-maxage=86400, stale-while-revalidate=604800' } }
  );
}
