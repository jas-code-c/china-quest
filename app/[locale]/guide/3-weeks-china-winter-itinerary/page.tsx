import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { SITE_URL } from '@/lib/site';
import { faqRichToPlain } from '@/lib/faq-rich';
import FaqAccordion, { type FaqItem } from '@/components/FaqAccordion';

const PATH = '/en/guide/3-weeks-china-winter-itinerary';
const TITLE = '3 Weeks in China in January: Beijing, Xi’an, Chengdu & Shanghai';
const DESCRIPTION =
  'A realistic 21-day winter itinerary through Beijing, Xi’an, Chengdu and Shanghai — with train times, cold-weather backups, budgets and a free prefilled trip planner.';

export function generateStaticParams() {
  return [{ locale: 'en' }];
}

export const revalidate = 86400;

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

const STAYS = [
  {
    id: 'bj',
    city: 'Beijing',
    nights: 5,
    base: 'Dongcheng / Wangfujing',
    body: 'Imperial sights first, then the Great Wall and a slower hutong day. Five nights gives you one indoor reset day when January wind makes outdoor sightseeing miserable.'
  },
  {
    id: 'xian',
    city: 'Xi’an',
    nights: 4,
    base: 'Inside the city wall',
    body: 'Terracotta Army, city wall and museums. Four nights means no rushed “two sights then a train” day and leaves room for a hot meal after a cold morning.'
  },
  {
    id: 'chengdu',
    city: 'Chengdu',
    nights: 5,
    base: 'Taikoo Li / Tianfu Square',
    body: 'Pandas early, teahouses and Sichuan food later. Five nights gives you one day trip and one genuinely slow day; Chengdu’s damp cold makes over-packing days a bad idea.'
  },
  {
    id: 'shanghai',
    city: 'Shanghai',
    nights: 6,
    base: 'People’s Square / Former French Concession',
    body: 'Use Shanghai as a warm-ish base with indoor museums, the Bund and two easy day trips (Suzhou and one flexible day). Six nights keeps the final week from becoming a checklist.'
  }
] as const;

