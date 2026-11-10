import type { Metadata } from 'next';
import { getMessages } from 'next-intl/server';
import routes from '@/data/routes';
import { computeLevelStats } from '@/lib/level';
import { locales } from '@/lib/locales';
import { SITE_NAME } from '@/lib/site';
import ProfileClient from '@/components/ProfileClient';

// 个人中心：静态统计（各维总数与阈值、每城条目数）在服务端按 routes 算好，
// 打卡进度在客户端从 localStorage / CloudBase 读取 —— 避免把 170KB 路线数据打进客户端 bundle。

/** 个人页是登录后的私有视图，不收录，但标题仍要清楚（分享面板/标签页会显示） */
export async function generateMetadata({ params }: { params: { locale: string } }): Promise<Metadata> {
  const locale = locales.includes(params.locale as any) ? params.locale : 'en';
  const messages = (await getMessages({ locale })) as Record<string, string>;

  return {
    title: `${String(messages.profile_my_profile ?? 'My Profile')} | ${SITE_NAME}`,
    description: String(messages.app_tagline ?? ''),
    alternates: { canonical: `/${locale}/profile` },
    robots: { index: false }
  };
}

/** 城市元信息：地图弹窗要显示「城市名 + 该城共几个条目」 */
export interface CityMeta {
  /** 城市短名的语言包 key（route_<id>_city），客户端用 t() 取当前语言名 */
  labelKey: string;
  /** 该城市全部条目数（打卡进度分母） */
  total: number;
}

export default function ProfilePage({ params }: { params: { locale: string } }) {
  const plannable = routes.getPlannableRoutes();
  const stats = computeLevelStats(plannable);

  // 100 城 → { nameKey, total }，体积很小（100 条），随页面直达客户端
  const cityMeta: Record<string, CityMeta> = {};
  plannable.forEach((r: any) => {
    const id = r.cityId || r.id;
    if (!id) return;
    cityMeta[id] = {
      labelKey: r.cityKey || `route_${id}_city`,
      total: Array.isArray(r.items) ? r.items.length : 0
    };
  });

  return <ProfileClient stats={stats} cityMeta={cityMeta} locale={params.locale} />;
}
