import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Flame, Snowflake, Sparkles, Sun } from 'lucide-react';
import { SITE_URL } from '@/lib/site';
import FaqAccordion, { type FaqItem } from '@/components/FaqAccordion';
import { goHref } from '@/lib/affiliate-go';

const PATH = '/en/guide/china-winter-travel';
const TITLE = 'China Winter Travel Guide: Snow, Hot Springs & Warm Escapes (December–February)';
const DESCRIPTION =
  'Plan China in winter: snow and ice in Harbin, Beijing and Changbai Mountain, hot springs in Nanjing, Chongqing and Jilin, warm escapes in Sanya, Xiamen and Yunnan, Spring Festival travel tips, weather, itineraries and a free prefilled trip planner.';
const UPDATED = 'December 20, 2026';

const PLANNER = {
  snow7: '/en/my-trip?multi=1&cities=bj,haerbin,shanghai&days=7',
  snowCulture10: '/en/my-trip?multi=1&cities=bj,haerbin,xian,shanghai&days=10',
  warm12: '/en/my-trip?multi=1&cities=xiamen,sanya,kunming&days=12',
  foodWarm14: '/en/my-trip?multi=1&cities=chengdu,chongqing,kunming&days=14'
} as const;

const ANSWER_CAPSULE =
  'China in winter is not just freezing Harbin. You can chase snow and ice in Harbin, Beijing, and the northern mountains, soak in hot springs in Nanjing/Chongqing/Jilin, or escape to warm destinations like Sanya, Xiamen, and Yunnan. High-speed trains run normally, but Spring Festival (late Jan–Feb) requires booking ahead.';

export function generateStaticParams() {
  return [{ locale: 'en' }];
}

export const revalidate = 86400;
export const dynamicParams = false;

export async function generateMetadata({ params }: { params: { locale: string } }): Promise<Metadata> {
  if (params.locale !== 'en') return { robots: { index: false, follow: false } };
  return {
    title: `${TITLE} | China Quest`,
    description: DESCRIPTION,
    alternates: {
      canonical: `${SITE_URL}${PATH}`,
      languages: { 'x-default': `${SITE_URL}${PATH}`, en: `${SITE_URL}${PATH}` }
    },
    openGraph: {
      type: 'article',
      siteName: 'China Quest',
      title: TITLE,
      description: DESCRIPTION,
      url: `${SITE_URL}${PATH}`,
      images: [`${SITE_URL}/og.png`]
    }
  };
}

const WINTER_REGIONS = [
  {
    region: 'North China',
    cities: 'Beijing · Harbin · Xi’an · Changbai',
    feel: 'Dry, sunny and properly cold. Harbin and Changbai can drop below -20°C; Beijing is often below freezing at night.',
    plan: 'Thermal base layer, down or windproof coat, hat, gloves and shoes with grip. Indoor heating is strong, so dress in layers you can peel off.'
  },
  {
    region: 'East & Southwest',
    cities: 'Shanghai · Nanjing · Chengdu · Chongqing',
    feel: 'Damp cold, often 0–12°C. It feels colder than the number because homes and restaurants are not always warmly heated.',
    plan: 'Warm mid-layer, windproof shell, scarf, compact umbrella and dry spare shoes. Plan one indoor or hot-spring break every day or two.'
  },
  {
    region: 'South China',
    cities: 'Sanya · Xiamen · Kunming · Dali',
    feel: 'Mild to warm. Sanya stays in the 20s°C; Kunming is sunny by day and cool after dark; Xiamen sits in between.',
    plan: 'T-shirts and light layers, one warmer jacket for evenings, sun protection and a rain layer for coastal showers.'
  }
] as const;

