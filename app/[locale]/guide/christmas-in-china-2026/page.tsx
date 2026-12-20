import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { SITE_URL } from '@/lib/site';
import FaqAccordion, { type FaqItem } from '@/components/FaqAccordion';
import { goHref } from '@/lib/affiliate-go';

const PATH = '/en/guide/christmas-in-china-2026';
const TITLE = 'Christmas & New Year in China 2026: Where to Go, Weather & Itineraries';
const DESCRIPTION =
  'Planning Christmas or New Year in China? What stays open, the best cities for festive lights and winter ice, weather by region, visa reminders and 7-, 10- and 14-day itineraries with a prefilled trip planner.';
const UPDATED = 'December 18, 2026';

const PLANNER = {
  classic7: '/en/my-trip?multi=1&cities=bj,xian,shanghai&days=7',
  winter10: '/en/my-trip?multi=1&cities=bj,haerbin,shanghai&days=10',
  food14: '/en/my-trip?multi=1&cities=bj,xian,chengdu,chongqing,shanghai&days=14'
} as const;

const ANSWER_CAPSULE =
  'Christmas is not a public holiday in China, so major attractions, high-speed trains, restaurants and shopping malls remain open. The best places for Christmas and New Year include Shanghai for festive city lights and Disney, Harbin for the Ice Festival, Beijing for history and winter atmosphere, Chengdu/Chongqing for hotpot and pandas, and Hong Kong/Macau for Christmas markets and fireworks.';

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

const PLACES = [
  {
    name: 'Shanghai',
    vibe: 'Festive lights & Disney',
    bestFor: 'Couples & families',
    body: 'The Bund and Xintiandi glow with Christmas lights, malls go all-in on decorations, and Shanghai Disneyland runs its winter holiday season. Pair the city lights with a day at Yu Garden and one slow afternoon in the French Concession.',
    links: [{ label: 'Shanghai route', href: '/en/route/shanghai' }]
  },
  {
    name: 'Beijing',
    vibe: 'History & winter atmosphere',
    bestFor: 'First-time visitors',
    body: 'The Forbidden City, the Great Wall and the hutongs feel properly wintry in December. Christmas itself is low-key rather than a street-wide holiday, so combine festive hotel and mall displays with classic sightseeing and a Peking duck dinner.',
    links: [{ label: 'Beijing route', href: '/en/route/bj' }]
  },
  {
    name: 'Harbin',
    vibe: 'Ice Festival',
    bestFor: 'Greatest winter spectacle',
    body: 'Harbin Ice and Snow World, Central Street and Saint Sophia Cathedral deliver the strongest Christmas and New Year ice atmosphere in China. It is extremely cold, so plan shorter outdoor blocks and book hotels well ahead for the late-December opening period.',
    links: [{ label: 'Harbin route', href: '/en/route/haerbin' }]
  },
  {
    name: 'Chengdu & Chongqing',
    vibe: 'Hotpot & pandas',
    bestFor: 'Food lovers',
    body: 'A warm bowl of hotpot, pandas at the Chengdu base and Chongqing’s layered night skyline make this the best cosy winter pairing. Indoor teahouses, museums and long meals double as bad-weather backups.',
    links: [
      { label: 'Chengdu route', href: '/en/route/chengdu' },
      { label: 'Chongqing route', href: '/en/route/chongqing' }
    ]
  },
  {
    name: 'Hong Kong & Macau',
    vibe: 'Christmas markets & fireworks',
    bestFor: 'Festive city break',
    body: 'Hong Kong goes big on Christmas lights, shopping-mall displays and theme-park events, while Macau adds Portuguese-influenced streets, holiday shows and New Year fireworks. Both are easy add-ons by high-speed rail or ferry from the mainland.',
    links: [
      { label: 'Hong Kong route', href: '/en/route/hongkong' },
      { label: 'Macau route', href: '/en/route/macau' }
    ]
  },
  {
    name: 'Xiamen, Sanya & Yunnan',
    vibe: 'Warm winter escape',
    bestFor: 'Travellers who dislike cold',
    body: 'If you want sunshine instead of snow, head south: Sanya for beaches, Xiamen for a gentle seaside city break, and Yunnan for Kunming’s mild days or Dali and Lijiang’s clear highland skies.',
    links: [
      { label: 'Xiamen route', href: '/en/route/xiamen' },
      { label: 'Sanya route', href: '/en/route/sanya' },
      { label: 'Yunnan route', href: '/en/route/kunming' }
    ]
  }
] as const;

