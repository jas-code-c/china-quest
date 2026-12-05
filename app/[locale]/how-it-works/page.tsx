import type { Metadata } from 'next';
import Link from 'next/link';
import { getMessages } from 'next-intl/server';
import i18n from '@/utils/i18n';
import { locales } from '@/lib/locales';
import { OG_IMAGE, OG_LOCALE, SITE_NAME } from '@/lib/site';
import { fillStats } from '@/lib/site-stats';
import GuideFigure, { type GuideHotspot, type GuideInset, type GuideTap } from '@/components/GuideFigure';
import GuideFadeIn from '@/components/GuideFadeIn';

export async function generateMetadata({ params }: { params: { locale: string } }): Promise<Metadata> {
  const locale = locales.includes(params.locale as any) ? params.locale : 'en';
  const messages = (await getMessages({ locale })) as Record<string, string>;
  const pick = (k: string) => fillStats(String(messages[k] ?? ''));
  const languages: Record<string, string> = { 'x-default': '/en/how-it-works' };
  for (const l of locales) languages[l] = `/${l}/how-it-works`;

  return {
    title: `${pick('hiw_title')} | ${SITE_NAME}`,
    description: pick('hiw_sub'),
    alternates: { canonical: `/${locale}/how-it-works`, languages },
    openGraph: {
      type: 'article',
      siteName: SITE_NAME,
      title: `${pick('hiw_title')} | ${SITE_NAME}`,
      description: pick('hiw_sub'),
      url: `/${locale}/how-it-works`,
      locale: OG_LOCALE[locale] || 'en_US',
      images: [OG_IMAGE]
    },
    twitter: {
      card: 'summary_large_image',
      title: `${pick('hiw_title')} | ${SITE_NAME}`,
      description: pick('hiw_sub'),
      images: [OG_IMAGE.url]
    }
  };
}

interface Media {
  src: string;
  alt: string;
  width: number;
  height: number;
  hotspots?: GuideHotspot[];
  insets?: GuideInset[];
  tap?: GuideTap;
}

interface Module {
  step: string;
  title: string;
  desc: string;
  media: Media[];
  bullets: Array<{ n?: number; key: string }>;
  labels?: string[];
}

function Bullet({ n, children }: { n?: number; children: React.ReactNode }) {
  return (
    <li className="flex gap-2.5 text-[13px] leading-relaxed text-gray-600">
      <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#D4A843] text-[10px] font-bold text-white shadow-sm">
        {n ?? '•'}
      </span>
      <span>{children}</span>
    </li>
  );
}