const WAYS = [
  {
    icon: Snowflake,
    iconBg: '#E8F1F8',
    iconColor: '#2B5B84',
    tag: 'SNOW & ICE',
    title: 'Chase snow and ice',
    body: 'China’s winter is at its most dramatic in the north-east and on high mountains. Pair a city stay with one big outdoor day, then retreat to warm food and museums.',
    places: [
      { name: 'Harbin', href: '/en/route/haerbin', text: 'Ice and Snow World, Central Street and Saint Sophia Cathedral.' },
      { name: 'Changbai Mountain', href: '/en/route/yanji', text: 'Rime forests, frozen waterfalls and ski resorts; base in Yanbian.' },
      { name: 'Beijing', href: '/en/route/bj', text: 'Snow-dusted Great Wall, Forbidden City and clear winter skies.' },
      { name: 'Xi’an', href: '/en/route/xian', text: 'Snow on the City Wall, with the Terracotta Army as an indoor backup.' },
      { name: 'Zhangjiajie', href: '/en/route/zhangjiajie', text: 'Snow on sandstone pillars and quieter trails — dress for ice.' }
    ]
  },
  {
    icon: Flame,
    iconBg: '#FBF0E4',
    iconColor: '#B0602C',
    tag: 'HOT SPRINGS',
    title: 'Soak in winter hot springs',
    body: 'A steaming outdoor pool is the best reward after a cold day of sightseeing. Go in the late afternoon or after dark, and keep a warm layer ready for the walk back.',
    places: [
      { name: 'Nanjing Tangshan', href: '/en/route/nanjing', text: 'Hot-spring resorts east of the city; pair with the old town.' },
      { name: 'Chongqing Beibei & Tongjing', href: '/en/route/chongqing', text: 'River-valley hot springs, then a proper hotpot dinner.' },
      { name: 'Jilin Changbai', href: '/en/route/yanji', text: 'Julong volcanic hot springs near Changbai Mountain; a snowy soak.' },
      { name: 'Tengchong', href: '/en/route/baoshan', text: 'Volcanic hot springs in western Yunnan with mild winter days.' }
    ]
  },
  {
    icon: Sun,
    iconBg: '#EAF4EC',
    iconColor: '#3E7350',
    tag: 'WARM ESCAPES',
    title: 'Escape to warm beaches and cities',
    body: 'If you do not want a winter coat, head south. Flights connect the warm belt quickly, and high-speed trains make the coastal and Yunnan hops easy.',
    places: [
      { name: 'Sanya', href: '/en/route/sanya', text: '20s°C beaches, Yalong Bay and rainforest day trips.' },
      { name: 'Xiamen', href: '/en/route/xiamen', text: 'Mild seaside walks, Gulangyu and a relaxed café scene.' },
      { name: 'Kunming & Dali', href: '/en/route/kunming', text: 'Spring City sunshine, lake gulls, Cangshan and Dali old town.', extraHref: '/en/route/dali', extraName: 'Dali route' },
      { name: 'Shenzhen & Guangzhou', href: '/en/route/shenzhen', text: 'City breaks, dim sum and mild winter days without heavy coats.', extraHref: '/en/route/guangzhou', extraName: 'Guangzhou route' }
    ]
  },
  {
    icon: Sparkles,
    iconBg: '#F7E9E4',
    iconColor: '#B2453A',
    tag: 'SPRING FESTIVAL',
    title: 'Time it with Spring Festival',
    body: 'Late January to February brings temple fairs, lantern shows and fireworks — and the year’s biggest domestic travel wave. Major sights usually stay open, but small shops can close for a day or two.',
    places: [
      { name: 'Beijing', href: '/en/route/bj', text: 'Temple fairs and hutong atmosphere; book palace tickets early.' },
      { name: 'Xi’an', href: '/en/route/xian', text: 'Lantern displays around the City Wall and Tang-style lighting.' },
      { name: 'Shanghai', href: '/en/route/shanghai', text: 'Yu Garden lantern fair and festive city lights.' },
      { name: 'Hong Kong & Macau', href: '/en/route/hongkong', text: 'Lunar New Year decorations, parades and harbour fireworks.', extraHref: '/en/route/macau', extraName: 'Macau route' }
    ]
  }
] as const;