const WEATHER = [
  {
    region: 'North China',
    cities: 'Beijing · Harbin · Xi’an',
    feel: 'Dry, sunny and sub-zero; Harbin can drop well below -15°C and Beijing feels colder in the wind.',
    pack: 'Thermal base layer, down or windproof coat, hat, gloves, moisturiser and shoes with grip.'
  },
  {
    region: 'East & Southwest',
    cities: 'Shanghai · Chengdu · Chongqing',
    feel: 'Damp cold, often around 0–12°C. It feels colder than the number because buildings and restaurants are not always warmly heated.',
    pack: 'Warm mid-layer, windproof shell, compact umbrella, dry spare shoes and a scarf for the Bund.'
  },
  {
    region: 'South & Highlands',
    cities: 'Xiamen · Sanya · Yunnan',
    feel: 'Mild to warm. Sanya can sit in the 20s°C, while Kunming and Dali are sunny by day and cool after dark.',
    pack: 'T-shirt, light jacket and one warmer layer for evenings; highland nights still need a fleece.'
  },
  {
    region: 'Hong Kong & Macau',
    cities: 'Hong Kong · Macau',
    feel: 'Mild winter, often 15–20°C by day, with occasional cooler breezes off the water.',
    pack: 'Light jacket, layers for the evening and a compact umbrella for passing showers.'
  }
] as const;

const ITINERARIES = [
  {
    key: 'classic7',
    id: 'classic-7',
    days: 7,
    kicker: '7 DAYS · 3 CITIES',
    title: 'Classic first-timer',
    route: 'Beijing → Xi’an → Shanghai',
    href: PLANNER.classic7,
    prefill: 'Beijing · Xi’an · Shanghai · 7 days',
    stops: [
      { city: 'Beijing', span: 'Days 1–3', text: 'Forbidden City, Great Wall at Mutianyu and a hutong evening.' },
      { city: 'Xi’an', span: 'Days 4–5', text: 'City Wall at sunset, Terracotta Army and Muslim Quarter food.' },
      { city: 'Shanghai', span: 'Days 6–7', text: 'The Bund, Yu Garden and a final skyline walk.' }
    ],
    cityLinks: [
      { label: 'Beijing', href: '/en/route/bj' },
      { label: 'Xi’an', href: '/en/route/xian' },
      { label: 'Shanghai', href: '/en/route/shanghai' }
    ]
  },
  {
    key: 'winter10',
    id: 'winter-10',
    days: 10,
    kicker: '10 DAYS · 3 CITIES',
    title: 'Winter highlight',
    route: 'Beijing → Harbin → Shanghai',
    href: PLANNER.winter10,
    prefill: 'Beijing · Harbin · Shanghai · 10 days',
    stops: [
      { city: 'Beijing', span: 'Days 1–3', text: 'Imperial sights, Great Wall and one indoor museum reset.' },
      { city: 'Harbin', span: 'Days 4–6', text: 'Ice and Snow World, Central Street and Saint Sophia Cathedral.' },
      { city: 'Shanghai', span: 'Days 7–10', text: 'The Bund, Yu Garden, Disney or a museum day, then departure.' }
    ],
    cityLinks: [
      { label: 'Beijing', href: '/en/route/bj' },
      { label: 'Harbin', href: '/en/route/haerbin' },
      { label: 'Shanghai', href: '/en/route/shanghai' }
    ]
  },
  {
    key: 'food14',
    id: 'food-14',
    days: 14,
    kicker: '14 DAYS · 5 CITIES',
    title: 'Food & culture',
    route: 'Beijing → Xi’an → Chengdu → Chongqing → Shanghai',
    href: PLANNER.food14,
    prefill: 'Beijing · Xi’an · Chengdu · Chongqing · Shanghai · 14 days',
    stops: [
      { city: 'Beijing', span: 'Days 1–3', text: 'Forbidden City, Great Wall and a slow hutong morning.' },
      { city: 'Xi’an', span: 'Days 4–6', text: 'Terracotta Army, City Wall, shadow puppetry and street food.' },
      { city: 'Chengdu', span: 'Days 7–9', text: 'Pandas, teahouses and a proper Sichuan hotpot night.' },
      { city: 'Chongqing', span: 'Days 10–11', text: 'Night skyline, hotpot and the mountain-city streets.' },
      { city: 'Shanghai', span: 'Days 12–14', text: 'The Bund, Yu Garden, French Concession and departure.' }
    ],
    cityLinks: [
      { label: 'Beijing', href: '/en/route/bj' },
      { label: 'Xi’an', href: '/en/route/xian' },
      { label: 'Chengdu', href: '/en/route/chengdu' },
      { label: 'Chongqing', href: '/en/route/chongqing' },
      { label: 'Shanghai', href: '/en/route/shanghai' }
    ]
  }
] as const;

