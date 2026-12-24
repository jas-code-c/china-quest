import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { SITE_URL } from '@/lib/site';
import FaqAccordion, { type FaqItem } from '@/components/FaqAccordion';
import { goHref } from '@/lib/affiliate-go';

const PATH = '/en/guide/china-spring-festival-2027';
const TITLE = 'China Spring Festival 2027: Travel Guide, Dates, Itineraries & What to Expect';
const DESCRIPTION =
  'Planning China around Spring Festival (Chinese New Year) 2027? 2027 dates and the 9-day public holiday, what stays open, the best cities for lantern fairs and temple fairs, booking timelines and 7-, 10- and 12-day itineraries with a prefilled trip planner.';
const UPDATED = 'December 24, 2026';

const PLANNER = {
  classic7: '/en/my-trip?multi=1&cities=bj,xian,shanghai&days=7',
  festival10: '/en/my-trip?multi=1&cities=bj,xian,chengdu,chongqing&days=10',
  winter12: '/en/my-trip?multi=1&cities=bj,haerbin,shanghai&days=12'
} as const;

const ANSWER_CAPSULE =
  'Spring Festival (Chinese New Year) 2027 falls in February 2027. It is the busiest domestic travel season in China: high-speed trains and hotels sell out fast, many small local restaurants close for several days, but major attractions, malls, temples, lantern fairs and festivals stay open. Book trains, hotels and key attractions well in advance.';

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

const KEY_DATES = [
  { label: 'Chinese New Year’s Eve', date: 'Friday, 5 February 2027', note: 'Reunion dinner night; many small restaurants and shops close from here.' },
  { label: 'Chinese New Year’s Day', date: 'Saturday, 6 February 2027', note: 'First day of the Year of the Goat — temples, fairs and lion dances.' },
  { label: 'Official public holiday', date: '5–13 February 2027', note: 'Nine days off for the whole country; domestic travel peaks twice.' },
  { label: 'Make-up workdays', date: '31 January & 14 February 2027', note: 'Two Sundays become working days; trains sell out the evenings before.' },
  { label: 'Lantern Festival', date: 'Saturday, 20 February 2027', note: 'The old New Year finale — lantern shows run into this weekend.' }
] as const;

const OPEN_CLOSED = [
  {
    tag: 'Open',
    title: 'Trains, airports & highways',
    text: 'High-speed rail adds extra services, but popular routes still sell out as soon as tickets release. Book on 12306 or a booking platform the moment your date opens.'
  },
  {
    tag: 'Open',
    title: 'Major sights, malls & temples',
    text: 'The Forbidden City, Great Wall, Yu Garden, temple fairs and big malls stay open, often with holiday hours. Timed tickets for top sights are essential.'
  },
  {
    tag: 'Closed',
    title: 'Small local restaurants & shops',
    text: 'Family-run noodle shops, street stalls and small boutiques often close for 2–5 days around New Year’s Eve and Day. Big chains, hotels and food halls stay open.'
  },
  {
    tag: 'Busy',
    title: 'Transport & tickets',
    text: 'Expect two rush waves: just before 5 February and around 12–13 February. Flights and hotels peak on those dates — build in buffer time.'
  }
] as const;