const DAYS = [
  ['Beijing', 'Arrive and reset', 'Land, take the airport express or a DiDi to Dongcheng, and keep the first evening deliberately empty. A short walk for noodles is enough. Do not book the Forbidden City for an arrival day.'],
  ['Beijing', 'Forbidden City + Jingshan', 'Enter the Forbidden City at opening, walk north to Jingshan for the roofline view, then eat around Wangfujing or a hutong restaurant. Book the palace ticket in advance; it is closed on Mondays.'],
  ['Beijing', 'Great Wall at Mutianyu', 'Go early and use the cable car up, walk the restored section, then take the toboggan or cable car down. January is clear but windy; wear a windproof outer layer and grippy shoes.'],
  ['Beijing', 'Temple of Heaven + hutong', 'Start at Temple of Heaven when locals are dancing and exercising, then wander the hutongs around Yonghegong or Qianmen. Keep the afternoon flexible for a long lunch and a warm teahouse.'],
  ['Beijing', 'Indoor reset day', 'Use this day for the National Museum, 798 or a smaller temple, depending on how you feel. This is the buffer that makes a 3-week winter trip work instead of turning into a forced march.'],
  ['Xi’an', 'Train to Xi’an + city wall', 'Take a morning high-speed train from Beijing West to Xi’an North (roughly 4h20–5h). Drop bags inside the wall, then walk or cycle a shorter section at sunset.'],
  ['Xi’an', 'Terracotta Army', 'Go to the Terracotta Army early, use a guide or audio guide, and take your time in the pits. Return to the city for dumplings or yangrou paomo; keep the evening light.'],
  ['Xi’an', 'Museums + shadow puppetry', 'Shaanxi History Museum in the morning, Big Wild Goose Pagoda area later, and a small shadow-puppet performance in the evening. Book museums ahead and check Monday closures.'],
  ['Xi’an', 'Muslim Quarter + slow day', 'Walk the Great Mosque and the back lanes, eat in the Muslim Quarter, and leave space for a long tea break. This is the day that stops Xi’an feeling like a two-stop transfer.'],
  ['Chengdu', 'Train to Chengdu + teahouse', 'High-speed train from Xi’an North to Chengdu East takes about 3–4 hours. Check in around Taikoo Li, then do a People’s Park teahouse and an early hotpot instead of another museum.'],
  ['Chengdu', 'Pandas + Sichuan food', 'Go to the panda base at opening, when the animals are most active. After lunch, keep the afternoon free; spicy food and a cold, damp city are not a good combination with a tightly packed schedule.'],
  ['Chengdu', 'Wuhou, Jinli + opera', 'Wuhou Shrine, Jinli’s side lanes, then a Sichuan opera or face-changing show in the evening. Skip the most commercial snack stalls and eat a proper meal off the main lane.'],
  ['Chengdu', 'Dujiangyan day trip', 'Take a morning train or private car to Dujiangyan, walk the irrigation site and old town, and return for dinner. In winter, check opening hours and bring a warm layer for the water-side wind.'],
  ['Chengdu', 'Slow day / Leshan option', 'Choose either a slow teahouse day or a Leshan Giant Buddha day trip. Do not do both. This is the last proper pause before the Shanghai week.'],
  ['Shanghai', 'Fly to Shanghai + the Bund', 'Fly Chengdu to Shanghai (about 3 hours), check in around People’s Square or the Former French Concession, and walk the Bund after dark. The skyline is better at night and the waterfront wind is brutal, so dress for it.'],
  ['Shanghai', 'Shanghai Museum + French Concession', 'Use the morning for the Shanghai Museum or a smaller gallery, then walk the plane-tree streets and eat around the Former French Concession. Keep the evening open for a nearby restaurant.'],
  ['Shanghai', 'Yu Garden + old town', 'Start early at Yu Garden, then explore the old town lanes before the tour groups arrive. In the afternoon, choose a teahouse or the riverfront rather than adding another major museum.'],
  ['Shanghai', 'Suzhou day trip', 'Take a 30-minute high-speed train to Suzhou for classical gardens and canals, then return to Shanghai for dinner. Book trains in advance and avoid trying to see all of Suzhou in one day.'],
  ['Shanghai', 'Pudong + modern China', 'Ride the metro to Lujiazui, visit a tower or the Shanghai Science and Technology Museum, and walk the elevated riverside paths. This is the counterweight to the old-town days.'],
  ['Shanghai', 'Flexible day', 'Keep this day unscheduled. Use it for a Hangzhou day trip, shopping, a cooking class, or simply a long breakfast. A 21-day itinerary needs one day that is not an assignment.'],
  ['Shanghai', 'Depart', 'Leave a buffer for the airport. If you are flying out late, store bags and take a short walk rather than squeezing in one last attraction.']
] as const;

const FAQS: FaqItem[] = [
  {
    id: 'faq-winter-21-days',
    q: 'Is 3 weeks in China in January too long?',
    a: 'No. Three weeks is a good length for four cities if you include one reset day per city. The mistake is trying to add Harbin or five more destinations; the cold makes every transfer more tiring.'
  },
  {
    id: 'faq-january-weather',
    q: 'What is the weather like on this route in January?',
    a: 'Beijing is dry and cold, often around or below freezing; Xi’an is cold but milder; Chengdu is damp and grey; Shanghai is chilly and windy. Pack layers, a windproof shell, thermal underwear and shoes with grip rather than one huge coat.'
  },
  {
    id: 'faq-harbin',
    q: 'Should I add Harbin to this itinerary?',
    a: 'Only if you remove something else. Harbin needs at least 3 nights and a flight, and it makes the Beijing–Xi’an–Chengdu–Shanghai route feel rushed. If Harbin is the priority, build a separate northern winter trip instead.'
  },
  {
    id: 'faq-transport',
    q: 'Should I take trains or flights between these cities?',
    a: 'Beijing to Xi’an and Xi’an to Chengdu are easiest by high-speed train. Chengdu to Shanghai is a long train, so fly. Book trains with your passport and allow extra time at stations for security.'
  },
  {
    id: 'faq-budget',
    q: 'How much does this 21-day route cost?',
    a: 'Excluding international flights, budget roughly US$75–110 per day for hostels/budget hotels and local food, US$140–210 for comfortable mid-range hotels and paid attractions, and US$260–400 for premium hotels and private transfers.'
  }
];

