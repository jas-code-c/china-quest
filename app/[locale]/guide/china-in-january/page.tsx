import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { SITE_URL } from '@/lib/site';
import { faqRichToPlain } from '@/lib/faq-rich';
import FaqAccordion, { type FaqItem } from '@/components/FaqAccordion';

const PATH = '/en/guide/china-in-january';
const WINTER_GUIDE = '/en/guide/3-weeks-china-winter-itinerary';
const TITLE = 'China in January 2027: Weather, Costs & 3-Week Route';
const DESCRIPTION =
  'Planning China in January? See real winter temperatures, which cities work, what to pack, daily costs and a realistic 3-week route with a free prefilled planner.';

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

const WEATHER = [
  ['Beijing', '-8 to 3°C', 'Dry, sunny, windy', 'Feels colder in the wind. Great museum weather; the Great Wall needs a windproof layer.'],
  ['Xi’an', '-3 to 7°C', 'Cold, mostly dry', 'Terracotta pits are cold. City wall is best around midday, not sunset.'],
  ['Chengdu', '3 to 10°C', 'Damp, grey, little sun', 'Feels colder than the number. Teahouses, pandas early, hotpot at night.'],
  ['Shanghai', '2 to 9°C', 'Chilly, windy, damp', 'Bund wind is brutal. Museums and the French Concession work well; keep a warm layer.']
] as const;

const PACK = [
  'Thermal base layer — not just one heavy coat',
  'Windproof outer shell for Beijing and the Bund',
  'Shoes with grip for stone steps and possibly ice',
  ' scarf, beanie and thin gloves you can keep in a day bag',
  'Moisturiser and lip balm — northern heating is very dry',
  'A compact umbrella for Chengdu and Shanghai'
] as const;

const BUDGET = [
  ['Budget', 'US$75–110/day', 'Hostel or simple hotel, metro/train, noodles, dumplings and street food'],
  ['Mid-range', 'US$140–210/day', '3–4 star hotel, high-speed trains, paid sights and a few taxis'],
  ['Comfortable', 'US$260–400/day', '4–5 star hotel, private transfers, guides and flexible bookings']
] as const;

const FAQS: FaqItem[] = [
  {
    id: 'faq-january-good',
    q: 'Is January a good time to visit China?',
    a: 'Yes for Beijing, Xi’an, Chengdu and Shanghai if you want fewer crowds and lower hotel prices. It is not a beach trip and it is not the best month for long outdoor hikes. Pack for cold, book indoor backups, and keep the pace slower than a spring itinerary.'
  },
  {
    id: 'faq-january-beijing',
    q: 'Is Beijing too cold in January?',
    a: 'It is cold and windy, often below freezing at night, but the air is usually dry and the skies can be clear. The Forbidden City, Great Wall and temple days are doable with layers. Keep one indoor day for museums or a teahouse.'
  },
  {
    id: 'faq-january-crowds',
    q: 'Are there crowds in January?',
    a: 'January is generally low season outside the Lunar New Year period. The exact date changes each year and can fall in late January or February, so check it before booking trains and hotels. The week around the holiday is the busiest and most expensive.'
  },
  {
    id: 'faq-january-route',
    q: 'How many cities should I visit in 3 weeks in January?',
    a: 'Four cities is enough: Beijing, Xi’an, Chengdu and Shanghai. That gives you two high-speed train legs and one short flight without turning the trip into a cold transfer marathon. If you add Harbin, remove another city rather than squeezing it in.'
  },
  {
    id: 'faq-january-pack',
    q: 'What should I pack for China in January?',
    a: 'Bring a thermal base layer, a warm mid-layer, a windproof shell, a scarf, a beanie and shoes with grip. Northern buildings are heated and dry, while Chengdu and Shanghai feel damp, so layering matters more than one huge coat.'
  }
];