const PLACES = [
  {
    name: 'Beijing',
    vibe: 'Temple fairs & winter walls',
    bestFor: 'First-time visitors',
    body: 'Ditan and Longtan temple fairs bring sugar-figure makers, lantern stalls and folk shows, while the Forbidden City, the Great Wall and the hutongs stay open for sightseeing. Dress for dry cold and book a Peking duck dinner ahead.',
    links: [{ label: 'Beijing route', href: '/en/route/bj' }]
  },
  {
    name: 'Xi’an',
    vibe: 'City Wall lantern fair',
    bestFor: 'Lantern lovers & history fans',
    body: 'The City Wall lantern fair is one of China’s best: a full circuit of giant lanterns lit after dark. Pair it with the Terracotta Army, the Muslim Quarter and the Tang-style lights of Datang Everbright City.',
    links: [{ label: 'Xi’an route', href: '/en/route/xian' }]
  },
  {
    name: 'Chengdu & Chongqing',
    vibe: 'Hotpot, pandas & temple fairs',
    bestFor: 'Food lovers',
    body: 'Spring Festival is peak hotpot season in Chongqing and Chengdu. Visit Wuhou Shrine’s temple fair, see pandas early in the morning and take the cable car over the Yangtze at night in Chongqing — indoor meals double as cold-weather backup.',
    links: [
      { label: 'Chengdu route', href: '/en/route/chengdu' },
      { label: 'Chongqing route', href: '/en/route/chongqing' }
    ]
  },
  {
    name: 'Harbin',
    vibe: 'Ice world & New Year',
    bestFor: 'Greatest winter spectacle',
    body: 'Harbin Ice and Snow World usually runs through the holiday, so you get illuminated ice castles by night and dumplings and lanterns by day. Central Street and Saint Sophia Cathedral are walking-distance highlights — book hotels early.',
    links: [{ label: 'Harbin route', href: '/en/route/haerbin' }]
  },
  {
    name: 'Shanghai',
    vibe: 'Yu Garden lantern fair',
    bestFor: 'Families & couples',
    body: 'Yu Garden’s lantern fair spills into the old town for weeks around New Year, while the Bund and Xintiandi get festive lights. Shanghai Disneyland runs a Spring Festival season, and the French Concession stays calm for coffee breaks.',
    links: [{ label: 'Shanghai route', href: '/en/route/shanghai' }]
  },
  {
    name: 'Guangzhou, Chaozhou & Foshan',
    vibe: 'Lion dances & flower markets',
    bestFor: 'Lunar New Year traditions',
    body: 'Guangzhou’s flower markets are a New Year Eve tradition, Foshan is lion-dance and Kung Fu country, and Chaozhou keeps incense-filled temples, Kung Fu tea and Yingge dance. This is where Spring Festival feels most local — and mild in weather.',
    links: [
      { label: 'Guangzhou route', href: '/en/route/guangzhou' },
      { label: 'Chaozhou route', href: '/en/route/chaozhou' },
      { label: 'Foshan route', href: '/en/route/foshan' }
    ]
  },
  {
    name: 'Hong Kong & Macau',
    vibe: 'Parades & fireworks',
    bestFor: 'Festive city break',
    body: 'Hong Kong puts on a Lunar New Year night parade and harbour fireworks, and Macau adds fireworks over the water plus Portuguese-influenced streets. Both are easy add-ons by high-speed rail or ferry from Guangzhou or the mainland.',
    links: [
      { label: 'Hong Kong route', href: '/en/route/hongkong' },
      { label: 'Macau route', href: '/en/route/macau' }
    ]
  }
] as const;

const TIPS = [
  {
    when: '2–3 months ahead',
    what: 'Book international flights and Harbin/Sanya/Hong Kong hotels',
    detail: 'Hotel prices in ice-festival and warm-escape cities climb first. Lock in refundable rooms early.'
  },
  {
    when: '6–8 weeks ahead',
    what: 'Book every domestic flight and long-distance train you can',
    detail: 'Domestic flights are on sale; high-speed rail opens later but popular Spring Festival trains sell out in minutes.'
  },
  {
    when: '15 days ahead',
    what: 'Grab 12306 train tickets the moment they release',
    detail: 'Have your passport number ready, set an alarm for the release hour and have a backup train or flight on the same day.'
  },
  {
    when: '1–7 days ahead',
    what: 'Book timed attractions and New Year dinners',
    detail: 'Forbidden City, Terracotta Army, Harbin Ice and Snow World and Shanghai Disneyland all use dated entries.'
  }
] as const;

