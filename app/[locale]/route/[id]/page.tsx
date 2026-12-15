import fs from 'node:fs';
import path from 'node:path';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { getMessages } from 'next-intl/server';
import routes from '@/data/routes';
import i18n from '@/utils/i18n';
import { coordOfCity } from '@/data/cities';
import { locales } from '@/lib/locales';
import { OG_IMAGE, OG_LOCALE, SITE_NAME, SITE_URL, metaDescription } from '@/lib/site';
import { fillStats } from '@/lib/site-stats';
import RouteDetailClient from '@/components/RouteDetailClient';
import type { Route, RouteItem } from '@/components/types';
import type { CityGalleryItem } from '@/components/CityVisualGallery';
import { toSeed } from '@/lib/route-seed';

/** 最近城市：用经纬度欧氏距离排序即可，只用于内链推荐，不做地理计算展示 */
/** 静态三联画：三张 clean 竖图齐全才返回，否则返回空数组让画廊整块隐藏 */
const CITY_GALLERY_THEMES: CityGalleryItem[] = [
  { src: '', labelKey: 'pref_nature' },
  { src: '', labelKey: 'pref_food' },
  { src: '', labelKey: 'pref_culture' }
];
function cityGalleryOf(cityId: string): CityGalleryItem[] {
  const dir = path.join(process.cwd(), 'public', 'images', 'cities');
  const suffixes = ['nature', 'food', 'culture'] as const;
  const items: CityGalleryItem[] = [];
  for (let i = 0; i < suffixes.length; i++) {
    const file = path.join(dir, `${cityId}-${suffixes[i]}-clean.jpg`);
    if (!fs.existsSync(file)) return [];
    const version = Math.round(fs.statSync(file).mtimeMs);
    items.push({
      src: `/images/cities/${cityId}-${suffixes[i]}-clean.jpg?v=${version}`,
      labelKey: CITY_GALLERY_THEMES[i].labelKey
    });
  }
  return items;
}

function nearestRouteIds(currentId: string, lang: string, coord: [number, number], limit = 5): string[] {
  const all = routes.getAllRoutes(lang as any, []) as Route[];
  return all
    .filter((r) => r.id !== currentId)
    .map((r) => {
      const c = coordOfCity(r.cityId) as [number, number] | null;
      return c ? { id: r.id, d: Math.hypot(c[0] - coord[0], c[1] - coord[1]) } : null;
    })
    .filter((x): x is { id: string; d: number } => Boolean(x))
    .sort((a, b) => a.d - b.d)
    .slice(0, limit)
    .map((x) => x.id);
}


/**
 * 路线详情页的 SEO：全量城市 × 17 语种，标题 = 城市 + 核心卖点 + 天数，
 * 描述带城市名前缀（压到 155 字以内），并给出 17 语种互链 + 分享卡。
 */
// 城市路线内容按天随数据版本更新，无需实时：预渲染后由 CDN 缓存 24h，
// 避免 110 城 × 17 语种的每次请求都回源渲染（Fast Origin Transfer 主要来源）。
export const revalidate = 86400;

/** 土耳其/印尼市场词：所有城市路线页统一补本地高频词，避免只覆盖少数 seo_<id> 城市 */
function withMarketPhrase(title: string, locale: string): string {
  const brand = `| ${SITE_NAME}`;
  const add = (phrase: string) => {
    if (title.toLowerCase().includes(phrase.toLowerCase())) return title;
    return title.endsWith(brand)
      ? `${title.slice(0, -brand.length).trim()} | ${phrase} | ${SITE_NAME}`
      : `${title} | ${phrase} | ${SITE_NAME}`;
  };
  if (locale === 'tr') return add('Çin Turu');
  if (locale === 'id') return add('Rute China');
  return title;
}

/** 110 城 × 17 语种全部预渲染，配合 revalidate 走 ISR；否则动态段仍会 no-store 回源 */
export function generateStaticParams() {
  const all = routes.getAllRoutes('en', []) as Route[];
  return locales.flatMap((locale) => all.map((r) => ({ locale, id: r.id })));
}
export async function generateMetadata({
  params
}: {
  params: { locale: string; id: string };
}): Promise<Metadata> {
  const locale = locales.includes(params.locale as any) ? params.locale : 'en';
  const lang = i18n.normalize(params.locale);
  const route = routes.getRouteById(params.id, lang, []) as Route | null;
  if (!route) return {};

  // 重点城市用 17 语 SEO 覆盖（seo_<id>_title/desc）；其余城市回退到「路线名 + 天数」。
  // getMessages() 原生取值不走 next-intl 插值，{cities}/{routes} 占位符必须手动 fillStats()
  // （与 layout 的 seo_home_desc 同一口径；规模数字唯一来源 lib/site-stats.ts，文案不写死）。
  const messages = (await getMessages({ locale })) as Record<string, string>;
  const seoTitle = fillStats(String(messages[`seo_${params.id}_title`] ?? '').trim());
  const seoDesc = fillStats(String(messages[`seo_${params.id}_desc`] ?? '').trim());
  const baseTitle =
    seoTitle || `${route.name} · ${i18n.fmt(lang, 'route_days', { n: route.days })} | ${SITE_NAME}`;
  const title = withMarketPhrase(baseTitle, locale);
  const description =
    seoDesc ||
    metaDescription(route.desc ? `${route.city}: ${route.desc}` : `${route.name} — ${route.city}`);
  const languages: Record<string, string> = { 'x-default': `/en/route/${params.id}` };
  for (const l of locales) languages[l] = `/${l}/route/${params.id}`;

  // 分享图走站内代理 /api/og/<cityId>：上游取不到城市实景时自动落回品牌图，
  // 抓取端不会因为第三方图床挂了而拿到空白卡片
  // 代理出的图固定 1200×630，尺寸如实声明，各端不再自行猜测
  const ogImage = route.cityId
    ? { url: `/api/og/${route.cityId}`, width: 1200, height: 630, alt: `${route.name} — ${SITE_NAME}` }
    : OG_IMAGE;

  return {
    title,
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
      title,
      description,
      images: [ogImage]
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: [ogImage.url]
    }
  };
}