const ITINERARIES = [
  {
    key: 'snow-7',
    days: 7,
    kicker: '7 DAYS · 3 CITIES',
    title: 'Snow sampler',
    route: 'Beijing → Harbin → Shanghai',
    href: PLANNER.snow7,
    prefill: 'Beijing · Harbin · Shanghai · 7 days',
    stops: [
      { city: 'Beijing', span: 'Days 1–2', text: 'Forbidden City, a Great Wall day and Peking duck.' },
      { city: 'Harbin', span: 'Days 3–5', text: 'Ice and Snow World, Central Street and Saint Sophia Cathedral.' },
      { city: 'Shanghai', span: 'Days 6–7', text: 'The Bund, Yu Garden and a slow farewell morning.' }
    ],
    cityLinks: [
      { label: 'Beijing', href: '/en/route/bj' },
      { label: 'Harbin', href: '/en/route/haerbin' },
      { label: 'Shanghai', href: '/en/route/shanghai' }
    ]
  },
  {
    key: 'snow-10',
    days: 10,
    kicker: '10 DAYS · 4 CITIES',
    title: 'Snow & culture',
    route: 'Beijing → Harbin → Xi’an → Shanghai',
    href: PLANNER.snowCulture10,
    prefill: 'Beijing · Harbin · Xi’an · Shanghai · 10 days',
    stops: [
      { city: 'Beijing', span: 'Days 1–3', text: 'Imperial sights, Great Wall and one slow hutong morning.' },
      { city: 'Harbin', span: 'Days 4–6', text: 'Ice and Snow World, Central Street and a hot meal indoors.' },
      { city: 'Xi’an', span: 'Days 7–8', text: 'Terracotta Army, City Wall and Muslim Quarter food.' },
      { city: 'Shanghai', span: 'Days 9–10', text: 'The Bund, Yu Garden and departure.' }
    ],
    cityLinks: [
      { label: 'Beijing', href: '/en/route/bj' },
      { label: 'Harbin', href: '/en/route/haerbin' },
      { label: 'Xi’an', href: '/en/route/xian' },
      { label: 'Shanghai', href: '/en/route/shanghai' }
    ]
  },
  {
    key: 'warm-12',
    days: 12,
    kicker: '12 DAYS · 3 BASES',
    title: 'Warm escape',
    route: 'Xiamen → Sanya → Kunming & Dali',
    href: PLANNER.warm12,
    prefill: 'Xiamen · Sanya · Kunming · 12 days',
    stops: [
      { city: 'Xiamen', span: 'Days 1–3', text: 'Gulangyu, seaside cafés and the old town at an easy pace.' },
      { city: 'Sanya', span: 'Days 4–8', text: 'Beach days, Yalong Bay and a rainforest or island outing.' },
      { city: 'Kunming & Dali', span: 'Days 9–12', text: 'Dianchi gulls, Cangshan views and Dali old town.' }
    ],
    cityLinks: [
      { label: 'Xiamen', href: '/en/route/xiamen' },
      { label: 'Sanya', href: '/en/route/sanya' },
      { label: 'Kunming', href: '/en/route/kunming' },
      { label: 'Dali', href: '/en/route/dali' }
    ]
  },
  {
    key: 'food-14',
    days: 14,
    kicker: '14 DAYS · 3 CITIES',
    title: 'Food & warmth',
    route: 'Chengdu → Chongqing → Kunming & Dali',
    href: PLANNER.foodWarm14,
    prefill: 'Chengdu · Chongqing · Kunming · 14 days',
    stops: [
      { city: 'Chengdu', span: 'Days 1–5', text: 'Pandas, teahouses, Sichuan opera and slow hotpot nights.' },
      { city: 'Chongqing', span: 'Days 6–9', text: 'Mountain-city streets, hotpot and a river-valley hot spring.' },
      { city: 'Kunming & Dali', span: 'Days 10–14', text: 'Spring City sunshine, Cangshan and Dali’s lake shore.' }
    ],
    cityLinks: [
      { label: 'Chengdu', href: '/en/route/chengdu' },
      { label: 'Chongqing', href: '/en/route/chongqing' },
      { label: 'Kunming', href: '/en/route/kunming' },
      { label: 'Dali', href: '/en/route/dali' }
    ]
  }
] as const;

const BOOKINGS = [
  {
    title: 'Harbin Ice & Snow World',
    meta: 'Harbin · ice park tickets',
    provider: 'Klook',
    href: goHref('klook', 'Harbin Ice and Snow World'),
    cta: 'Check tickets'
  },
  {
    title: 'Changbai Mountain',
    meta: 'Jilin · entry & day tours',
    provider: 'Trip.com',
    href: goHref('tripTours', 'Changbai Mountain tickets'),
    cta: 'Browse tours'
  },
  {
    title: 'Hot spring escapes',
    meta: 'Nanjing Tangshan · Chongqing',
    provider: 'Klook',
    href: goHref('klook', 'Nanjing Tangshan Hot Spring'),
    cta: 'View hot spring tickets'
  },
  {
    title: 'Sanya beach escape',
    meta: 'Hainan · Yalong Bay & day trips',
    provider: 'Trip.com',
    href: goHref('tripTours', 'Sanya Yalong Bay'),
    cta: 'Browse Sanya tours'
  }
] as const;