const FAQS: FaqItem[] = [
  {
    id: 'faq-christmas-holiday',
    q: 'Is Christmas a public holiday in China?',
    a: 'No. Christmas is not a statutory public holiday in mainland China, so offices, banks, museums, high-speed trains, restaurants and shopping malls generally operate as usual. Malls and hotels decorate for Christmas and run promotions, especially in Shanghai and other international cities, but you should not expect a national holiday shutdown.'
  },
  {
    id: 'faq-open-christmas-day',
    q: 'Do restaurants and attractions open on Christmas Day?',
    a: 'Yes, most restaurants and major attractions open on Christmas Day. Popular Western-style restaurants and hotel buffets can fill up on Christmas Eve and Christmas Day, so reserve ahead. A few museums close on Mondays or for maintenance, so check the official site for the exact date before buying tickets.'
  },
  {
    id: 'faq-harbin-ice-festival',
    q: 'Is Harbin Ice Festival open during Christmas?',
    a: 'Harbin Ice and Snow World usually opens in the second half of December and stays open into late February, which means it is often running around Christmas and New Year. The official opening date varies each year, so confirm the 2026 opening date before booking. It is extremely cold — plan shorter outdoor blocks and book hotels early.'
  },
  {
    id: 'faq-book-advance',
    q: 'Should I book trains and hotels in advance?',
    a: 'Yes. Late December is busy in Harbin, Sanya, Hong Kong and Macau, and the New Year period adds another wave of domestic travellers. Book hotels early, especially for December 24–25 and December 31–January 1. High-speed train tickets usually go on sale around two weeks before departure on China Railway 12306, and popular routes sell out quickly.'
  },
  {
    id: 'faq-shanghai-disney',
    q: 'Is Shanghai Disney crowded on Christmas and New Year?',
    a: 'It can be busy, especially on Christmas Eve, Christmas Day, New Year’s Eve and January 1. Buy dated tickets in advance, arrive before opening, use the official app for wait times and expect higher holiday pricing. Cold or wet weather can change outdoor ride schedules, so keep a flexible day in Shanghai.'
  }
];

const BOOKINGS = [
  {
    title: 'Harbin Ice & Snow World',
    meta: 'Harbin · Ice Festival highlight',
    provider: 'Klook',
    href: goHref('klook', 'Harbin Ice and Snow World'),
    cta: 'Check tickets'
  },
  {
    title: 'Shanghai Disneyland',
    meta: 'Shanghai · Christmas & New Year season',
    provider: 'Klook',
    href: goHref('klook', 'Shanghai Disneyland'),
    cta: 'Check tickets'
  },
  {
    title: 'Beijing highlights',
    meta: 'Forbidden City · Great Wall tickets',
    provider: 'Trip.com',
    href: goHref('tripTours', 'Beijing Forbidden City and Great Wall tickets'),
    cta: 'Browse tours'
  }
] as const;