export default async function RoutePage({ params }: { params: { locale: string; id: string } }) {
  const lang = i18n.normalize(params.locale);
  const route = routes.getRouteById(params.id, lang, []) as Route | null;
  if (!route) notFound();

  // 静态经纬度：直接从 data/cities.js 预置坐标读取（[lat, lng]），
  // 不再运行时请求和风 GeoAPI —— 坐标本就是静态数据，SSR 每页白跑一次 GeoAPI 纯属浪费。
  const coord = coordOfCity(route.cityId) as [number, number] | null;
  const nearby = coord ? nearestRouteIds(route.id, lang, coord) : [];
  const gallery = cityGalleryOf(route.cityId || route.id);

  // Klook 搜索必须用英文名（法语/日语的 POI 名在 Klook 站内基本搜不到）。
  // 在服务端一次性查好「key → 英文名」随 props 下发，避免把 17 份词库塞进客户端。
  const enNames: Record<string, string> = {};
  const enRoute = routes.getRouteById(params.id, 'en', []) as Route | null;
  const collect = (items: RouteItem[]) => {
    for (const it of items) if (it.key && it.name) enNames[it.key] = it.name;
  };
  if (enRoute?.hasDayPlan && enRoute.daysPlan) {
    enRoute.daysPlan.forEach((d) => d.slots.forEach((s) => collect(s.items)));
  } else {
    enRoute?.groups.forEach((g) => collect(g.items));
  }

  // 结构化数据：让 Google 识别这是旅游目的地，争取搜索结果富文本卡片。
  // < 统一转义成 \u003c，防止路线简介里出现 </script> 打断脚本标签。
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'TouristDestination',
    name: route.city || route.name,
    description: route.desc || `${route.name} — ${route.city}`,
    url: `${SITE_URL}/${params.locale}/route/${params.id}`,
    image: route.cityId ? [`${SITE_URL}/api/og/${route.cityId}`] : [`${SITE_URL}/og.png`],
    address: {
      '@type': 'PostalAddress',
      addressLocality: route.city || route.name,
      addressCountry: 'CN'
    },
    ...(coord
      ? {
          geo: {
            '@type': 'GeoCoordinates',
            latitude: coord[0],
            longitude: coord[1]
          }
        }
      : {})
  };

  // 特色咖啡馆结构化数据：CafeOrCoffeeShop（每家一条，@graph 聚合），
  // 供 Google 富文本与 AI 引擎识别「某城市值得去的本地咖啡馆」。
  // 与上面 TouristDestination 并列输出，同样把 < 转义成 \u003c。
  const coffeeSpots = route.coffeeSpots || [];
  const coffeeJsonLd =
    coffeeSpots.length > 0
      ? {
          '@context': 'https://schema.org',
          '@graph': coffeeSpots.map((spot) => ({
            '@type': 'CafeOrCoffeeShop',
            name: spot.name,
            ...(spot.desc ? { description: spot.desc } : {}),
            address: {
              '@type': 'PostalAddress',
              addressLocality: route.city || route.name,
              addressCountry: 'CN'
            },
            geo: {
              '@type': 'GeoCoordinates',
              latitude: spot.lat,
              longitude: spot.lng
            },
            ...(route.cityId
              ? { image: [`${SITE_URL}/api/og/${route.cityId}`] }
              : {}),
            url: spot.amapUrl
          }))
        }
      : null;

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c') }}
      />
      {coffeeJsonLd ? (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(coffeeJsonLd).replace(/</g, '\\u003c') }}
        />
      ) : null}
      <RouteDetailClient
        route={route}
        coord={coord}
        locale={params.locale}
        tripSeed={toSeed(route)}
        enNames={enNames}
        enCity={enRoute?.city || route.city}
        nearby={nearby}
        gallery={gallery}
      />
    </>
  );
}
