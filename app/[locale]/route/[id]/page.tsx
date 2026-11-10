import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import routes from '@/data/routes';
import i18n from '@/utils/i18n';
import { geoLookup } from '@/lib/qweather';
import { locales } from '@/lib/locales';
import { OG_IMAGE, OG_LOCALE, SITE_NAME, metaDescription } from '@/lib/site';
import RouteDetailClient from '@/components/RouteDetailClient';
import type { Route } from '@/components/types';
import type { RouteSeed, Slot } from '@/lib/my-trips';

const SLOTS: Slot[] = ['morning', 'noon', 'afternoon', 'evening'];

/**
 * 路线详情页的 SEO：100 城 × 17 语种，标题用「路线名 | China Quest」，
 * 描述取路线自带简介（压到 155 字以内），并给出 17 语种互链 + 分享卡。
 */
export async function generateMetadata({
  params
}: {
  params: { locale: string; id: string };
}): Promise<Metadata> {
  const locale = locales.includes(params.locale as any) ? params.locale : 'en';
  const lang = i18n.normalize(params.locale);
  const route = routes.getRouteById(params.id, lang, []) as Route | null;
  if (!route) return {};

  const description = metaDescription(route.desc || `${route.name} — ${route.city}`);
  const languages: Record<string, string> = { 'x-default': `/en/route/${params.id}` };
  for (const l of locales) languages[l] = `/${l}/route/${params.id}`;

  // 分享图走站内代理 /api/og/<cityId>：上游取不到城市实景时自动落回品牌图，
  // 抓取端不会因为第三方图床挂了而拿到空白卡片
  const ogImage = route.cityId
    ? { url: `/api/og/${route.cityId}`, alt: `${route.name} — ${SITE_NAME}` }
    : OG_IMAGE;

  return {
    title: `${route.name} | ${SITE_NAME}`,
    description,
    alternates: {
      canonical: `/${locale}/route/${params.id}`,
      languages
    },
    openGraph: {
      type: 'article',
      siteName: SITE_NAME,
      locale: OG_LOCALE[locale] || 'en_US',
      url: `/${locale}/route/${params.id}`,
      title: route.name,
      description,
      images: [ogImage]
    },
    twitter: {
      card: 'summary_large_image',
      title: route.name,
      description,
      images: [ogImage.url]
    }
  };
}

function asSlot(v: unknown): Slot | undefined {
  return typeof v === 'string' && (SLOTS as string[]).includes(v) ? (v as Slot) : undefined;
}

/**
 * 把官方路线压成「个人行程种子」：只保留 day / itemKey / slot。
 * 这样客户端不用碰 170KB 的路线数据，深拷贝也只发生在这份精简结构上。
 */
function toSeed(route: Route): RouteSeed {
  const byDay = new Map<number, Array<{ key: string; slot?: Slot }>>();

  // 有分时段计划：按 daysPlan 的顺序取，slot 用 slot.key（morning/noon/afternoon/evening）
  if (route.hasDayPlan && route.daysPlan?.length) {
    for (const d of route.daysPlan) {
      const list = byDay.get(d.day) || [];
      for (const slot of d.slots) {
        const s = asSlot(slot.key) || asSlot(slot.items[0]?.slot);
        for (const item of slot.items) {
          const key = item.itemKey || item.key;
          if (key) list.push({ key, ...(s ? { slot: s } : {}) });
        }
      }
      byDay.set(d.day, list);
    }
  }

  // 没有 daysPlan（按类型分组的路线）：用 item 自带 day / slot
  if (!byDay.size) {
    for (const g of route.groups) {
      for (const item of g.items) {
        const day = Number(item.day) || 1;
        const list = byDay.get(day) || [];
        const key = item.itemKey || item.key;
        const s = asSlot(item.slot);
        if (key) list.push({ key, ...(s ? { slot: s } : {}) });
        byDay.set(day, list);
      }
    }
  }

  return {
    routeId: route.id,
    title: route.name,
    cityId: route.cityId,
    days: [...byDay.entries()]
      .sort((a, b) => a[0] - b[0])
      .map(([day, items]) => ({ day, items }))
  };
}

export default async function RoutePage({ params }: { params: { locale: string; id: string } }) {
  const lang = i18n.normalize(params.locale);
  const route = routes.getRouteById(params.id, lang, []) as Route | null;
  if (!route) notFound();

  let coord: [number, number] | null = null;
  try {
    const zhCity = i18n.t('zh', route.cityKey);
    const g = await geoLookup(zhCity);
    if (g) coord = [g.lat, g.lon];
  } catch (e) {
    coord = null;
  }

  return <RouteDetailClient route={route} coord={coord} locale={params.locale} tripSeed={toSeed(route)} />;
}