const BUDGET = [
  ['Budget', 'US$75–110/day', 'Hostel or simple hotel, local buses/metro, noodles and street food'],
  ['Mid-range', 'US$140–210/day', '3–4 star hotel, high-speed trains, paid attractions and a few taxis'],
  ['Comfortable', 'US$260–400/day', '4–5 star hotel, private transfers, guides and flexible bookings']
] as const;

export default function ThreeWeeksChinaWinterPage({ params }: { params: { locale: string } }) {
  if (params.locale !== 'en') notFound();
  const plannerHref = `/${params.locale}/my-trip?multi=1&cities=bj,xian,chengdu,shanghai&days=21`;

  const tripJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'TouristTrip',
    name: TITLE,
    description: DESCRIPTION,
    touristType: 'Foreign travellers to China',
    url: `${SITE_URL}${PATH}`,
    image: `${SITE_URL}/og.png`,
    itinerary: {
      '@type': 'ItemList',
      numberOfItems: DAYS.length,
      itemListElement: DAYS.map(([city, title, body], i) => ({
        '@type': 'ListItem',
        position: i + 1,
        name: `Day ${i + 1}: ${title}`,
        item: {
          '@type': 'TouristAttraction',
          name: title,
          description: body,
          address: { '@type': 'PostalAddress', addressLocality: city, addressCountry: 'CN' }
        }
      }))
    }
  };

  const faqJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: FAQS.map((f) => ({
      '@type': 'Question',
      name: f.q,
      acceptedAnswer: { '@type': 'Answer', text: faqRichToPlain(f.a) }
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
    <article className="mx-auto max-w-4xl px-4 pb-24 pt-8 sm:pt-12">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(tripJsonLd).replace(/</g, '\\u003c') }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd).replace(/</g, '\\u003c') }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd).replace(/</g, '\\u003c') }} />

      <Link href="/en" className="mb-5 inline-flex items-center gap-1 text-sm text-glaze hover:underline">
        <span aria-hidden="true">←</span> China Quest
      </Link>

      <header className="rounded-3xl border border-[#E4D5B2] bg-[#FBF9F5] p-6 shadow-sm sm:p-9">
        <p className="text-[10px] font-semibold uppercase tracking-[0.24em] text-[#A89154]">Winter route guide · Updated December 2026</p>
        <h1 className="mt-2 max-w-3xl font-serif-cn text-[30px] font-semibold leading-[1.18] text-ink sm:text-[42px]">{TITLE}</h1>
        <p className="mt-4 max-w-3xl text-[15px] leading-[1.9] text-[#526574]">{DESCRIPTION}</p>
        <div className="mt-5 flex flex-wrap items-center gap-2 text-[11.5px] text-gray-500">
          <span className="rounded-full bg-white px-3 py-1.5">21 days · 20 nights</span>
          <span className="rounded-full bg-white px-3 py-1.5">4 cities · 3 intercity transfers</span>
          <span className="rounded-full bg-white px-3 py-1.5">No Harbin detour</span>
        </div>
        <Link
          href={plannerHref}
          className="mt-6 inline-flex items-center gap-2 rounded-full bg-glaze px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-glaze-dark"
        >
          Open this route in the trip planner <span aria-hidden="true">→</span>
        </Link>
        <p className="mt-2 text-[11px] text-gray-400">The planner opens with Beijing, Xi’an, Chengdu and Shanghai already selected for 21 days.</p>
        <Link href="/en/guide/china-in-january" className="mt-3 inline-flex items-center gap-1 text-[12px] font-semibold text-glaze hover:underline">
          Need the January weather and packing detail first? Read China in January <span aria-hidden="true">→</span>
        </Link>
      </header>

      <section className="mt-10 rounded-2xl border border-[#E4D5B2] bg-white p-5 sm:p-6">
        <h2 className="font-serif-cn text-[22px] font-semibold text-ink">Quick verdict</h2>
        <p className="mt-2 text-[14px] leading-[1.9] text-[#526574]">
          This route makes sense. It is not a “see all of China” trip — it is a winter-paced first trip with three strong city changes and one flight. The important correction is to keep <strong>one reset day per city</strong>. If you remove those days to add Harbin or Guilin, the itinerary stops being enjoyable and becomes a series of cold transfers.
        </p>
        <div className="mt-4 grid gap-2 sm:grid-cols-3">
          <div className="rounded-xl bg-[#F7F3EA] p-3 text-[12px] leading-relaxed text-[#5A6A7A]"><strong className="text-ink">Best for</strong><br />First-time visitors who want food, culture and a slow winter pace.</div>
          <div className="rounded-xl bg-[#F7F3EA] p-3 text-[12px] leading-relaxed text-[#5A6A7A]"><strong className="text-ink">Not for</strong><br />Travellers who want beaches, nightclubs or six cities in three weeks.</div>
          <div className="rounded-xl bg-[#F7F3EA] p-3 text-[12px] leading-relaxed text-[#5A6A7A]"><strong className="text-ink">Main risk</strong><br />Underestimating the cold and overbooking indoor attractions on arrival days.</div>
        </div>
      </section>

      <section className="mt-10">
        <h2 className="font-serif-cn text-[24px] font-semibold text-ink">Route at a glance</h2>
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          {STAYS.map((s, i) => (
            <div key={s.id} className="rounded-2xl border border-[#E4D5B2] bg-white p-4">
              <div className="flex items-baseline justify-between gap-2">
                <Link href={`/en/route/${s.id}`} className="font-serif-cn text-[18px] font-semibold text-glaze hover:underline">{s.city}</Link>
                <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#A89154]">{s.nights} nights</span>
              </div>
              <p className="mt-1 text-[11px] text-gray-400">Base: {s.base}</p>
              <p className="mt-2 text-[12.5px] leading-relaxed text-[#526574]">{s.body}</p>
              {i < STAYS.length - 1 ? <p className="mt-3 text-[10.5px] text-[#A89154]">Next: train/flight · see day {i === 0 ? 6 : i === 1 ? 10 : 15}</p> : null}
            </div>
          ))}
        </div>
      </section>

      <section className="mt-10">
        <h2 className="font-serif-cn text-[24px] font-semibold text-ink">21 days, day by day</h2>
        <p className="mt-1 text-[12px] text-gray-500">A realistic winter pace. Times are approximate; check the day’s opening hours and book trains before you leave.</p>
        <ol className="mt-4 space-y-2">
          {DAYS.map(([city, title, body], i) => (
            <li key={i} className="grid grid-cols-[42px_1fr] gap-3 rounded-2xl border border-gray-200 bg-white p-3.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-full bg-glaze/8 text-[12px] font-bold text-glaze">{i + 1}</div>
              <div>
                <div className="flex flex-wrap items-baseline gap-2">
                  <h3 className="text-[14px] font-semibold text-ink">{title}</h3>
                  <span className="text-[10.5px] uppercase tracking-[0.12em] text-[#A89154]">{city}</span>
                </div>
                <p className="mt-1 text-[12.5px] leading-[1.85] text-[#526574]">{body}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>

      <section className="mt-10 rounded-2xl bg-[#2B5B84] p-5 text-white sm:p-7">
        <h2 className="font-serif-cn text-[22px] font-semibold">The winter reality check</h2>
        <div className="mt-3 grid gap-3 text-[12.5px] leading-[1.8] text-white/85 sm:grid-cols-2">
          <p><strong className="text-white">Layer, don’t bulk.</strong> A thermal base, sweater and windproof shell beats one giant coat for museums, trains and heated restaurants.</p>
          <p><strong className="text-white">Book indoor anchors.</strong> Museums and galleries are your bad-weather insurance; check Monday closures and reserve the big ones.</p>
          <p><strong className="text-white">Do not chase every sight.</strong> The day after a night train or early flight should be lighter, not packed with a Great Wall hike and a palace.</p>
          <p><strong className="text-white">Keep your passport handy.</strong> Train tickets, hotel check-in and attraction reservations are tied to it.</p>
        </div>
        <Link href={plannerHref} className="mt-5 inline-flex items-center gap-2 rounded-full bg-white px-4 py-2.5 text-[13px] font-semibold text-glaze transition hover:bg-[#FBF3DD]">
          Prefill this 21-day route <span aria-hidden="true">→</span>
        </Link>
      </section>

      <section className="mt-10">
        <h2 className="font-serif-cn text-[24px] font-semibold text-ink">What I would change</h2>
        <div className="mt-3 grid gap-3 sm:grid-cols-2">
          <div className="rounded-xl border border-[#E4D5B2] bg-[#FBF9F5] p-4 text-[12.5px] leading-[1.85] text-[#526574]"><strong className="text-ink">If you want Harbin:</strong> drop Shanghai to 3 nights and add a separate 3-night Harbin flight. Do not try to train it in the middle of this route.</div>
          <div className="rounded-xl border border-[#E4D5B2] bg-[#FBF9F5] p-4 text-[12.5px] leading-[1.85] text-[#526574]"><strong className="text-ink">If you want a slower trip:</strong> remove the Suzhou day trip and one Beijing sight, and add the days to Chengdu. The food and teahouse rhythm rewards an extra day.</div>
        </div>
      </section>

      <section className="mt-10">
        <h2 className="font-serif-cn text-[24px] font-semibold text-ink">Budget for 21 days</h2>
        <div className="mt-3 overflow-hidden rounded-xl border border-gray-200">
          <table className="w-full text-left text-[12.5px]">
            <thead className="bg-[#F7F3EA] text-[10px] uppercase tracking-[0.12em] text-[#8A6A25]">
              <tr><th className="px-3 py-2">Style</th><th className="px-3 py-2">Per day</th><th className="px-3 py-2">What it buys</th></tr>
            </thead>
            <tbody className="divide-y divide-gray-100 bg-white text-[#526574]">
              {BUDGET.map(([style, perDay, detail]) => (
                <tr key={style}><td className="px-3 py-2 font-semibold text-ink">{style}</td><td className="px-3 py-2">{perDay}</td><td className="px-3 py-2">{detail}</td></tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-2 text-[11px] leading-relaxed text-gray-400">Estimates exclude international flights. Winter is low season, so hotel prices are usually softer than spring or autumn.</p>
        <Link href="/en/guide/china-travel-budget-2026" className="mt-3 inline-flex items-center gap-1 text-[12px] font-semibold text-glaze hover:underline">
          Full China travel budget 2026, city by city <span aria-hidden="true">→</span>
        </Link>
      </section>

      <section className="mt-10">
        <h2 className="font-serif-cn text-[24px] font-semibold text-ink">Questions people actually ask</h2>
        <div className="mt-3 rounded-xl border border-[#EAE3D4] bg-white px-4">
          <FaqAccordion items={FAQS} defaultOpen={0} />
        </div>
      </section>

      <section className="mt-10 grid gap-2 sm:grid-cols-2">
        <Link href="/en/guide/china-winter-travel" className="block rounded-2xl border border-[#E4D5B2] bg-[#FBF9F5] p-4 transition hover:border-[#D4A843] hover:bg-[#FBF3DD]">
          <strong className="block text-[13px] text-ink">China Winter Travel 2026/27 →</strong>
          <span className="mt-1 block text-[11.5px] leading-relaxed text-gray-500">Snow, hot springs, warm escapes and Spring Festival, with 7- to 14-day winter routes.</span>
        </Link>
        <Link href="/en/guide/christmas-in-china-2026" className="block rounded-2xl border border-[#E4D5B2] bg-[#FBF9F5] p-4 transition hover:border-[#D4A843] hover:bg-[#FBF3DD]">
          <strong className="block text-[13px] text-ink">Only have Christmas or New Year week? →</strong>
          <span className="mt-1 block text-[11.5px] leading-relaxed text-gray-500">Christmas &amp; New Year in China 2026: shorter 7-, 10- and 14-day routes, weather and prefilled planners.</span>
        </Link>
      </section>

      <section className="mt-10 rounded-2xl border border-[#D4A843] bg-[#FBF3DD] p-5 text-center sm:p-7">
        <h2 className="font-serif-cn text-[22px] font-semibold text-[#5A431F]">Build your own version of this route</h2>
        <p className="mx-auto mt-2 max-w-xl text-[12.5px] leading-relaxed text-[#6B5738]">Pick your cities, set the days and let the planner put the transfers in the right order. It opens with this exact four-city winter route.</p>
        <Link href={plannerHref} className="mt-4 inline-flex items-center gap-2 rounded-full bg-glaze px-5 py-3 text-sm font-semibold text-white transition hover:bg-glaze-dark">
          Plan this route in My Trip <span aria-hidden="true">→</span>
        </Link>
      </section>

      <p className="mt-8 border-t border-[#EAE3D4] pt-4 text-[11px] leading-relaxed text-gray-400">
        China Quest · Travel guide · Last updated December 2026. Always check current opening hours, visa rules and train schedules before booking.
      </p>
    </article>
  );
}