const ITINERARIES = [
  {
    key: 'classic7',
    id: 'classic-7',
    days: 7,
    kicker: '7 DAYS · 3 CITIES',
    title: 'Classic Spring Festival',
    route: 'Beijing → Xi’an → Shanghai',
    href: PLANNER.classic7,
    prefill: 'Beijing · Xi’an · Shanghai · 7 days',
    stops: [
      { city: 'Beijing', span: 'Days 1–3', text: 'Temple fair, Forbidden City, Great Wall at Mutianyu and Peking duck.' },
      { city: 'Xi’an', span: 'Days 4–5', text: 'City Wall lantern fair, Terracotta Army and Muslim Quarter snacks.' },
      { city: 'Shanghai', span: 'Days 6–7', text: 'Yu Garden lantern fair, the Bund and a final old-town walk.' }
    ],
    cityLinks: [
      { label: 'Beijing', href: '/en/route/bj' },
      { label: 'Xi’an', href: '/en/route/xian' },
      { label: 'Shanghai', href: '/en/route/shanghai' }
    ]
  },
  {
    key: 'festival10',
    id: 'festival-10',
    days: 10,
    kicker: '10 DAYS · 4 CITIES',
    title: 'Lights, hotpot & lanterns',
    route: 'Beijing → Xi’an → Chengdu → Chongqing',
    href: PLANNER.festival10,
    prefill: 'Beijing · Xi’an · Chengdu · Chongqing · 10 days',
    stops: [
      { city: 'Beijing', span: 'Days 1–3', text: 'Temple fair, Great Wall and a hutong evening.' },
      { city: 'Xi’an', span: 'Days 4–5', text: 'City Wall lanterns and the Terracotta Army.' },
      { city: 'Chengdu', span: 'Days 6–8', text: 'Pandas, teahouses, Sichuan opera and Wuhou Shrine’s fair.' },
      { city: 'Chongqing', span: 'Days 9–10', text: 'Hongya Cave at night, hotpot and the mountain-city lanes.' }
    ],
    cityLinks: [
      { label: 'Beijing', href: '/en/route/bj' },
      { label: 'Xi’an', href: '/en/route/xian' },
      { label: 'Chengdu', href: '/en/route/chengdu' },
      { label: 'Chongqing', href: '/en/route/chongqing' }
    ]
  },
  {
    key: 'winter12',
    id: 'winter-12',
    days: 12,
    kicker: '12 DAYS · 3 CITIES',
    title: 'Ice, walls & lanterns',
    route: 'Beijing → Harbin → Shanghai',
    href: PLANNER.winter12,
    prefill: 'Beijing · Harbin · Shanghai · 12 days',
    stops: [
      { city: 'Beijing', span: 'Days 1–4', text: 'Temple fair, Forbidden City, Great Wall and a slow hutong morning.' },
      { city: 'Harbin', span: 'Days 5–7', text: 'Ice and Snow World, Central Street and Saint Sophia Cathedral.' },
      { city: 'Shanghai', span: 'Days 8–12', text: 'Yu Garden lantern fair, the Bund, Disney or a Suzhou day trip.' }
    ],
    cityLinks: [
      { label: 'Beijing', href: '/en/route/bj' },
      { label: 'Harbin', href: '/en/route/haerbin' },
      { label: 'Shanghai', href: '/en/route/shanghai' }
    ]
  }
] as const;

