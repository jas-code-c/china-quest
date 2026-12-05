import routes from '@/data/routes';
import provinceData from '@/data/provinces.js';
import { rankOf } from '@/data/city-rank.js';
import { calcScore } from '@/lib/level';
import i18n from '@/utils/i18n';
import HomeSplit from '@/components/HomeSplit';
import type { HomeCard, Route, StampItemIndex } from '@/components/types';

const pdata: any = provinceData;

/**
 * 首页：Map-First 分栏（左 40% 功能区 / 右 60% 地图）
 *
 * 数据全部在服务端算好再下发，但**只下发卡片需要的字段**（HomeCard）：
 *   完整 Route 单条约 8.9KB（含 15 个条目明细），全量路线 ≈ 700KB，全部塞进 RSC 会把首屏拖垮。
 *   瘦身后单条约 250B，全量路线 ≈ 25KB；条目明细留给详情页按需加载。
 *   首屏 12 张卡片仍由服务端直出，其余城市以 sr-only 内链形式附在列表末尾（SEO）。
 */
export default function Home({ params }: { params: { locale: string } }) {
  const lang = i18n.normalize(params.locale);

  // 打卡面板的精简条目索引：一次随 RSC 下发（约 74KB 原始 / 21KB gzip），
  // 取代原来点击城市才 fetch /api/city-items 的 110 次网络往返。
  const cityItems: StampItemIndex = {};
  const allRoutes = routes.getAllRoutes(lang, []) as Route[];
  const all: HomeCard[] = allRoutes.map((r) => ({
    id: r.id,
    city: r.city,
    cityId: r.cityId,
    region: r.region,
    province: r.province ?? null,
    name: r.name,
    daysText: r.daysText,
    tagText: r.tagText,
    difficulty: r.difficulty,
    total: r.total,
    // 综合分严格走 lib/level.ts 的唯一定义（城市×3 + 景点×1 + 美食×1.5 + 文化×2）。
    // 单城路线「城市数」= 1，所以是常数 3；虽然不改变排序，但必须与等级体系同口径，
    // 否则卡片分数和 /api/level-stats 的 maxScore 会对不上。
    score: calcScore({
      cities: 1,
      attractions: (r.groups || []).find((g) => g.type === 'attractions')?.items.length ?? 0,
      food: (r.groups || []).find((g) => g.type === 'food')?.items.length ?? 0,
      culture: (r.groups || []).find((g) => g.type === 'culture')?.items.length ?? 0
    }),
    /** Top rated 的编辑榜序号（榜外 999） */
    rank: rankOf(r.cityId || r.id),
    tags: r.tags || [],
    subTags: r.subTags || [],
    cityZh: i18n.t('zh', r.cityKey),
    cityEn: i18n.t('en', r.cityKey),
    pinyin: r.cityId === 'bj' ? 'beijing' : r.cityId
  }));

  for (const r of allRoutes) {
    cityItems[r.id] = (r.groups || []).flatMap((g) =>
      (g.items || []).map((it) => ({
        key: it.key,
        name: it.name,
        type: it.type,
        group: g.title || it.group || ''
      }))
    );
  }

  const prefs = routes.getPreferenceList().map((p: any) => ({
    code: p.code,
    label: i18n.t(lang, p.key),
    subs: p.subs.map((s: { code: string; key: string }) => ({ code: s.code, label: i18n.t(lang, s.key) }))
  }));

  const provincesByRegion: Record<string, string[]> = pdata.provincesByRegion();
  const regionGroups = (routes.REGION_ORDER as string[]).map((code) => ({
    code,
    label: i18n.t(lang, 'region_' + code),
    provinces: (provincesByRegion[code] || []).map((pcode: string) => ({
      code: pcode,
      label: i18n.t(lang, 'prov_' + pcode)
    }))
  }));

  return <HomeSplit locale={params.locale} routes={all} cityItems={cityItems} prefs={prefs} regionGroups={regionGroups} />;
}