export default async function HowItWorksPage({ params }: { params: { locale: string } }) {
  const locale = i18n.normalize(params.locale);
  const messages = (await getMessages({ locale })) as Record<string, string>;
  // 文案里的 {cities}/{routes} 在这里注入真实数量（城市数取自 data/cities.js）
  const t = (k: string) => fillStats(String(messages[k] ?? ''));

  const modules: Module[] = [
    {
      step: 'hiw_step1',
      title: 'hiw_m1_title',
      desc: 'hiw_m1_desc',
      media: [
        {
          src: '/guide/home-split.jpg',
          alt: 'China Quest home page with filters on the left and China map on the right',
          width: 1440,
          height: 900,
          hotspots: [
            { n: 1, x: 11, y: 21, w: 25, h: 20 },
            { n: 2, x: 55, y: 48, w: 20, h: 22 }
          ],
          insets: [
            { src: '/guide/poi-card.jpg', alt: 'Attraction details with Wikipedia and Baidu Baike links', x: 1.5, y: 66, w: 30, n: 4, width: 720, height: 450 }
          ]
        },
        {
          src: '/guide/weather-context.jpg',
          alt: 'Route detail page header showing where the 7-day weather card sits',
          width: 1440,
          height: 420,
          hotspots: [{ n: 3, x: 58, y: 18, w: 21, h: 18 }],
          insets: [
            {
              src: '/guide/coffee-block.jpg',
              alt: 'Specialty coffee shops section on a route page: answer summary, shop cards and View on Map buttons',
              x: 68,
              y: 30,
              w: 27,
              n: 5,
              width: 788,
              height: 387
            }
          ]
        }
      ],
      bullets: [
        { n: 1, key: 'hiw_m1_b1' },
        { n: 2, key: 'hiw_m1_map' },
        { n: 3, key: 'hiw_m1_b2' },
        { n: 4, key: 'hiw_m1_b3' },
        { n: 5, key: 'hiw_m1_coffee' }
      ]
    },
    {
      step: 'hiw_step2',
      title: 'hiw_m2_title',
      desc: 'hiw_m2_desc',
      media: [
        {
          src: '/guide/plan-trip.jpg',
          alt: 'Plan My Trip modal with city search, AI planning and classic routes',
          width: 1440,
          height: 900,
          hotspots: [
            { n: 2, x: 35, y: 42, w: 31, h: 50 },
            { n: 2, x: 42, y: 88, w: 18, h: 7 }
          ],
          insets: [
            { src: '/guide/cta-crop.jpg', alt: 'Plan My Trip button on the home page', x: 1.5, y: 60, w: 27, n: 1, width: 380, height: 180 }
          ]
        },
        {
          src: '/guide/checklist-crop.jpg',
          alt: 'Trip checklist with hotels, tickets and visa prep',
          width: 1300,
          height: 470,
          hotspots: [{ n: 3, x: 3, y: 44, w: 94, h: 53 }]
        }
      ],
      bullets: [
        { n: 1, key: 'hiw_m2_b1' },
        { n: 2, key: 'hiw_m2_b2' },
        { n: 3, key: 'hiw_m2_b3' },
        { key: 'hiw_m2_b4' }
      ]
    },
    {
      step: 'hiw_step3',
      title: 'hiw_m3_title',
      desc: 'hiw_m3_desc',
      media: [
        {
          src: '/guide/detail-checkin.jpg',
          alt: 'Route detail page with check-in circles beside each place',
          width: 1440,
          height: 900,
          hotspots: [{ n: 1, x: 64, y: 16, w: 14, h: 9 }],
          tap: { x: 62, y: 12 }
        },
        {
          src: '/guide/profile.jpg',
          alt: 'Profile page with progress bar and four-dimension radar chart',
          width: 1440,
          height: 900,
          hotspots: [
            { n: 2, x: 6, y: 35, w: 44, h: 12 },
            { n: 2, x: 6, y: 53, w: 44, h: 42 }
          ]
        },
        {
          // 打卡 Tab 的手风琴：同一张图里先看到 Tab（步骤 3 的入口），再看到展开的城市卡与打卡圈
          src: '/guide/stamps-accordion-v2.jpg',
          alt: 'Check-in & Stamps tab with the Beijing card expanded, listing attractions and food with check-in circles',
          width: 1440,
          height: 900,
          hotspots: [
            // ① 顶部「打卡与足迹」Tab：告诉用户先点这里
            { n: 3, x: 20.1, y: 14.1, w: 18.2, h: 3.6 },
            // ② 同编号 3：城市卡片整条，点它展开/收起
            { n: 3, x: 1.4, y: 50, w: 37.2, h: 7.1 },
            // 条目右侧的打卡圆圈（未打卡态显示「点击打卡」）
            { n: 4, x: 30.5, y: 75.9, w: 7.2, h: 3.4 }
          ]
        },
        {
          // 右侧「打卡记录」抽屉：按时间倒序
          src: '/guide/records-drawer.jpg',
          alt: 'Check-in Records drawer sliding in from the right, listing every check-in newest first',
          width: 1440,
          height: 900,
          hotspots: [{ n: 5, x: 72.2, y: 7.6, w: 27.8, h: 26 }]
        }
      ],
      bullets: [
        { n: 1, key: 'hiw_m3_b1' },
        { n: 2, key: 'hiw_m3_b2' },
        // 2026-11：打卡面板重做后补的三条交互说明（手风琴 / 双入口 / 打卡记录抽屉）
        { n: 3, key: 'hiw_m3_b3' },
        { n: 4, key: 'hiw_m3_b4' },
        { n: 5, key: 'hiw_m3_b5' }
      ]
    },
    {
      step: 'hiw_step4',
      title: 'hiw_m4_title',
      desc: 'hiw_m4_desc',
      media: [
        {
          src: '/guide/header-actions.jpg',
          alt: 'Header with Leaderboard and Sign In buttons',
          width: 1120,
          height: 360,
          hotspots: [
            { n: 2, x: 24, y: 31, w: 12, h: 25 },
            { n: 1, x: 54.5, y: 31, w: 10.5, h: 25 }
          ]
        }
      ],
      bullets: [
        { n: 1, key: 'hiw_m4_b1' },
        { n: 2, key: 'hiw_m4_b2' }
      ],
      labels: ['hiw_m4_k1', 'hiw_m4_k2', 'hiw_m4_k3']
    }
  ];

  return (
    <article className="mx-auto max-w-6xl px-4 pb-28 pt-10 sm:py-16">
      <div className="mx-auto max-w-3xl">
        <Link
          href={`/${locale}`}
          className="inline-flex items-center gap-1.5 text-[12.5px] font-medium text-[#8A6A2F] transition hover:text-glaze focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-glaze/30"
        >
          <span className="rtl:rotate-180" aria-hidden="true">
            ←
          </span>
          {t('web_back')}
        </Link>
      </div>

      <header className="mx-auto mt-5 max-w-3xl text-center">
        <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-glaze/70">{t('hiw_eyebrow')}</p>
        <h1 className="mt-3 font-serif-cn text-[30px] font-semibold leading-tight text-ink sm:text-[42px]">
          {t('hiw_title')}
        </h1>
        <p className="mx-auto mt-4 max-w-2xl text-[14px] leading-relaxed text-gray-500 sm:text-[15px]">
          {t('hiw_sub')}
        </p>
        <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
          <Link
            href={`/${locale}`}
            className="rounded-xl bg-glaze px-6 py-3 text-sm font-semibold text-white shadow-[0_8px_22px_rgba(43,91,132,0.28)] transition hover:bg-glaze-dark"
          >
            {t('hiw_cta')}
          </Link>
          <Link
            href={`/${locale}/faq`}
            className="rounded-xl border border-glaze/30 px-6 py-3 text-sm font-semibold text-glaze transition hover:bg-glaze/5"
          >
            FAQ
          </Link>
        </div>
      </header>

      <div className="mt-16 flex flex-col gap-20 sm:gap-24">
        {modules.map((m, i) => {
          const flip = i % 2 === 1;
          return (
            <section key={m.title} className="grid items-start gap-8 lg:grid-cols-2 lg:gap-16">
              <div className={flip ? 'lg:order-2' : ''}>
                <div className="flex flex-col gap-3">
                  {m.media.map((media, mi) => (
                    <GuideFigure
                      key={media.src}
                      src={media.src}
                      alt={media.alt}
                      width={media.width}
                      height={media.height}
                      hotspots={media.hotspots}
                      insets={media.insets}
                      tap={media.tap}
                      priority={i === 0 && mi === 0}
                    />
                  ))}
                </div>
                {m.labels ? (
                  <div className="mt-3 grid grid-cols-3 gap-2 rounded-2xl bg-[#10263A] p-2.5 text-center">
                    {m.labels.map((k) => (
                      <span key={k} className="rounded-xl bg-white/[0.07] px-1 py-2 text-[10.5px] font-medium text-white/75">
                        {t(k)}
                      </span>
                    ))}
                  </div>
                ) : null}
              </div>

              <GuideFadeIn
                className={
                  (flip ? 'lg:order-1 ' : '') + 'lg:sticky lg:top-24 lg:self-start'
                }
              >
                <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#B58A2C]">{t(m.step)}</p>
                <h2 className="mt-2 font-serif-cn text-[25px] font-semibold leading-tight text-ink sm:text-[30px]">
                  {t(m.title)}
                </h2>
                <p className="mt-3 text-[13.5px] leading-relaxed text-gray-600">{t(m.desc)}</p>
                <ul className="mt-4 flex flex-col gap-2.5">
                  {m.bullets.map((b) => (
                    <Bullet key={b.key} n={b.n}>
                      {t(b.key)}
                    </Bullet>
                  ))}
                </ul>
              </GuideFadeIn>
            </section>
          );
        })}
      </div>

      {/* Module 5：行前准备 —— 告诉用户本站不止行程规划，还有深度行前指南 */}
      <section className="mt-20 rounded-3xl border border-glaze/15 bg-white p-6 shadow-sm sm:p-8">
        <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#B58A2C]">05</p>
        <h2 className="mt-2 font-serif-cn text-[23px] font-semibold leading-tight text-ink sm:text-[28px]">
          {t('hiw_prepare_title')}
        </h2>
        <p className="mt-3 max-w-2xl text-[13.5px] leading-relaxed text-gray-600">{t('hiw_prepare_desc')}</p>

        <div className="mt-5 flex flex-wrap gap-2.5">
          <Link
            href={`/${locale}/faq`}
            className="inline-flex items-center gap-1.5 rounded-full bg-glaze px-5 py-2.5 text-[13px] font-semibold text-white transition hover:bg-glaze-dark"
          >
            {t('nav_travel_guides')}
            <span aria-hidden="true">→</span>
          </Link>
          <Link
            href={`/${locale}/hotel-guide`}
            className="inline-flex items-center gap-1.5 rounded-full border border-glaze/40 px-5 py-2.5 text-[13px] font-semibold text-glaze transition hover:bg-glaze hover:text-white"
          >
            {t('guides_hotels')}
            <span aria-hidden="true">→</span>
          </Link>
          <Link
            href={`/${locale}/shopping-guide`}
            className="inline-flex items-center gap-1.5 rounded-full border border-glaze/40 px-5 py-2.5 text-[13px] font-semibold text-glaze transition hover:bg-glaze hover:text-white"
          >
            {t('guides_shopping')}
            <span aria-hidden="true">→</span>
          </Link>
        </div>
      </section>

      <section className="mt-20 rounded-3xl bg-[#FBF7EC] px-6 py-12 text-center ring-1 ring-[#EAE0C9] sm:px-10">
        <h2 className="font-serif-cn text-[24px] font-semibold text-ink sm:text-[30px]">{t('hiw_footer_title')}</h2>
        <p className="mx-auto mt-2 max-w-xl text-[13.5px] leading-relaxed text-gray-500">{t('hiw_footer_desc')}</p>
        <Link
          href={`/${locale}`}
          className="mt-6 inline-block rounded-xl bg-glaze px-6 py-3 text-sm font-semibold text-white shadow-[0_8px_22px_rgba(43,91,132,0.28)] transition hover:bg-glaze-dark"
        >
          {t('hiw_footer_cta')}
        </Link>
        <div className="mt-3 flex justify-center">
          <Link
            href={`/${locale}`}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#C9B27C]/50 px-4 py-2 text-[12px] font-semibold text-[#8A6A2F] transition hover:border-glaze/40 hover:text-glaze"
          >
            <span className="rtl:rotate-180" aria-hidden="true">
              ←
            </span>
            {t('hiw_back_home')}
          </Link>
        </div>
        <p className="mt-5 text-[10.5px] leading-relaxed text-gray-400">{t('aff_note')}</p>
      </section>
    </article>
  );
}