const FAQS: FaqItem[] = [
  {
    id: 'faq-cny-2027-date',
    q: 'When is Chinese New Year 2027?',
    a: 'Chinese New Year’s Day 2027 falls on Saturday, 6 February 2027, starting the Year of the Goat. New Year’s Eve is Friday, 5 February. The official public holiday runs from Friday 5 February to Saturday 13 February 2027 (nine days), with make-up workdays on Sunday 31 January and Sunday 14 February. The Lantern Festival closes the season on Saturday, 20 February 2027.'
  },
  {
    id: 'faq-open-spring-festival',
    q: 'Is China open during Spring Festival?',
    a: 'Mostly yes. Major attractions, shopping malls, temples, lantern fairs, hotels, airports and high-speed trains stay open, often with extended holiday hours. What does change: many small family-run restaurants, street stalls and independent shops close for two to five days around New Year’s Eve and Day, and some museums keep their usual Monday closures. Book timed tickets for the big sights and check official opening hours a week before you go.'
  },
  {
    id: 'faq-good-time-tourists',
    q: 'Is Spring Festival a good time for tourists?',
    a: 'It is the best time to see China at its most festive — temple fairs, lantern shows, lion dances, flower markets and fireworks — and big cities are easier to sightsee than during summer holidays. But it is also the busiest domestic travel season: trains, flights and hotels cost more and sell out fast, and headline sights are crowded. Choose cities with the strongest festival programme, book early and leave slack in the schedule.'
  },
  {
    id: 'faq-book-in-advance',
    q: 'What should I book in advance for Spring Festival?',
    a: 'Book international flights and Harbin/Sanya/Hong Kong hotels two to three months ahead; domestic flights six to eight weeks ahead; high-speed train tickets the moment they release on 12306 (usually about 15 days before departure) — set an alarm and keep a backup train or flight. Also pre-book timed attraction tickets for the Forbidden City, Terracotta Army, Harbin Ice and Snow World, Xi’an City Wall and Shanghai Disneyland, plus a table for New Year’s Eve dinner.'
  },
  {
    id: 'faq-lantern-temple-fair',
    q: 'Where can I see lantern festivals and temple fairs in 2027?',
    a: 'Top picks for lanterns: Xi’an City Wall lantern fair, Shanghai Yu Garden lantern fair, and the lantern displays that run into the Lantern Festival on 20 February. For temple fairs: Beijing’s Ditan and Longtan parks, Chengdu’s Wuhou Shrine and Qingyang Palace, and temple courtyards across Guangzhou and Foshan. Hong Kong stages a Lunar New Year night parade and harbour fireworks, while Macau adds fireworks over the water.'
  }
];

