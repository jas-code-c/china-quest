import type { MetadataRoute } from 'next';
import routes from '@/data/routes';
import { locales } from '@/lib/locales';
import { SITE_URL } from '@/lib/site';

/**
 * sitemap.xml：首页 / FAQ / 排行榜 / 100 条路线 × 17 语种。
 * 每条都带 hreflang 互链（x-default 指向英文），Google 抓一份即可收录全语种。
 * 个人行程 / 分享页 / 个人中心是私有内容，不在此列。
 */
export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = new Date();
  const ids = (routes.getAllRoutes('en', []) as Array<{ id: string }>).map((r) => r.id);

  /** 同一条内容在 17 个语种下的绝对地址（含 x-default） */
  const languagesOf = (suffix: string): Record<string, string> => ({
    'x-default': `${SITE_URL}/en${suffix}`,
    ...Object.fromEntries(locales.map((l) => [l, `${SITE_URL}/${l}${suffix}`]))
  });

  const entries: MetadataRoute.Sitemap = [];
  const add = (
    suffix: string,
    priority: number,
    changeFrequency: 'daily' | 'weekly' | 'monthly'
  ) => {
    const languages = languagesOf(suffix);
    for (const locale of locales) {
      entries.push({
        url: `${SITE_URL}/${locale}${suffix}`,
        lastModified,
        changeFrequency,
        priority,
        alternates: { languages }
      });
    }
  };

  add('', 1, 'daily'); // 首页
  add('/faq', 0.7, 'monthly');
  add('/leaderboard', 0.6, 'daily');
  for (const id of ids) add(`/route/${id}`, 0.8, 'weekly');

  return entries;
}
