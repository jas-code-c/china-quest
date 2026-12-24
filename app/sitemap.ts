import type { MetadataRoute } from 'next';
import routes from '@/data/routes';
import { locales } from '@/lib/locales';
import { SITE_URL } from '@/lib/site';

/** 每小时 ISR 一次：lastModified 跟着重新生成，而不是永不变死的构建时间 */
export const revalidate = 3600;

/**
 * sitemap.xml：首页 / FAQ / 排行榜 / 110 条路线 × 17 语种。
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
  // 打卡挑战落地页：SEO/GEO 的主力长尾，优先级仅次于首页
  add('/check-in-challenge', 0.9, 'weekly');
  add('/how-it-works', 0.7, 'monthly');
  add('/faq', 0.7, 'monthly');
  // 酒店选择指南：SEO/GEO 长尾落地页（foreigners friendly hotels China 等）
  add('/hotel-guide', 0.7, 'monthly');
  // 购物指南：SEO/GEO 长尾落地页（best places to buy clothes in China 等）
  add('/shopping-guide', 0.7, 'monthly');
  // 3 周冬季路线：英文 pillar 内容簇，暂不做 17 语翻译，只提交英文 canonical
  entries.push({
    url: `${SITE_URL}/en/guide/3-weeks-china-winter-itinerary`,
    lastModified,
    changeFrequency: 'weekly',
    priority: 0.85,
    alternates: { languages: { 'x-default': `${SITE_URL}/en/guide/3-weeks-china-winter-itinerary` } }
  });

  // January 支柱页：承接 “China in January / weather / costs” 上游搜索，互链 3 周路线
  entries.push({
    url: `${SITE_URL}/en/guide/china-in-january`,
    lastModified,
    changeFrequency: 'weekly',
    priority: 0.8,
    alternates: { languages: { 'x-default': `${SITE_URL}/en/guide/china-in-january` } }
  });

  // 预算支柱页：承接 “China travel budget 2026 / daily cost” 搜索，附 PDF lead magnet
  entries.push({
    url: `${SITE_URL}/en/guide/china-travel-budget-2026`,
    lastModified,
    changeFrequency: 'weekly',
    priority: 0.8,
    alternates: { languages: { 'x-default': `${SITE_URL}/en/guide/china-travel-budget-2026` } }
  });
  // China Spring Festival 2027 seasonal page: English-only, canonical /en (old Christmas page 301s here)
  entries.push({
    url: `${SITE_URL}/en/guide/china-spring-festival-2027`,
    lastModified,
    changeFrequency: 'weekly',
    priority: 0.85,
    alternates: { languages: { 'x-default': `${SITE_URL}/en/guide/china-spring-festival-2027` } }
  });
  // China Winter Travel 2026/27: English-only pillar, canonical /en, never localised
  entries.push({
    url: `${SITE_URL}/en/guide/china-winter-travel`,
    lastModified,
    changeFrequency: 'weekly',
    priority: 0.85,
    alternates: { languages: { 'x-default': `${SITE_URL}/en/guide/china-winter-travel` } }
  });
  add('/leaderboard', 0.6, 'daily');
  // 法务页：优先级低，但必须可被发现（联盟审核 + GDPR/CCPA 合规）
  add('/privacy', 0.3, 'monthly');
  add('/terms', 0.3, 'monthly');
  for (const id of ids) add(`/route/${id}`, 0.8, 'weekly');

  return entries;
}