const BOOKINGS = [
  {
    title: 'Harbin Ice & Snow World',
    meta: 'Harbin · Usually open over Spring Festival',
    provider: 'Klook',
    href: goHref('klook', 'Harbin Ice and Snow World'),
    cta: 'Check tickets'
  },
  {
    title: 'Shanghai Disneyland',
    meta: 'Shanghai · Spring Festival season',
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
  ['Beijing', 'Temple fair + Forbidden City', 'Visit a temple fair in the morning, then the Forbidden City and Jingshan at opening time.'],
  ['Beijing', 'Great Wall at Mutianyu', 'Go early, take the cable car and dress for wind on the wall.'],
  ['Xi’an', 'Travel to Xi’an + City Wall lanterns', 'Take a morning high-speed train and walk the lantern-lit City Wall after dark.'],
  ['Xi’an', 'Terracotta Army + Muslim Quarter', 'See the warriors early, then eat your way through the Muslim Quarter.'],
  ['Chengdu', 'Fly to Chengdu + teahouse', 'Check in, then slow down with a bamboo-chair teahouse and a hotpot dinner.'],
  ['Chengdu', 'Pandas + Wuhou Shrine fair', 'Arrive at the panda base at opening, then join the temple fair at Wuhou Shrine.'],
  ['Chengdu', 'Jinli Street + Sichuan opera', 'Browse Jinli Old Street and watch face-changing opera in the evening.'],
  ['Chongqing', 'Train to Chongqing + Hongya Cave', 'Take the train, check in near Jiefangbei and see Hongya Cave lit up at night.'],
  ['Chongqing', 'Ciqikou + departure', 'Wander Ciqikou old town, have one last hotpot and fly or train out.']
];

const PLACE_SCHEMA = [
  'Beijing',
  'Xi’an',
  'Chengdu',
  'Chongqing',
  'Harbin',
  'Shanghai',
  'Guangzhou',
  'Chaozhou',
  'Foshan',
  'Hong Kong',
  'Macau'
].map((name) => ({ '@type': 'Place', name }));

export default function ChinaSpringFestival2027Page({ params }: { params: { locale: string } }) {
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
        datePublished: '2026-12-24',
        dateModified: '2026-12-24',
        inLanguage: 'en',
        author: { '@type': 'Organization', name: 'China Quest', url: SITE_URL },
        publisher: { '@type': 'Organization', name: 'China Quest', url: SITE_URL },
        about: PLACE_SCHEMA
      },
      {
        '@type': 'TouristTrip',
        name: '10-Day China Spring Festival Trip: Beijing, Xi’an, Chengdu & Chongqing',
        description: 'A 10-day Spring Festival 2027 route through Beijing, Xi’an, Chengdu and Chongqing.',
        url: `${SITE_URL}${PATH}#itineraries`,
        image: `${SITE_URL}/og.png`,
        touristType: 'Foreign travellers visiting China for Spring Festival 2027',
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
          Spring Festival is the loudest, brightest week in the Chinese calendar: temple fairs, lantern fairs, lion dances and reunion dinners — and the single busiest travel week of the year. Use this guide to lock in dates, choose the right city and open a ready-made route in the multi-city planner.
        </p>
        <div className="mt-5 flex flex-wrap items-center gap-2 text-[11.5px] text-gray-500">
          <span className="rounded-full bg-white px-3 py-1.5">7, 10 &amp; 12-day routes</span>
          <span className="rounded-full bg-white px-3 py-1.5">English guide · /en only</span>
          <span className="rounded-full bg-white px-3 py-1.5">9-day holiday: 5–13 Feb 2027</span>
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

      {/* 1. 2027 dates & travel impact */}
      <section className="mt-12" aria-labelledby="spring-dates">
        <h2 id="spring-dates" className="font-serif-cn text-[24px] font-semibold text-ink sm:text-[28px]">
          2027 Spring Festival dates &amp; travel impact
        </h2>
        <div className="mt-4 grid gap-4 lg:grid-cols-[1.1fr_1fr]">
          <div className="rounded-2xl border border-[#E4D5B2] bg-white p-5 text-[13.5px] leading-[1.9] text-[#526574] sm:p-6">
            <p>
              <strong className="text-ink">Chinese New Year’s Day 2027 is Saturday, 6 February</strong>, when the Year of the Goat begins. New Year’s Eve falls on Friday, 5 February, and the government’s official holiday runs from <strong className="text-ink">Friday 5 February to Saturday 13 February 2027 — nine days</strong>, with make-up workdays on Sunday 31 January and Sunday 14 February. The Lantern Festival closes the season on Saturday, 20 February.
            </p>
            <p className="mt-3">
              That timetable drives everything else. Hundreds of millions of people travel home in the days before the Eve, then head out again around 12–13 February, so <strong className="text-ink">high-speed trains and flights sell out fast</strong> and hotel prices in Harbin, Sanya, Xi’an and Hong Kong/Macau jump.
            </p>
            <p className="mt-3">
              Once you are in a city, daily life is more normal than first-timers expect: <strong className="text-ink">major attractions, malls, temples and lantern fairs stay open</strong> (often with extended hours), while many small local restaurants and family-run shops close for a few days. Big chains, hotel restaurants, food halls and mall dining remain open.
            </p>
          </div>
          <div className="grid gap-2">
            {KEY_DATES.map((d) => (
              <div key={d.label} className="grid grid-cols-[auto_1fr] gap-x-3 rounded-xl border border-[#EFE6D6] bg-white px-4 py-2.5">
                <span className="row-span-2 mt-0.5 h-2 w-2 rounded-full bg-[#D4A843]" aria-hidden="true" />
                <div className="flex flex-wrap items-baseline justify-between gap-x-2">
                  <p className="text-[11px] font-bold uppercase tracking-[0.1em] text-[#A89154]">{d.label}</p>
                  <p className="text-[12px] font-semibold text-ink">{d.date}</p>
                </div>
                <p className="col-start-2 mt-0.5 text-[11.5px] leading-relaxed text-gray-500">{d.note}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {OPEN_CLOSED.map((o) => (
            <div key={o.title} className="rounded-2xl border border-[#E4D5B2] bg-[#FBF9F5] p-4">
              <span
                className={
                  o.tag === 'Closed'
                    ? 'inline-block rounded-full bg-[#F3E3E3] px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-[0.12em] text-[#9A4A4A]'
                    : o.tag === 'Busy'
                      ? 'inline-block rounded-full bg-[#FBF0D8] px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.12em] text-[#8A6A25]'
                      : 'inline-block rounded-full bg-[#E7F0E4] px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.12em] text-[#3F6B3A]'
                }
              >
                {o.tag}
              </span>
              <h3 className="mt-2 text-[13.5px] font-semibold text-ink">{o.title}</h3>
              <p className="mt-1 text-[12px] leading-[1.75] text-[#526574]">{o.text}</p>
            </div>
          ))}
        </div>
      </section>

      {/* 2. Best places */}
      <section className="mt-12" aria-labelledby="best-places">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#A89154]">Pick your vibe</p>
            <h2 id="best-places" className="mt-1 font-serif-cn text-[24px] font-semibold text-ink sm:text-[28px]">
              Where to go for the best Spring Festival experience
            </h2>
          </div>
          <p className="text-[11.5px] text-gray-500">Seven routes, from temple fairs to ice castles</p>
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

      {/* 3. Travel tips */}
      <section className="mt-12" aria-labelledby="festival-tips">
        <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#A89154]">Travel tips</p>
        <h2 id="festival-tips" className="mt-1 font-serif-cn text-[24px] font-semibold text-ink sm:text-[28px]">
          How to travel Spring Festival without the stress
        </h2>
        <div className="mt-4 grid gap-4 lg:grid-cols-[1.15fr_1fr]">
          <div className="rounded-2xl border border-[#E4D5B2] bg-white p-5 sm:p-6">
            <h3 className="font-serif-cn text-[19px] font-semibold text-ink">Booking timeline</h3>
            <ol className="mt-3 space-y-3">
              {TIPS.map((t) => (
                <li key={t.when} className="grid grid-cols-[auto_1fr] gap-x-3 border-b border-[#F0E8DA] pb-3 last:border-b-0 last:pb-0">
                  <span className="mt-0.5 whitespace-nowrap rounded-full bg-[#F7F3EA] px-2.5 py-1 text-[10.5px] font-bold uppercase tracking-[0.08em] text-[#8A6A25]">{t.when}</span>
                  <div>
                    <p className="text-[13px] font-semibold text-ink">{t.what}</p>
                    <p className="mt-0.5 text-[12px] leading-[1.75] text-[#526574]">{t.detail}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
          <div className="rounded-2xl bg-[#2B5B84] p-5 text-white sm:p-6">
            <h3 className="font-serif-cn text-[20px] font-semibold">Know before you go</h3>
            <ul className="mt-3 space-y-2.5 text-[12.5px] leading-[1.8] text-white/85">
              <li><strong className="text-white">Timed tickets.</strong> The Forbidden City, Terracotta Army, Harbin Ice and Snow World, Xi’an City Wall and Shanghai Disneyland all use dated entry — reserve days ahead.</li>
              <li><strong className="text-white">Hotel hours.</strong> Some attractions shorten hours on New Year’s Eve or close on a Monday; re-check the official site the week before.</li>
              <li><strong className="text-white">Dress for the city.</strong> Beijing and Harbin are sub-zero and dry; Shanghai, Chengdu and Chongqing are damp-cold; Guangzhou, Hong Kong and Macau stay mild — layers beat one big coat.</li>
              <li><strong className="text-white">Payments &amp; apps.</strong> Link an international card to Alipay or WeChat Pay before you fly, install a translation app and save hotel addresses offline in Chinese.</li>
              <li><strong className="text-white">Local transport.</strong> Ride-hailing is slower and busier on New Year’s Eve — allow extra time for airport and train transfers.</li>
            </ul>
            <Link href="/en/faq" className="mt-4 inline-flex items-center gap-1 text-[12px] font-semibold text-white underline-offset-4 hover:underline">
              More China travel FAQ <span aria-hidden="true">→</span>
            </Link>
          </div>
        </div>
      </section>

      {/* 4. Suggested itineraries + mid-page CTAs */}
      <section className="mt-12 scroll-mt-24" id="itineraries" aria-labelledby="itineraries-title">
        <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#A89154]">Suggested itineraries</p>
        <h2 id="itineraries-title" className="mt-1 font-serif-cn text-[24px] font-semibold text-ink sm:text-[28px]">
          Three ready-made Spring Festival routes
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
                Plan this Spring Festival route <span aria-hidden="true">→</span>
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
      <section className="mt-12" aria-labelledby="spring-festival-faq">
        <h2 id="spring-festival-faq" className="font-serif-cn text-[24px] font-semibold text-ink sm:text-[28px]">
          Spring Festival FAQ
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
      <section className="mt-12 rounded-3xl bg-[#2B5B84] p-6 text-center text-white sm:p-8" aria-labelledby="spring-bottom-cta">
        <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-[#E7C77E]">Ready when you are</p>
        <h2 id="spring-bottom-cta" className="mt-2 font-serif-cn text-[24px] font-semibold sm:text-[30px]">
          Turn the shortlist into a real route
        </h2>
        <p className="mx-auto mt-2 max-w-2xl text-[13px] leading-[1.85] text-white/80">
          Start with our 10-day festival route — Beijing, Xi’an, Chengdu and Chongqing — then change the cities, days or pace in the planner. No account needed to preview it.
        </p>
        <Link
          href={PLANNER.festival10}
          data-cta="bottom"
          data-prefill={PLANNER.festival10}
          className="mt-5 inline-flex items-center gap-2 rounded-full bg-[#D4A843] px-6 py-3.5 text-[14px] font-bold text-[#102A38] shadow-sm transition hover:bg-[#E7C77E]"
        >
          Plan this Spring Festival route <span aria-hidden="true">→</span>
        </Link>
        <p className="mt-2 text-[11px] text-white/60">Opens with Beijing, Xi’an, Chengdu &amp; Chongqing pre-selected for 10 days.</p>
        <div className="mt-5 flex flex-wrap items-center justify-center gap-x-4 gap-y-2 text-[12px]">
          <Link href={PLANNER.classic7} className="text-white/85 underline-offset-4 hover:text-white hover:underline">7-day classic</Link>
          <span aria-hidden="true" className="text-white/30">·</span>
          <Link href={PLANNER.festival10} className="text-white/85 underline-offset-4 hover:text-white hover:underline">10-day festival</Link>
          <span aria-hidden="true" className="text-white/30">·</span>
          <Link href={PLANNER.winter12} className="text-white/85 underline-offset-4 hover:text-white hover:underline">12-day winter + festival</Link>
        </div>
      </section>

      <p className="mt-8 border-t border-[#EAE3D4] pt-4 text-[11px] leading-relaxed text-gray-400">
        China Quest · China Spring Festival 2027 · Updated {UPDATED}. Public holiday dates, temple fair and lantern fair schedules, attraction hours, train tickets and visa rules can change — confirm with official sources before booking.
      </p>
    </article>
  );
}
