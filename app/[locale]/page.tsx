import routes from '@/data/routes';
import provinceData from '@/data/provinces.js';
import i18n from '@/utils/i18n';
import HomeClient from '@/components/HomeClient';
import type { Route } from '@/components/types';

const pdata: any = provinceData;

export default function Home({ params }: { params: { locale: string } }) {
  const lang = i18n.normalize(params.locale);

  // 为每条路线补充搜索字段：固定中文名 / 英文名 / 拼音（100 城本地即时过滤用）
  // pinyin：cityId 本身即拼音（bj 例外，补 beijing 别名）
  const all = (routes.getAllRoutes(lang, []) as Route[]).map((r) => ({
    ...r,
    cityZh: i18n.t('zh', r.cityKey),
    cityEn: i18n.t('en', r.cityKey),
    pinyin: r.cityId === 'bj' ? 'beijing' : r.cityId
  }));

  const prefs = routes.getPreferenceList().map((p: any) => ({
    code: p.code,
    label: i18n.t(lang, p.key),
    subs: p.subs.map((s: { code: string; key: string }) => ({ code: s.code, label: i18n.t(lang, s.key) }))
  }));

  // 七大区 → 省份（已翻译），供「探索地域」两级筛选
  const provincesByRegion: Record<string, string[]> = pdata.provincesByRegion();
  const regionGroups = (routes.REGION_ORDER as string[]).map((code) => ({
    code,
    label: i18n.t(lang, 'region_' + code),
    provinces: (provincesByRegion[code] || []).map((pcode: string) => ({
      code: pcode,
      label: i18n.t(lang, 'prov_' + pcode)
    }))
  }));

  return <HomeClient routes={all} prefs={prefs} regionGroups={regionGroups} locale={params.locale} />;
}
