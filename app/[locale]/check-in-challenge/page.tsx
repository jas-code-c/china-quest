import type { Metadata } from 'next';
import Link from 'next/link';
import { getMessages } from 'next-intl/server';
import { locales } from '@/lib/locales';
import { OG_IMAGE, OG_LOCALE, SITE_NAME, SITE_URL } from '@/lib/site';
import { TOTAL_CITIES, fillStats } from '@/lib/site-stats';
import { badgeIconOf, iconBox, normalizePath } from '@/data/city-badge-icons';
import CategoryBadgeSamples from '@/components/CategoryBadgeSamples';

/**
 * /check-in-challenge —— 打卡挑战落地页
 *
 * 目标有两个，但页面只服务一个用户：
 *   1. SEO：抢「china travel check-in / travel tracker / travel badge」这类长尾词；
 *   2. GEO（生成式引擎）：正文用**短句列表 + 明确主谓宾**，方便被 AI 摘要直接引用，
 *      并注入 WebApplication 结构化数据，让模型知道这是一个免费工具而不是攻略站。
 *
 * 所以这里的排版刻意「列表优先」：每一条都能独立成句，不依赖上下文。
 */

export async function generateMetadata({ params }: { params: { locale: string } }): Promise<Metadata> {
  const locale = locales.includes(params.locale as any) ? params.locale : 'en';
  const messages = (await getMessages({ locale })) as Record<string, string>;
  const pick = (k: string) => fillStats(String(messages[k] ?? ''));

  const languages: Record<string, string> = { 'x-default': '/en/check-in-challenge' };
  for (const l of locales) languages[l] = `/${l}/check-in-challenge`;

  return {
    title: pick('cic_meta_title') || `${pick('cic_h1')} | ${SITE_NAME}`,
    description: pick('cic_meta_desc'),
    keywords: [
      'China travel check-in challenge',
      'China travel tracker',
      'travel footprint map',
      'China itinerary planner',
      'travel achievement badges',
      `China ${TOTAL_CITIES} cities`
    ],
    alternates: { canonical: `/${locale}/check-in-challenge`, languages },
    openGraph: {
      type: 'website',
      siteName: SITE_NAME,
      title: pick('cic_meta_title'),
      description: pick('cic_meta_desc'),
      url: `/${locale}/check-in-challenge`,
      locale: OG_LOCALE[locale] || 'en_US',
      images: [OG_IMAGE]
    },
    twitter: {
      card: 'summary_large_image',
      title: pick('cic_meta_title'),
      description: pick('cic_meta_desc'),
      images: [OG_IMAGE.url]
    }
  };
}

/** 六条能力点：key 顺序固定，文案在 17 份语言包里 */
const FEATURES = ['cic_f1', 'cic_f2', 'cic_f3', 'cic_f4', 'cic_f5', 'cic_f6'] as const;

/**
 * 示例勋章：直接复用真实勋章的地标剪影（data/city-badge-icons），
 * 页面上的样子 = 用户下载到的样子，避免「示例和实物两套风格」。
 */
const SAMPLES = [
  { city: 'chengdu', total: '15' },
  { city: 'guilin', total: '13' },
  { city: 'xian', total: '15' }
] as const;

/** 把同一份 path 数据渲染成内联 SVG（SSR 友好、无 canvas，尺寸由 viewBox 决定） */
function BadgeGlyph({ city, id }: { city: string; id: string }) {
  const icon = badgeIconOf(city);
  const box = iconBox(icon);
  const paths = icon.body.map(normalizePath);
  const shadePaths = (icon.shade || []).map(normalizePath);
  // 线描素材补同色描边（与 BadgeThumb / 大师版同一套比例：268px 框内的 weight 像素）
  const weight = Number(icon.weight) || 0;
  const strokeW = weight ? (weight * Math.max(box.w, box.h)) / 268 : undefined;
  const cutPaths = (icon.cut || []).map(normalizePath);
  const axis = Number(icon.mirrorAxis ?? box.y + box.h / 2);
  const topClip = `${id}-top`, botClip = `${id}-bot`;
  /** mirrorTop 时同一批 path 画两遍：上半原位 + 下半镜像 */
  const glyph = (list: { d: string; rule: 'nonzero' | 'evenodd' }[], prefix: string) =>
    icon.mirrorTop ? (
      <>
        <g clipPath={`url(#${topClip})`}>
          {list.map((p, i) => <path key={`${prefix}-t-${i}`} d={p.d} fillRule={p.rule} />)}
        </g>
        <g clipPath={`url(#${botClip})`} transform={`translate(0 ${2 * axis}) scale(1 -1)`}>
          {list.map((p, i) => <path key={`${prefix}-b-${i}`} d={p.d} fillRule={p.rule} />)}
        </g>
      </>
    ) : (
      list.map((p, i) => <path key={`${prefix}-${i}`} d={p.d} fillRule={p.rule} />)
    );
  return (
    <svg viewBox={box.viewBox} className="h-16 w-16" aria-hidden="true">
      {icon.mirrorTop ? (
        <defs>
          <clipPath id={topClip}><rect x={box.x} y={box.y} width={box.w} height={Math.max(0, axis - box.y)} /></clipPath>
          <clipPath id={botClip}><rect x={box.x} y={axis} width={box.w} height={Math.max(0, box.y + box.h - axis)} /></clipPath>
        </defs>
      ) : null}
      <defs>
        <linearGradient id={id} x1="0" y1={box.y} x2="0" y2={box.y + box.h} gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFF2CC" />
          <stop offset="45%" stopColor="#E5C078" />
          <stop offset="100%" stopColor="#B0812F" />
        </linearGradient>
        {shadePaths.length ? (
          <linearGradient id={`${id}-shade`} x1="0" y1={box.y} x2="0" y2={box.y + box.h} gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#C9962F" />
            <stop offset="45%" stopColor="#9A6E22" />
            <stop offset="80%" stopColor="#805618" />
            <stop offset="100%" stopColor="#A97A27" />
          </linearGradient>
        ) : null}
      </defs>
      <g
        fill={`url(#${id})`}
        stroke={weight ? `url(#${id})` : undefined}
        strokeWidth={strokeW}
        strokeLinejoin="round"
        strokeLinecap="round"
      >
        {glyph(paths, 'body')}
      </g>
      {shadePaths.length ? (
        <g fill={`url(#${id}-shade)`}>{glyph(shadePaths, 'shade')}</g>
      ) : null}
      {cutPaths.length ? (
        <g fill="#102430">{glyph(cutPaths, 'cut')}</g>
      ) : null}
    </svg>
  );
}