export default function ChinaInJanuaryPage({ params }: { params: { locale: string } }) {
  if (params.locale !== 'en') notFound();
  const plannerHref = `/${params.locale}/my-trip?multi=1&cities=bj,xian,chengdu,shanghai&days=21`;

  const articleJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: TITLE,
    description: DESCRIPTION,
    url: `${SITE_URL}${PATH}`,
    image: `${SITE_URL}/og.png`,
    datePublished: '2026-12-13',
    dateModified: '2026-12-13',
    inLanguage: 'en',
    author: { '@type': 'Organization', name: 'China Quest', url: SITE_URL },
    publisher: { '@type': 'Organization', name: 'China Quest', url: SITE_URL },
    about: [
      { '@type': 'Place', name: 'Beijing' },
      { '@type': 'Place', name: "Xi'an" },
      { '@type': 'Place', name: 'Chengdu' },
      { '@type': 'Place', name: 'Shanghai' }
    ]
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
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(articleJsonLd).replace(/</g, '\\u003c') }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd).replace(/</g, '\\u003c') }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd).replace(/</g, '\\u003c') }} />

      <Link href="/en" className="mb-5 inline-flex items-center gap-1 text-sm text-glaze hover:underline">
        <span aria-hidden="true">←</span> China Quest
      </Link>

      <header className="rounded-3xl border border-[#E4D5B2] bg-[#FBF9F5] p-6 shadow-sm sm:p-9">
        <p className="text-[10px] font-semibold uppercase tracking-[0.24em] text-[#A89154]">Winter travel guide · Updated December 2026</p>
        <h1 className="mt-2 max-w-3xl font-serif-cn text-[30px] font-semibold leading-[1.18] text-ink sm:text-[42px]">{TITLE}</h1>
        <p className="mt-4 max-w-3xl text-[15px] leading-[1.9] text-[#526574]">{DESCRIPTION}</p>
        <div className="mt-5 flex flex-wrap gap-2 text-[11.5px] text-gray-500">
          <span className="rounded-full bg-white px-3 py-1.5">4-city winter route</span>
          <span className="rounded-full bg-white px-3 py-1.5">Real temperatures</span>
          <span className="rounded-full bg-white px-3 py-1.5">Free planner</span>
        </div>
      </header>

      <section className="mt-10 rounded-2xl border border-[#E4D5B2] bg-white p-5 sm:p-6">
        <h2 className="font-serif-cn text-[22px] font-semibold text-ink">The short answer</h2>
        <p className="mt-2 text-[14px] leading-[1.9] text-[#526574]">
          January is a good month for a first China trip if you choose the right route. Beijing, Xi’an, Chengdu and Shanghai all work in winter; you get lower hotel prices outside Lunar New Year and far fewer tour groups. The trade-off is cold, wind and shorter daylight. Build in indoor backups and do not plan every day as a full-day outdoor march.
        </p>
        <div className="mt-4 grid gap-2 sm:grid-cols-3">
          <div className="rounded-xl bg-[#F7F3EA] p-3 text-[12px] leading-relaxed text-[#5A6A7A]"><strong className="text-ink">Best for</strong><br />Cities, food, museums and a slower winter pace.</div>
          <div className="rounded-xl bg-[#F7F3EA] p-3 text-[12px] leading-relaxed text-[#5A6A7A]"><strong className="text-ink">Skip if</strong><br />You want beaches, camping or nonstop outdoor hikes.</div>
          <div className="rounded-xl bg-[#F7F3EA] p-3 text-[12px] leading-relaxed text-[#5A6A7A]"><strong className="text-ink">Watch out</strong><br />Lunar New Year dates, museum closures and train booking windows.</div>
        </div>
      </section>

      <section className="mt-10">
        <h2 className="font-serif-cn text-[24px] font-semibold text-ink">What January actually feels like</h2>
        <p className="mt-1 text-[12px] text-gray-500">Typical daytime ranges, not a forecast. Check the 7-day forecast before you pack.</p>
        <div className="mt-4 overflow-hidden rounded-xl border border-gray-200">
          <table className="w-full text-left text-[12.5px]">
            <thead className="bg-[#F7F3EA] text-[10px] uppercase tracking-[0.12em] text-[#8A6A25]">
              <tr><th className="px-3 py-2">City</th><th className="px-3 py-2">Typical range</th><th className="px-3 py-2">Feel</th><th className="px-3 py-2">What it means</th></tr>
            </thead>
            <tbody className="divide-y divide-gray-100 bg-white text-[#526574]">
              {WEATHER.map(([city, temp, feel, note]) => (
                <tr key={city}><td className="px-3 py-2 font-semibold text-ink">{city}</td><td className="whitespace-nowrap px-3 py-2">{temp}</td><td className="px-3 py-2">{feel}</td><td className="px-3 py-2">{note}</td></tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="mt-10 grid gap-3 sm:grid-cols-2">
        <div className="rounded-2xl border border-[#E4D5B2] bg-white p-4">
          <h2 className="font-serif-cn text-[20px] font-semibold text-ink">Do this</h2>
          <ul className="mt-2 space-y-1.5 text-[12.5px] leading-[1.8] text-[#526574]">
            <li>Start major outdoor sights around 9–10am when it is brightest.</li>
            <li>Book one indoor anchor per city: museum, gallery or teahouse.</li>
            <li>Use high-speed trains for Beijing–Xi’an and Xi’an–Chengdu.</li>
            <li>Keep the day after a transfer light, especially after an early flight.</li>
          </ul>
        </div>
        <div className="rounded-2xl border border-[#E4D5B2] bg-white p-4">
          <h2 className="font-serif-cn text-[20px] font-semibold text-ink">Don’t do this</h2>
          <ul className="mt-2 space-y-1.5 text-[12.5px] leading-[1.8] text-[#526574]">
            <li>Don’t add Harbin to a four-city route unless you remove a city.</li>
            <li>Don’t plan the Great Wall and Forbidden City on the same day.</li>
            <li>Don’t assume southern China is warm; Chengdu is damp and Shanghai is windy.</li>
            <li>Don’t leave train tickets to the last minute around Lunar New Year.</li>
          </ul>
        </div>
      </section>

      <section className="mt-10 rounded-2xl bg-[#2B5B84] p-5 text-white sm:p-7">
        <h2 className="font-serif-cn text-[22px] font-semibold">The route I’d actually book</h2>
        <p className="mt-2 text-[13px] leading-[1.85] text-white/85">Five nights Beijing, four nights Xi’an, five nights Chengdu and six nights Shanghai. Two high-speed trains, one short flight, and enough slack for a cold day or a delayed train.</p>
        <div className="mt-4 grid gap-2 text-[12px] sm:grid-cols-4">
          {[['Beijing', '5 nights'], ['Xi’an', '4 nights'], ['Chengdu', '5 nights'], ['Shanghai', '6 nights']].map(([city, nights]) => (
            <div key={city} className="rounded-xl bg-white/10 px-3 py-2.5"><strong className="block text-white">{city}</strong><span className="text-white/65">{nights}</span></div>
          ))}
        </div>
        <div className="mt-5 flex flex-wrap gap-2">
          <Link href={WINTER_GUIDE} className="inline-flex items-center gap-2 rounded-full bg-white px-4 py-2.5 text-[12.5px] font-semibold text-glaze transition hover:bg-[#FBF3DD]">
            See the full 21-day plan <span aria-hidden="true">→</span>
          </Link>
          <Link href={plannerHref} className="inline-flex items-center gap-2 rounded-full border border-white/35 px-4 py-2.5 text-[12.5px] font-semibold text-white transition hover:bg-white/10">
            Open prefilled planner <span aria-hidden="true">→</span>
          </Link>
        </div>
      </section>

      <section className="mt-10">
        <h2 className="font-serif-cn text-[24px] font-semibold text-ink">What to pack (and what to leave)</h2>
        <div className="mt-3 grid gap-2 sm:grid-cols-2">
          {PACK.map((p) => (
            <div key={p} className="rounded-xl border border-[#EAE3D4] bg-white px-3.5 py-2.5 text-[12.5px] leading-[1.75] text-[#526574]">{p}</div>
          ))}
        </div>
        <p className="mt-3 text-[12px] leading-relaxed text-gray-500">Leave the giant suitcase at home if you can. You will change trains and hotels, and winter layers are easier to manage in a 24–26 inch case plus a day bag.</p>
      </section>

      <section className="mt-10">
        <h2 className="font-serif-cn text-[24px] font-semibold text-ink">Daily budget, excluding flights to China</h2>
        <div className="mt-3 overflow-hidden rounded-xl border border-gray-200">
          <table className="w-full text-left text-[12.5px]">
            <thead className="bg-[#F7F3EA] text-[10px] uppercase tracking-[0.12em] text-[#8A6A25]">
              <tr><th className="px-3 py-2">Style</th><th className="px-3 py-2">Per day</th><th className="px-3 py-2">Includes</th></tr>
            </thead>
            <tbody className="divide-y divide-gray-100 bg-white text-[#526574]">
              {BUDGET.map(([style, price, note]) => (
                <tr key={style}><td className="px-3 py-2 font-semibold text-ink">{style}</td><td className="whitespace-nowrap px-3 py-2">{price}</td><td className="px-3 py-2">{note}</td></tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-2 text-[11px] leading-relaxed text-gray-400">January is usually cheaper than spring or autumn, except around Lunar New Year.</p>
      </section>

      <section className="mt-10">
        <h2 className="font-serif-cn text-[24px] font-semibold text-ink">January FAQ</h2>
        <div className="mt-3 rounded-xl border border-[#EAE3D4] bg-white px-4">
          <FaqAccordion items={FAQS} defaultOpen={0} />
        </div>
      </section>

      <section className="mt-10">
        <h2 className="font-serif-cn text-[24px] font-semibold text-ink">Related planning pages</h2>
        <div className="mt-3 grid gap-2 sm:grid-cols-2">
          <Link href={WINTER_GUIDE} className="rounded-xl border border-[#E4D5B2] bg-[#FBF9F5] p-4 transition hover:border-[#D4A843] hover:bg-[#FBF3DD]"><strong className="block text-[13px] text-ink">3 Weeks in China in January →</strong><span className="mt-1 block text-[11.5px] leading-relaxed text-gray-500">The full 21-day, four-city winter plan with a prefilled planner.</span></Link>
          <Link href="/en/guide/china-travel-budget-2026" className="rounded-xl border border-[#E4D5B2] bg-[#FBF9F5] p-4 transition hover:border-[#D4A843] hover:bg-[#FBF3DD]"><strong className="block text-[13px] text-ink">China travel budget 2026 →</strong><span className="mt-1 block text-[11.5px] leading-relaxed text-gray-500">Daily costs, 21-day totals and a free PDF cheat sheet.</span></Link>
          <Link href="/en/hotel-guide" className="rounded-xl border border-[#E4D5B2] bg-[#FBF9F5] p-4 transition hover:border-[#D4A843] hover:bg-[#FBF3DD]"><strong className="block text-[13px] text-ink">Hotels for foreigners →</strong><span className="mt-1 block text-[11.5px] leading-relaxed text-gray-500">Avoid smoky rooms, fake reviews and the wrong neighbourhood.</span></Link>
          <Link href="/en/faq" className="rounded-xl border border-[#E4D5B2] bg-[#FBF9F5] p-4 transition hover:border-[#D4A843] hover:bg-[#FBF3DD]"><strong className="block text-[13px] text-ink">China travel FAQ →</strong><span className="mt-1 block text-[11.5px] leading-relaxed text-gray-500">Payments, eSIM, trains, language and emergency care.</span></Link>
          <Link href={plannerHref} className="rounded-xl border border-[#E4D5B2] bg-[#FBF9F5] p-4 transition hover:border-[#D4A843] hover:bg-[#FBF3DD]"><strong className="block text-[13px] text-ink">Plan your own route →</strong><span className="mt-1 block text-[11.5px] leading-relaxed text-gray-500">Pick cities and days; the planner inserts the transfers.</span></Link>
        </div>
      </section>

      <p className="mt-8 border-t border-[#EAE3D4] pt-4 text-[11px] leading-relaxed text-gray-400">
        China Quest · Travel guide · Last updated December 2026. Check current opening hours, visas and transport before booking.
      </p>
    </article>
  );
}