const FAQS: FaqItem[] = [
  {
    id: 'faq-winter-good-time',
    q: 'Is winter a good time to visit China?',
    a: 'Yes, if you match the trip to the weather. Winter is low season in most of China outside Harbin, Sanya and the Spring Festival week, so flights and hotels are often softer and major sights are less crowded. The north is dry, sunny and cold; Shanghai, Nanjing, Chengdu and Chongqing are damp and chilly; Sanya, Xiamen and Yunnan stay mild or warm. Build in layers, one indoor backup per day and lower your outdoor mileage.'
  },
  {
    id: 'faq-best-snow',
    q: 'Where is the best place to see snow in China?',
    a: 'Harbin is the headline act for ice architecture and a full illuminated ice city at Ice and Snow World. Changbai Mountain in Jilin is better for rime forests, frozen waterfalls and skiing. Beijing and the Great Wall are excellent for snow-dusted history when a storm passes, Xi’an offers snow on the City Wall with indoor museum backups, and Zhangjiajie turns into snowy sandstone pillars. Choose Harbin for spectacle, Changbai for mountain scenery and Beijing or Xi’an for a mixed city trip.'
  },
  {
    id: 'faq-harbin-worth-it',
    q: 'Is Harbin Ice Festival worth it?',
    a: 'Yes — especially if you have never seen a city-sized ice park. Ice and Snow World usually opens in the second half of December and runs into late February, with the exact 2026–27 dates set by the organizers. Go around dusk so you see the ice in daylight and again when the lights come on. It is extremely cold, so plan shorter outdoor blocks, keep camera batteries warm and book hotels early for late December and Spring Festival.'
  },
  {
    id: 'faq-warm-cities',
    q: 'Which Chinese cities are warm in winter?',
    a: 'Sanya in Hainan is the warmest mainstream choice, with daytime temperatures in the 20s°C. Xiamen is milder and pleasant for seaside walks, Kunming is sunny by day but cool at night, Dali has bright days and cold evenings, and Shenzhen, Guangzhou, Hong Kong and Macau avoid freezing weather. Nights can still be cool even in the south, so bring one warmer layer.'
  },
  {
    id: 'faq-spring-festival-travel',
    q: 'What is it like traveling in China during Spring Festival?',
    a: 'Spring Festival, falling in late January or February, is the busiest domestic travel season of the year. Temple fairs, lantern shows and fireworks are the classic experience, and major sights usually stay open with holiday hours. Expect huge crowds at transport hubs and top attractions, higher hotel and flight prices, and some small restaurants or family-run shops closing for one to three days. Book high-speed trains, hotels and major tickets well ahead, and keep the itinerary slower than usual.'
  }
];

const TRIP10_DAYS: Array<[string, string, string]> = [
  ['Beijing', 'Arrive and settle in', 'Land in Beijing, check in around Dongcheng and take an easy first walk.'],
  ['Beijing', 'Forbidden City + Jingshan', 'Enter at opening, climb Jingshan for the roofline view and eat nearby.'],
  ['Beijing', 'Great Wall at Mutianyu', 'Go early, take the cable car and dress for wind on the wall.'],
  ['Harbin', 'Travel to Harbin + Central Street', 'Take a morning flight or high-speed train and walk Central Street after dark.'],
  ['Harbin', 'Ice and Snow World', 'Spend the afternoon and early evening among the illuminated ice sculptures.'],
  ['Harbin', 'Saint Sophia + old streets', 'Visit Saint Sophia Cathedral, try local food and keep the pace slow in the cold.'],
  ['Xi’an', 'Travel to Xi’an + City Wall', 'Take a morning flight or train, check in inside the wall and walk the wall at sunset.'],
  ['Xi’an', 'Terracotta Army', 'Go early with a guide or audio guide, then return to the city for dumplings.'],
  ['Shanghai', 'Travel to Shanghai + the Bund', 'Take a morning train or flight, check in centrally and walk the Bund after dark.'],
  ['Shanghai', 'Yu Garden and departure', 'See Yu Garden early, browse the old town and leave the afternoon flexible.']
];

const ABOUT_SCHEMA = [
  'Harbin',
  'Beijing',
  'Xi’an',
  'Changbai Mountain',
  'Nanjing',
  'Chongqing',
  'Sanya',
  'Xiamen',
  'Kunming',
  'Chengdu'
].map((name) => ({ '@type': 'Place', name }));