const TRIP10_DAYS: Array<[string, string, string]> = [
  ['Beijing', 'Arrive and settle in', 'Land in Beijing, check in around Dongcheng and take an easy first walk.'],
  ['Beijing', 'Forbidden City + Jingshan', 'Enter at opening, climb Jingshan for the roofline view and eat nearby.'],
  ['Beijing', 'Great Wall at Mutianyu', 'Go early, take the cable car and dress for wind on the wall.'],
  ['Harbin', 'Travel to Harbin', 'Take a morning flight or high-speed train and walk Central Street after dark.'],
  ['Harbin', 'Ice and Snow World', 'Spend the afternoon and evening among the illuminated ice sculptures.'],
  ['Harbin', 'Saint Sophia + old streets', 'Visit Saint Sophia Cathedral, try local food and keep the pace slow in the cold.'],
  ['Shanghai', 'Fly to Shanghai + the Bund', 'Check in near People’s Square and walk the Bund after dark.'],
  ['Shanghai', 'Yu Garden + old town', 'See Yu Garden early, browse the old town and eat soup dumplings.'],
  ['Shanghai', 'Shanghai Disneyland', 'Use a full day at Disney with dated tickets booked in advance.'],
  ['Shanghai', 'Slow morning and departure', 'Keep the final morning flexible for a museum, cafe or last walk.']
];

const PLACE_SCHEMA = [
  'Shanghai',
  'Beijing',
  'Harbin',
  'Chengdu',
  'Chongqing',
  'Hong Kong',
  'Macau'
].map((name) => ({ '@type': 'Place', name }));