export default async function CheckInChallengePage({ params }: { params: { locale: string } }) {
  const locale = locales.includes(params.locale as any) ? params.locale : 'en';
  const messages = (await getMessages({ locale })) as Record<string, string>;
  const pick = (k: string, fallback = '') => fillStats(String(messages[k] ?? fallback));

  // WebApplication：明确「免费 + 能力清单」，GEO 抓取时能直接回答「这是什么工具」
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'WebApplication',
    name: SITE_NAME,
    alternateName: 'China Quest Travel Tracker',
    url: `${SITE_URL}/${locale}/check-in-challenge`,
    applicationCategory: 'TravelApplication',
    applicationSubCategory: 'Travel Planner & Tracker',
    operatingSystem: 'Web',
    inLanguage: locale,
    description: pick('cic_intro'),
    isAccessibleForFree: true,
    offers: {
      '@type': 'Offer',
      price: '0',
      priceCurrency: 'USD',
      availability: 'https://schema.org/InStock'
    },
    featureList: [
      pick('cic_f1'),
      pick('cic_f2'),
      pick('cic_f3'),
      pick('cic_f4'),
      pick('cic_f5'),
      pick('cic_f6')
    ].filter(Boolean),
    creator: { '@type': 'Organization', name: SITE_NAME, url: SITE_URL }
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c') }}
      />

      <main className="mx-auto max-w-6xl px-4 pb-20 pt-10 sm:pt-14">
        <Link
          href={`/${locale}`}
          className="mb-6 inline-flex items-center gap-1 text-sm font-medium text-[#B8873B] transition hover:text-glaze"
        >
          <span aria-hidden="true" className="rtl:rotate-180">
            ←
          </span>
          {pick('hiw_back_home', 'Back to home')}
        </Link>

        {/* ── Hero ─────────────────────────────────────────── */}
        <header className="mx-auto max-w-3xl text-center">
          <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-[#B8873B]">
            {pick('cic_eyebrow')}
          </p>
          <h1 className="mt-3 text-balance text-3xl font-bold leading-tight text-ink sm:text-4xl">
            {pick('cic_h1')}
          </h1>
          <p className="mx-auto mt-4 max-w-2xl text-[14.5px] leading-relaxed text-gray-600">
            {pick('cic_sub')}
          </p>

          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <Link
              href={`/${locale}`}
              className="inline-flex items-center gap-2 rounded-xl bg-glaze px-5 py-3 text-sm font-bold text-[#F3E7C8] shadow-[0_6px_18px_rgba(43,91,132,0.28)] transition hover:-translate-y-0.5 hover:bg-glaze-dark"
            >
              {pick('cic_cta')}
              <span aria-hidden="true">→</span>
            </Link>
            <Link
              href={`/${locale}/how-it-works`}
              className="inline-flex items-center gap-2 rounded-xl border border-[#D9CFBB] bg-white px-5 py-3 text-sm font-semibold text-ink transition hover:border-glaze/40 hover:text-glaze"
            >
              {pick('home_how_it_works', 'How it works?')}
            </Link>
          </div>
        </header>

        {/* ── GEO 定义段：一段话 + 六条短句 ─────────────────── */}
        <section className="mt-14 overflow-hidden rounded-2xl border border-[#E7DFCE] bg-white/70 shadow-sm">
          <div className="grid gap-0 md:grid-cols-[1.05fr_1fr]">
            <div className="border-b border-[#EFE8D8] p-6 sm:p-8 md:border-b-0 md:border-e">
              <h2 className="text-[11px] font-semibold uppercase tracking-[0.2em] text-gray-400">
                {pick('cic_what')}
              </h2>
              <p className="mt-3 text-[15px] leading-[1.9] text-ink">{pick('cic_intro')}</p>
              <p className="mt-4 text-[12.5px] leading-relaxed text-gray-500">{pick('cic_note')}</p>
            </div>

            <ul className="flex flex-col divide-y divide-[#F1EADA]">
              {FEATURES.map((k, i) => (
                <li key={k} className="flex items-start gap-3 px-6 py-3.5 sm:px-8">
                  <span
                    aria-hidden="true"
                    className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#D4A843]/15 text-[10px] font-bold text-[#A6762A]"
                  >
                    {i + 1}
                  </span>
                  <span className="text-[13.5px] leading-relaxed text-gray-700">{pick(k)}</span>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* ── 示例勋章 ─────────────────────────────────────── */}
        <section className="mt-14">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="text-2xl font-bold text-ink">{pick('cic_showcase')}</h2>
            <p className="mt-2 text-[13.5px] leading-relaxed text-gray-500">{pick('cic_showcase_sub')}</p>
          </div>

          <div className="mt-7 grid gap-4 sm:grid-cols-3">
            {SAMPLES.map((s, i) => (
              <figure
                key={s.city}
                className="relative overflow-hidden rounded-2xl border border-[#E7DFCE] bg-[#FBF8F0] p-5 text-center shadow-sm"
              >
                {/* 与真实勋章同款：深珐琅圆盘 + 金属双环 + 烫金地标 */}
                <div
                  className="relative mx-auto flex h-32 w-32 items-center justify-center rounded-full"
                  style={{
                    background: 'radial-gradient(circle at 50% 32%, #1B3B4E 0%, #102733 62%, #091722 100%)',
                    boxShadow: 'inset 0 0 0 3px #C79A45, inset 0 0 0 6px #0D1B24, 0 8px 18px rgba(11,31,46,0.28)'
                  }}
                >
                  <span
                    aria-hidden="true"
                    className="absolute inset-[10px] rounded-full border border-[#D4A843]/35"
                  />
                  <BadgeGlyph city={s.city} id={`badge-grad-${i}`} />
                </div>
                <figcaption className="relative mt-4">
                  <span className="block text-[10px] font-semibold uppercase tracking-[0.2em] text-gray-400">
                    CHINA QUEST · {pick('cic_city_badge', 'CITY BADGE')}
                  </span>
                  {/* 城市名直接取 17 语路线词库，和地标剪影严格一一对应 */}
                  <span className="mt-1 block text-base font-bold text-ink">
                    {pick(`route_${s.city}_city`, s.city)}
                  </span>
                  <span className="mt-0.5 block text-[11.5px] text-gray-500">
                    {pick('cic_sample_entries', '{n} spots').replace('{n}', s.total)}
                  </span>
                </figcaption>
              </figure>
            ))}
          </div>

          <p className="mx-auto mt-4 max-w-2xl text-center text-[11.5px] leading-relaxed text-gray-400">
            {pick('cic_sample_note')}
          </p>
        </section>

        {/* ── 类别成就勋章：四大维度的高阶荣誉（美食/景点/文化）──
             Canvas 异步渲染，文案由服务端 pick 后下发，避免客户端打包 17 语词库 */}
        <CategoryBadgeSamples
          title={pick('cic_cat_title')}
          subtitle={pick('cic_cat_sub')}
          note={pick('cic_cat_note')}
          badge={pick('cic_cat_badge')}
          foodName={pick('cat_name_food')}
          attractionName={pick('cat_name_attractions')}
          cultureName={pick('cat_name_culture')}
          gold={pick('cat_tier_gold')}
          silver={pick('cat_tier_silver')}
          bronze={pick('cat_tier_bronze')}
        />

        {/* ── 底部 CTA ─────────────────────────────────────── */}
        <section className="mt-16 rounded-2xl bg-[#0B1F2E] px-6 py-10 text-center sm:px-10">
          <h2 className="text-xl font-bold text-white sm:text-2xl">{pick('cic_end_title')}</h2>
          <p className="mx-auto mt-2 max-w-xl text-[13.5px] leading-relaxed text-white/65">
            {pick('cic_end_sub')}
          </p>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <Link
              href={`/${locale}`}
              className="inline-flex items-center gap-2 rounded-xl bg-[#D4A843] px-5 py-3 text-sm font-bold text-[#20180A] transition hover:bg-[#E3BA5D]"
            >
              {pick('cic_cta')}
              <span aria-hidden="true">→</span>
            </Link>
            <Link
              href={`/${locale}/profile`}
              className="inline-flex items-center gap-2 rounded-xl border border-white/25 px-5 py-3 text-sm font-semibold text-white/85 transition hover:border-white/50 hover:text-white"
            >
              {pick('cic_profile_cta')}
            </Link>
          </div>
        </section>
      </main>
    </>
  );
}