export default function ChinaWinterTravelPage({ params }: { params: { locale: string } }) {
  if (params.locale !== 'en') notFound();

  const articleJsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Article',
        headline: TITLE,
        description: DESCRIPTION,
        url: `${SITE_URL}${PATH}`,
        mainEntityOfPage: { '@type': 'WebPage', '@id': `${SITE_URL}${PATH}` },
        image: [`${SITE_URL}/og.png`],
        datePublished: '2026-12-20',
        dateModified: '2026-12-20',
        inLanguage: 'en',
        author: { '@type': 'Organization', name: 'China Quest', url: SITE_URL },
        publisher: { '@type': 'Organization', name: 'China Quest', url: SITE_URL },
        about: ABOUT_SCHEMA
      },
      {
        '@type': 'TouristTrip',
        name: '10-Day China Snow & Culture Trip: Beijing, Harbin, Xi’an & Shanghai',
        description: 'A 10-day winter route combining Beijing, Harbin Ice and Snow World, Xi’an and Shanghai.',
        url: `${SITE_URL}${PATH}#itineraries`,
        image: `${SITE_URL}/og.png`,
        touristType: 'Foreign travellers visiting China in winter',
        itinerary: {
          '@type': 'ItemList',
          numberOfItems: TRIP10_DAYS.length,
          itemListElement: TRIP10_DAYS.map(([city, title, text], i) => ({
            '@type': 'ListItem',
            position: i + 1,
            name: `Day ${i + 1}: ${title}`,
            item: {
              '@type': 'TouristAttraction',
              name: title,
              description: text,
              address: { '@type': 'PostalAddress', addressLocality: city, addressCountry: 'CN' }
            }
          }))
        }
      }
    ]
  };

  const faqJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: FAQS.map((f) => ({
      '@type': 'Question',
      name: f.q,
      acceptedAnswer: { '@type': 'Answer', text: f.a }
    }))
  };

  const breadcrumbJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE_URL}/en` },
      { '@type': 'ListItem', position: 2, name: 'Travel Guides', item: `${SITE_URL}/en/faq` },
      { '@type': 'ListItem', position: 3, name: TITLE, item: `${SITE_URL}${PATH}` }
    ]
  };

  return (
    <article className="mx-auto max-w-5xl px-4 pb-24 pt-8 sm:pt-12">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(articleJsonLd).replace(/</g, '\\u003c') }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd).replace(/</g, '\\u003c') }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd).replace(/</g, '\\u003c') }} />

      <Link href="/en" className="mb-5 inline-flex items-center gap-1 text-sm text-glaze hover:underline">
        <span aria-hidden="true">←</span> China Quest
      </Link>

      <header className="rounded-3xl border border-[#E4D5B2] bg-[#FBF9F5] p-6 shadow-sm sm:p-9">
        <p className="text-[10px] font-semibold uppercase tracking-[0.24em] text-[#A89154]">
          Seasonal guide · Updated {UPDATED}
        </p>
        <h1 className="mt-2 max-w-4xl font-serif-cn text-[30px] font-semibold leading-[1.18] text-ink sm:text-[42px]">
          {TITLE}
        </h1>
        <p className="mt-4 max-w-3xl text-[15px] leading-[1.9] text-[#526574]">
          Winter stretches from late December into February — snow and ice in the north-east, misty hot springs in the east and south-west, warm beaches in Hainan, and the lanterns and temple fairs of Spring Festival. This guide helps you pick the right version of winter for your trip.
        </p>
        <div className="mt-5 flex flex-wrap items-center gap-2 text-[11.5px] text-gray-500">
          <span className="rounded-full bg-white px-3 py-1.5">December–February</span>
          <span className="rounded-full bg-white px-3 py-1.5">Snow · hot springs · warm escapes · Spring Festival</span>
          <span className="rounded-full bg-white px-3 py-1.5">English guide</span>
        </div>

        <section
          data-answer-capsule
          aria-label="Quick answer"
          className="mt-6 rounded-2xl border border-[#E4D5B2] border-s-4 border-s-[#D4A843] bg-white/85 p-4 sm:p-5"
        >
          <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#A89154]">The short answer</p>
          <p className="mt-2 text-[15px] leading-[1.85] text-[#203746]">{ANSWER_CAPSULE}</p>
        </section>
      </header>

      {/* 1. What winter is like */}
      <section className="mt-12" aria-labelledby="winter-like">
        <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#A89154]">Weather &amp; layering</p>
        <h2 id="winter-like" className="mt-1 font-serif-cn text-[24px] font-semibold text-ink sm:text-[28px]">
          What is winter like in China?
        </h2>
        <p className="mt-2 max-w-3xl text-[13px] leading-[1.85] text-[#526574]">
          China is huge, so “winter” means three different trips. The north is dry, bright and freezing; the east and south-west are damp and chilly; the far south stays mild or warm. Pack layers you can add and remove, because heated museums and trains sit next to icy streets.
        </p>
        <div className="mt-5 grid gap-3 md:grid-cols-3">
          {WINTER_REGIONS.map((w) => (
            <div key={w.region} className="flex flex-col rounded-2xl border border-[#E4D5B2] bg-white p-5">
              <h3 className="font-serif-cn text-[20px] font-semibold text-ink">{w.region}</h3>
              <p className="mt-0.5 text-[10.5px] font-semibold uppercase tracking-[0.1em] text-[#A89154]">{w.cities}</p>
              <p className="mt-3 text-[12.5px] leading-[1.8] text-[#526574]">{w.feel}</p>
              <p className="mt-3 flex-1 rounded-xl bg-[#F7F3EA] px-3.5 py-2.5 text-[12px] leading-[1.75] text-[#5A6A7A]">
                <strong className="text-ink">Wear &amp; plan:</strong> {w.plan}
              </p>
            </div>
          ))}
        </div>
        <div className="mt-4 rounded-2xl bg-[#2B5B84] p-5 text-white sm:p-6">
          <h3 className="font-serif-cn text-[20px] font-semibold">Winter rules that make the trip work</h3>
          <div className="mt-3 grid gap-3 text-[12.5px] leading-[1.8] text-white/85 sm:grid-cols-3">
            <p><strong className="text-white">One big outdoor day, one warm backup.</strong> Pair the Great Wall or Ice and Snow World with a museum, teahouse or hot spring the next day.</p>
            <p><strong className="text-white">Book the indoor anchors.</strong> Timed tickets for museums and palaces are your bad-weather insurance; check Monday closures.</p>
            <p><strong className="text-white">Trains run, but holiday seats vanish.</strong> High-speed rail operates through winter; Spring Festival tickets need booking as soon as your window opens.</p>
          </div>
        </div>
      </section>

      {/* 2. Four ways */}
      <section className="mt-12" aria-labelledby="four-ways">
        <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#A89154]">Pick your winter</p>
        <h2 id="four-ways" className="mt-1 font-serif-cn text-[24px] font-semibold text-ink sm:text-[28px]">
          Four ways to do winter in China
        </h2>
        <div className="mt-5 grid gap-4 md:grid-cols-2">
          {WAYS.map((w) => {
            const Icon = w.icon;
            return (
              <article key={w.tag} className="flex flex-col rounded-2xl border border-[#E4D5B2] bg-white p-5 sm:p-6">
                <div className="flex items-start gap-3">
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl" style={{ background: w.iconBg, color: w.iconColor }}>
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#A89154]">{w.tag}</p>
                    <h3 className="mt-0.5 font-serif-cn text-[21px] font-semibold text-ink">{w.title}</h3>
                  </div>
                </div>
                <p className="mt-3 text-[12.8px] leading-[1.85] text-[#526574]">{w.body}</p>
                <ul className="mt-4 grid flex-1 gap-2.5 border-t border-[#EFE6D6] pt-4">
                  {w.places.map((p) => (
                    <li key={p.name} className="text-[12.3px] leading-[1.75] text-[#526574]">
                      <Link href={p.href} className="font-semibold text-glaze underline-offset-4 hover:underline">
                        {p.name} →
                      </Link>{' '}
                      {p.text}
                      {'extraHref' in p && p.extraHref ? (
                        <>
                          {' '}
                          <Link href={p.extraHref} className="font-semibold text-glaze underline-offset-4 hover:underline">
                            {p.extraName} →
                          </Link>
                        </>
                      ) : null}
                    </li>
                  ))}
                </ul>
              </article>
            );
          })}
        </div>
      </section>

      {/* 3. Itineraries + mid-page CTAs */}
      <section className="mt-12 scroll-mt-24" id="itineraries" aria-labelledby="itineraries-title">
        <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#A89154]">Best winter itineraries</p>
        <h2 id="itineraries-title" className="mt-1 font-serif-cn text-[24px] font-semibold text-ink sm:text-[28px]">
          Four ready-made routes: snow, culture or warmth
        </h2>
        <p className="mt-2 max-w-3xl text-[13px] leading-[1.85] text-[#526574]">
          Each button opens the multi-city planner with the cities and days already selected. You can still add or remove cities before generating the route.
        </p>
        <div className="mt-5 grid gap-4 lg:grid-cols-2">
          {ITINERARIES.map((it) => (
            <article key={it.key} className="flex flex-col rounded-2xl border border-[#E4D5B2] bg-white p-5 sm:p-6">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#A89154]">{it.kicker}</p>
                  <h3 className="mt-1 font-serif-cn text-[23px] font-semibold text-ink">{it.title}</h3>
                </div>
                <span className="font-serif-cn text-[46px] font-semibold leading-none text-glaze/20">{it.days}</span>
              </div>
              <p className="mt-1 text-[12.5px] font-semibold text-glaze">{it.route}</p>
              <ol className="mt-4 flex-1 space-y-3">
                {it.stops.map((s) => (
                  <li key={s.city} className="grid grid-cols-[1fr_auto] gap-x-3 border-b border-[#F0E8DA] pb-2.5 last:border-b-0 last:pb-0">
                    <span className="text-[12.5px] font-semibold text-ink">{s.city}</span>
                    <span className="text-[10px] font-semibold uppercase tracking-[0.1em] text-[#A89154]">{s.span}</span>
                    <span className="col-span-2 mt-0.5 text-[12px] leading-[1.7] text-[#526574]">{s.text}</span>
                  </li>
                ))}
              </ol>
              <div className="mt-4 flex flex-wrap gap-1.5">
                {it.cityLinks.map((c) => (
                  <Link key={c.href} href={c.href} className="rounded-full border border-[#E4D5B2] bg-[#FBF9F5] px-2.5 py-1 text-[11px] font-medium text-glaze transition hover:border-[#D4A843] hover:bg-[#FBF3DD]">
                    {c.label}
                  </Link>
                ))}
              </div>
              <Link
                href={it.href}
                data-cta={`itinerary-${it.key}`}
                data-prefill={it.href}
                className="mt-5 inline-flex items-center justify-center gap-2 rounded-full bg-glaze px-4 py-3 text-[13px] font-semibold text-white transition hover:bg-glaze-dark"
              >
                Plan my winter route <span aria-hidden="true">→</span>
              </Link>
              <p className="mt-2 text-center text-[10.5px] leading-relaxed text-gray-400">Opens with {it.prefill} pre-selected.</p>
            </article>
          ))}
        </div>
      </section>

      {/* Affiliate entries — all via /api/go 302 */}
      <section className="mt-10 rounded-2xl border border-[#E4D5B2] bg-[#FBF9F5] p-5 sm:p-6" aria-labelledby="book-winter">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#A89154]">Book ahead</p>
            <h2 id="book-winter" className="mt-1 font-serif-cn text-[22px] font-semibold text-ink">Winter highlights to reserve early</h2>
          </div>
          <p className="text-[10.5px] text-gray-400">Affiliate links · no extra cost to you</p>
        </div>
        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {BOOKINGS.map((b) => (
            <a
              key={b.title}
              href={b.href}
              target="_blank"
              rel="sponsored nofollow"
              className="group flex flex-col rounded-xl border border-[#E4D5B2] bg-white p-4 transition hover:border-[#D4A843] hover:bg-[#FBF3DD]"
            >
              <span className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#A89154]">{b.provider}</span>
              <strong className="mt-1.5 text-[13.5px] font-semibold leading-snug text-ink group-hover:text-[#8A6A25]">{b.title}</strong>
              <span className="mt-1 flex-1 text-[11.5px] leading-relaxed text-gray-500">{b.meta}</span>
              <span className="mt-3 text-[12px] font-semibold text-glaze">{b.cta} <span aria-hidden="true">↗</span></span>
            </a>
          ))}
        </div>
        <p className="mt-3 text-[11px] leading-relaxed text-gray-400">
          We may earn a commission if you book through these links, at no extra cost to you. Prices and availability are set by the booking platform.
        </p>
      </section>

      {/* FAQ */}
      <section className="mt-12" aria-labelledby="winter-faq">
        <h2 id="winter-faq" className="font-serif-cn text-[24px] font-semibold text-ink sm:text-[28px]">
          Winter travel in China FAQ
        </h2>
        <div className="mt-4 rounded-2xl border border-[#EAE3D4] bg-white px-4">
          <FaqAccordion items={FAQS} defaultOpen={0} />
        </div>
      </section>

      {/* Related planning pages */}
      <section className="mt-12" aria-labelledby="winter-related">
        <h2 id="winter-related" className="font-serif-cn text-[22px] font-semibold text-ink">Plan the rest of the trip</h2>
        <div className="mt-3 grid gap-2 sm:grid-cols-2">
          <Link href="/en/guide/christmas-in-china-2026" className="rounded-xl border border-[#E4D5B2] bg-[#FBF9F5] p-4 transition hover:border-[#D4A843] hover:bg-[#FBF3DD]">
            <strong className="block text-[13px] text-ink">Christmas &amp; New Year in China 2026 →</strong>
            <span className="mt-1 block text-[11.5px] leading-relaxed text-gray-500">What stays open over Christmas, festive city lights and shorter 7-, 10- and 14-day routes.</span>
          </Link>
          <Link href="/en/guide/3-weeks-china-winter-itinerary" className="rounded-xl border border-[#E4D5B2] bg-[#FBF9F5] p-4 transition hover:border-[#D4A843] hover:bg-[#FBF3DD]">
            <strong className="block text-[13px] text-ink">3 Weeks in China in Winter →</strong>
            <span className="mt-1 block text-[11.5px] leading-relaxed text-gray-500">A slower 21-day winter route for Beijing, Xi’an, Chengdu and Shanghai.</span>
          </Link>
          <Link href="/en/guide/china-travel-budget-2026" className="rounded-xl border border-[#E4D5B2] bg-[#FBF9F5] p-4 transition hover:border-[#D4A843] hover:bg-[#FBF3DD]">
            <strong className="block text-[13px] text-ink">China travel budget 2026 →</strong>
            <span className="mt-1 block text-[11.5px] leading-relaxed text-gray-500">Daily costs, city-by-city totals and a 21-day example budget.</span>
          </Link>
          <Link href="/en/hotel-guide" className="rounded-xl border border-[#E4D5B2] bg-[#FBF9F5] p-4 transition hover:border-[#D4A843] hover:bg-[#FBF3DD]">
            <strong className="block text-[13px] text-ink">Hotels for foreigners →</strong>
            <span className="mt-1 block text-[11.5px] leading-relaxed text-gray-500">How to pick areas, avoid surprises and book rooms that accept international guests.</span>
          </Link>
          <Link href="/en/faq" className="rounded-xl border border-[#E4D5B2] bg-[#FBF9F5] p-4 transition hover:border-[#D4A843] hover:bg-[#FBF3DD]">
            <strong className="block text-[13px] text-ink">China travel FAQ →</strong>
            <span className="mt-1 block text-[11.5px] leading-relaxed text-gray-500">Payments, mobile data, trains, visas and the practical questions asked most.</span>
          </Link>
        </div>
      </section>

      {/* Bottom CTA */}
      <section className="mt-12 rounded-3xl bg-[#2B5B84] p-6 text-center text-white sm:p-8" aria-labelledby="winter-bottom-cta">
        <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-[#E7C77E]">Ready when you are</p>
        <h2 id="winter-bottom-cta" className="mt-2 font-serif-cn text-[24px] font-semibold sm:text-[30px]">
          Build your own winter route
        </h2>
        <p className="mx-auto mt-2 max-w-2xl text-[13px] leading-[1.85] text-white/80">
          Start with our 10-day snow-and-culture route — Beijing, Harbin, Xi’an and Shanghai — then change the cities, days or pace in the planner. No account needed to preview it.
        </p>
        <Link
          href={PLANNER.snowCulture10}
          data-cta="bottom"
          data-prefill={PLANNER.snowCulture10}
          className="mt-5 inline-flex items-center gap-2 rounded-full bg-[#D4A843] px-6 py-3.5 text-[14px] font-bold text-[#102A38] shadow-sm transition hover:bg-[#E7C77E]"
        >
          Plan my winter route <span aria-hidden="true">→</span>
        </Link>
        <p className="mt-2 text-[11px] text-white/60">Opens with Beijing, Harbin, Xi’an &amp; Shanghai pre-selected for 10 days.</p>
        <div className="mt-5 flex flex-wrap items-center justify-center gap-x-4 gap-y-2 text-[12px]">
          <Link href={PLANNER.snow7} className="text-white/85 underline-offset-4 hover:text-white hover:underline">7-day snow sampler</Link>
          <span aria-hidden="true" className="text-white/30">·</span>
          <Link href={PLANNER.snowCulture10} className="text-white/85 underline-offset-4 hover:text-white hover:underline">10-day snow &amp; culture</Link>
          <span aria-hidden="true" className="text-white/30">·</span>
          <Link href={PLANNER.warm12} className="text-white/85 underline-offset-4 hover:text-white hover:underline">12-day warm escape</Link>
          <span aria-hidden="true" className="text-white/30">·</span>
          <Link href={PLANNER.foodWarm14} className="text-white/85 underline-offset-4 hover:text-white hover:underline">14-day food &amp; warmth</Link>
        </div>
      </section>

      <p className="mt-8 border-t border-[#EAE3D4] pt-4 text-[11px] leading-relaxed text-gray-400">
        China Quest · China Winter Travel 2026/27 · Updated {UPDATED}. Opening hours, Ice Festival dates, train schedules and weather can change — confirm with official sources before booking.
      </p>
    </article>
  );
}
