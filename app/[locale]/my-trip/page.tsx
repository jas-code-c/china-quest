import { stableTextCompare } from '@/lib/sort-utils';
import type { Metadata } from 'next';
import { getMessages } from 'next-intl/server';
import routes from '@/data/routes';
import i18n from '@/utils/i18n';
import { locales } from '@/lib/locales';
import { SITE_NAME } from '@/lib/site';
import MyTripClient from '@/components/MyTripClient';
import type { CityOption } from '@/components/CitySelector';

export async function generateMetadata({ params }: { params: { locale: string } }): Promise<Metadata> {
  const locale = locales.includes(params.locale as any) ? params.locale : 'en';
  const messages = (await getMessages({ locale })) as Record<string, string>;
  const title = String(messages.mytrip_title ?? 'My Itinerary');

  return {
    // 标题里带品牌，从搜索结果 / 分享面板看才知道出自哪个站
    title: `${title} | ${SITE_NAME}`,
    description: String(messages.mytrip_sub ?? ''),
    alternates: { canonical: `/${locale}/my-trip` },
    robots: { index: false } // 个人化页面，不需要被搜索引擎收录
  };
}

export default function MyTripPage({ params }: { params: { locale: string } }) {
  const lang = i18n.normalize(params.locale);

  // 只下发城市索引（含搜索字段与地域分组），POI 明细等选中城市后按需拉取
  const all = routes.getAllRoutes(lang as any, []) as any[];
  const cities: CityOption[] = all
    .map((r) => ({
      id: r.id,
      city: String(r.city),
      cityZh: String(i18n.t('zh', r.cityKey)),
      cityEn: String(i18n.t('en', r.cityKey)),
      // cityId 本身即拼音，bj 例外补 beijing 别名
      pinyin: r.cityId === 'bj' ? 'beijing' : String(r.cityId || r.id),
      region: String(r.region || '')
    }))
    .sort((a, b) => stableTextCompare(a.city, b.city));

  return <MyTripClient cities={cities} />;
}