export default function ChristmasInChinaPage({ params }: { params: { locale: string } }) {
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
        datePublished: '2026-12-18',
        dateModified: '2026-12-18',
        inLanguage: 'en',
        author: { '@type': 'Organization', name: 'China Quest', url: SITE_URL },
        publisher: { '@type': 'Organization', name: 'China Quest', url: SITE_URL },
        about: PLACE_SCHEMA
      },
      {
        '@type': 'TouristTrip',
        name: '10-Day China Winter Trip: Beijing, Harbin & Shanghai',
        description: 'A 10-day Christmas and New Year route through Beijing, Harbin and Shanghai.',
        url: `${SITE_URL}${PATH}#itineraries`,
        image: `${SITE_URL}/og.png`,
        touristType: 'Foreign travellers visiting China for Christmas and New Year',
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
          Christmas and New Year are a brilliant time to see China without summer crowds: festive city lights in Shanghai, real winter on the Great Wall and the full ice spectacle in Harbin. Use this guide to pick the right city, pack for the cold and open a ready-made route in the multi-city planner.
        </p>
        <div className="mt-5 flex flex-wrap items-center gap-2 text-[11.5px] text-gray-500">
          <span className="rounded-full bg-white px-3 py-1.5">7, 10 &amp; 14-day routes</span>
          <span className="rounded-full bg-white px-3 py-1.5">English guide · /en only</span>
          <span className="rounded-full bg-white px-3 py-1.5">No public holiday shutdown</span>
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

      {/* 1. Is China open during Christmas? */}
      <section className="mt-12" aria-labelledby="open-christmas">
        <h2 id="open-christmas" className="font-serif-cn text-[24px] font-semibold text-ink sm:text-[28px]">
          Is China open during Christmas?
        </h2>
        <div className="mt-4 grid gap-4 rounded-2xl border border-[#E4D5B2] bg-white p-5 sm:grid-cols-[1.4fr_1fr] sm:p-6">
          <div className="text-[13.5px] leading-[1.9] text-[#526574]">
            <p>
              <strong className="text-ink">Christmas is not a public holiday in China.</strong> Offices, banks, museums, high-speed trains, restaurants and shopping malls normally stay open, and big cities lean into the season with decorations, festive menus and sales. You do not need to plan around a national shutdown.
            </p>
            <p className="mt-3">
              What does change is demand. Late December is peak season for <strong className="text-ink">Harbin, Sanya and Hong Kong/Macau</strong>, and the New Year period adds a second wave of domestic travellers. Flights and hotels in those places can jump sharply — book early and keep the first and last days of your trip light.
            </p>
          </div>
          <div className="grid gap-2">
            <div className="rounded-xl bg-[#F7F3EA] px-4 py-3">
              <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#A89154]">Attractions</p>
              <p className="mt-1 text-[13px] font-semibold text-ink">Generally open — book the big ones</p>
              <p className="mt-1 text-[11.5px] leading-relaxed text-gray-500">Check Monday closures and holiday hours before buying tickets.</p>
            </div>
            <div className="rounded-xl bg-[#F7F3EA] px-4 py-3">
              <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#A89154]">Trains &amp; shops</p>
              <p className="mt-1 text-[13px] font-semibold text-ink">Normal schedules</p>
              <p className="mt-1 text-[11.5px] leading-relaxed text-gray-500">High-speed trains run, malls and restaurants operate with festive hours.</p>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Best places */}
      <section className="mt-12" aria-labelledby="best-places">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#A89154]">Pick your vibe</p>
            <h2 id="best-places" className="mt-1 font-serif-cn text-[24px] font-semibold text-ink sm:text-[28px]">
              Best places for Christmas in China
            </h2>
          </div>
          <p className="text-[11.5px] text-gray-500">Six routes, from city lights to ice sculptures</p>
        </div>
        <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {PLACES.map((p) => (
            <article key={p.name} className="flex flex-col rounded-2xl border border-[#E4D5B2] bg-white p-5">
              <p className="text-[10.5px] font-bold uppercase tracking-[0.16em] text-[#A89154]">{p.vibe}</p>
              <h3 className="mt-1 font-serif-cn text-[22px] font-semibold text-ink">{p.name}</h3>
              <p className="mt-1 text-[11.5px] font-semibold text-glaze">Best for: {p.bestFor}</p>
              <p className="mt-3 flex-1 text-[12.5px] leading-[1.8] text-[#526574]">{p.body}</p>
              <div className="mt-4 flex flex-wrap gap-x-3 gap-y-1.5 border-t border-[#EFE6D6] pt-3">
                {p.links.map((l) => (
                  <Link key={l.href} href={l.href} className="text-[12px] font-semibold text-glaze underline-offset-4 hover:underline">
                    {l.label} <span aria-hidden="true">→</span>
                  </Link>
                ))}
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* 3. Weather & packing */}
      <section className="mt-12" aria-labelledby="weather-packing">
        <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#A89154]">Weather &amp; packing</p>
        <h2 id="weather-packing" className="mt-1 font-serif-cn text-[24px] font-semibold text-ink sm:text-[28px]">
          What December and New Year actually feel like
        </h2>
        <p className="mt-2 max-w-3xl text-[13px] leading-[1.85] text-[#526574]">
          China is huge, so “winter” means three different trips. The north is dry and properly freezing, the east and southwest are damp and chilly, and the far south stays mild. Pack layers rather than one giant coat, and always keep one indoor backup per day.
        </p>
        <div className="mt-5 grid gap-3 sm:grid-cols-2">
          {WEATHER.map((w) => (
            <div key={w.region} className="rounded-2xl border border-[#E4D5B2] bg-white p-5">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h3 className="font-serif-cn text-[19px] font-semibold text-ink">{w.region}</h3>
                <span className="text-[10.5px] font-semibold uppercase tracking-[0.1em] text-[#A89154]">{w.cities}</span>
              </div>
              <p className="mt-2 text-[12.5px] leading-[1.8] text-[#526574]">{w.feel}</p>
              <p className="mt-3 rounded-xl bg-[#F7F3EA] px-3.5 py-2.5 text-[12px] leading-[1.75] text-[#5A6A7A]">
                <strong className="text-ink">Pack:</strong> {w.pack}
              </p>
            </div>
          ))}
        </div>
        <div className="mt-4 rounded-2xl bg-[#2B5B84] p-5 text-white sm:p-6">
          <h3 className="font-serif-cn text-[20px] font-semibold">Cold-weather backups that actually work</h3>
          <div className="mt-3 grid gap-3 text-[12.5px] leading-[1.8] text-white/85 sm:grid-cols-3">
            <p><strong className="text-white">Museums &amp; galleries.</strong> Book a timed slot for the bad-weather day instead of gambling on walk-up tickets.</p>
            <p><strong className="text-white">Long meals.</strong> Hotpot in Chengdu/Chongqing and dumpling lunches in Xi’an are attractions in themselves.</p>
            <p><strong className="text-white">Malls &amp; teahouses.</strong> Shanghai and Beijing malls are warm, decorated and easy places to reset between sights.</p>
          </div>
        </div>
      </section>

      {/* 4. Visa & entry reminders */}
      <section className="mt-12" aria-labelledby="visa-entry">
        <h2 id="visa-entry" className="font-serif-cn text-[24px] font-semibold text-ink sm:text-[28px]">
          Visa &amp; entry reminders
        </h2>
        <div className="mt-4 rounded-2xl border border-[#D4A843] bg-[#FBF3DD] p-5 sm:p-6">
          <div className="grid gap-4 text-[13px] leading-[1.85] text-[#5A431F] sm:grid-cols-2">
            <div>
              <p>
                <strong>Visa-free options are wider than many travellers expect.</strong> China currently offers visa-free entry for citizens of many countries, plus a <strong>240-hour (10-day) visa-free transit</strong> policy for eligible travellers using approved ports. Rules depend on your nationality, route and port of entry.
              </p>
              <p className="mt-3">
                Entry policies change often. Before you book, verify your nationality and route against the official Chinese embassy or consulate and the National Immigration Administration, not a social-media summary.
              </p>
            </div>
            <div className="rounded-xl bg-white/70 p-4">
              <p className="text-[10.5px] font-bold uppercase tracking-[0.16em] text-[#8A6A25]">Before you fly</p>
              <ul className="mt-2 space-y-2 text-[12.5px] leading-[1.7] text-[#5A431F]">
                <li>• Check passport validity and blank pages.</li>
                <li>• Confirm whether you need a visa or qualify for visa-free transit.</li>
                <li>• Save hotel addresses, onward tickets and first-night details offline.</li>
                <li>• Re-check the policy again within a week of departure.</li>
              </ul>
              <Link href="/en/faq" className="mt-3 inline-flex items-center gap-1 text-[12px] font-semibold text-glaze underline-offset-4 hover:underline">
                More China entry &amp; travel FAQ <span aria-hidden="true">→</span>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 5. Suggested itineraries + mid-page CTAs */}
      <section className="mt-12 scroll-mt-24" id="itineraries" aria-labelledby="itineraries-title">
        <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#A89154]">Suggested itineraries</p>
        <h2 id="itineraries-title" className="mt-1 font-serif-cn text-[24px] font-semibold text-ink sm:text-[28px]">
          Three ready-made Christmas routes
        </h2>
        <p className="mt-2 max-w-3xl text-[13px] leading-[1.85] text-[#526574]">
          Each button opens the multi-city planner with the cities and days already selected. You can still add or remove cities before generating the route.
        </p>
        <div className="mt-5 grid gap-4 lg:grid-cols-3">
          {ITINERARIES.map((it) => (
            <article key={it.key} className="flex flex-col rounded-2xl border border-[#E4D5B2] bg-white p-5">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#A89154]">{it.kicker}</p>
                  <h3 className="mt-1 font-serif-cn text-[22px] font-semibold text-ink">{it.title}</h3>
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
                data-cta={`itinerary-${it.id}`}
                data-prefill={it.href}
                className="mt-5 inline-flex items-center justify-center gap-2 rounded-full bg-glaze px-4 py-3 text-[13px] font-semibold text-white transition hover:bg-glaze-dark"
              >
                Plan this Christmas route <span aria-hidden="true">→</span>
              </Link>
              <p className="mt-2 text-center text-[10.5px] leading-relaxed text-gray-400">Opens with {it.prefill} pre-selected.</p>
            </article>
          ))}
        </div>
      </section>

      {/* Affiliate entries — all via /api/go 302 */}
      <section className="mt-10 rounded-2xl border border-[#E4D5B2] bg-[#FBF9F5] p-5 sm:p-6" aria-labelledby="book-tickets">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#A89154]">Book ahead</p>
            <h2 id="book-tickets" className="mt-1 font-serif-cn text-[22px] font-semibold text-ink">Tickets for the busiest days</h2>
          </div>
          <p className="text-[10.5px] text-gray-400">Affiliate links · no extra cost to you</p>
        </div>
        <div className="mt-4 grid gap-3 sm:grid-cols-3">
          {BOOKINGS.map((b) => (
            <a
              key={b.title}
              href={b.href}
              target="_blank"
              rel="sponsored nofollow"
              className="group flex flex-col rounded-xl border border-[#E4D5B2] bg-white p-4 transition hover:border-[#D4A843] hover:bg-[#FBF3DD]"
            >
              <span className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#A89154]">{b.provider}</span>
              <strong className="mt-1.5 text-[14px] font-semibold text-ink group-hover:text-[#8A6A25]">{b.title}</strong>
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
      <section className="mt-12" aria-labelledby="christmas-faq">
        <h2 id="christmas-faq" className="font-serif-cn text-[24px] font-semibold text-ink sm:text-[28px]">
          Christmas &amp; New Year FAQ
        </h2>
        <div className="mt-4 rounded-2xl border border-[#EAE3D4] bg-white px-4">
          <FaqAccordion items={FAQS} defaultOpen={0} />
        </div>
      </section>

      {/* Related planning pages */}
      <section className="mt-12" aria-labelledby="related-planning">
        <h2 id="related-planning" className="font-serif-cn text-[22px] font-semibold text-ink">Plan the rest of the trip</h2>
        <div className="mt-3 grid gap-2 sm:grid-cols-2">
          <Link href="/en/guide/china-winter-travel" className="rounded-xl border border-[#E4D5B2] bg-[#FBF9F5] p-4 transition hover:border-[#D4A843] hover:bg-[#FBF3DD]">
            <strong className="block text-[13px] text-ink">China Winter Travel 2026/27 →</strong>
            <span className="mt-1 block text-[11.5px] leading-relaxed text-gray-500">The broader December–February guide: snow, hot springs, warm escapes and Spring Festival.</span>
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
      <section className="mt-12 rounded-3xl bg-[#2B5B84] p-6 text-center text-white sm:p-8" aria-labelledby="christmas-bottom-cta">
        <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-[#E7C77E]">Ready when you are</p>
        <h2 id="christmas-bottom-cta" className="mt-2 font-serif-cn text-[24px] font-semibold sm:text-[30px]">
          Turn the shortlist into a real route
        </h2>
        <p className="mx-auto mt-2 max-w-2xl text-[13px] leading-[1.85] text-white/80">
          Start with our 10-day winter route — Beijing, Harbin and Shanghai — then change the cities, days or pace in the planner. No account needed to preview it.
        </p>
        <Link
          href={PLANNER.winter10}
          data-cta="bottom"
          data-prefill={PLANNER.winter10}
          className="mt-5 inline-flex items-center gap-2 rounded-full bg-[#D4A843] px-6 py-3.5 text-[14px] font-bold text-[#102A38] shadow-sm transition hover:bg-[#E7C77E]"
        >
          Plan this Christmas route <span aria-hidden="true">→</span>
        </Link>
        <p className="mt-2 text-[11px] text-white/60">Opens with Beijing, Harbin &amp; Shanghai pre-selected for 10 days.</p>
        <div className="mt-5 flex flex-wrap items-center justify-center gap-x-4 gap-y-2 text-[12px]">
          <Link href={PLANNER.classic7} className="text-white/85 underline-offset-4 hover:text-white hover:underline">7-day classic</Link>
          <span aria-hidden="true" className="text-white/30">·</span>
          <Link href={PLANNER.winter10} className="text-white/85 underline-offset-4 hover:text-white hover:underline">10-day winter</Link>
          <span aria-hidden="true" className="text-white/30">·</span>
          <Link href={PLANNER.food14} className="text-white/85 underline-offset-4 hover:text-white hover:underline">14-day food &amp; culture</Link>
        </div>
      </section>

      <p className="mt-8 border-t border-[#EAE3D4] pt-4 text-[11px] leading-relaxed text-gray-400">
        China Quest · Christmas &amp; New Year in China 2026 · Updated {UPDATED}. Opening hours, Ice Festival dates, train schedules and visa rules can change — confirm with official sources before booking.
      </p>
    </article>
  );
}
