import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { SITE_URL } from '@/lib/site';
import { faqRichToPlain } from '@/lib/faq-rich';
import FaqAccordion, { type FaqItem } from '@/components/FaqAccordion';

const PATH = '/en/guide/china-travel-budget-2026';
const TITLE = 'China Travel Budget 2026: Daily Costs by City & Style';
const DESCRIPTION =
  'A practical China travel budget for 2026: daily costs in Beijing, Shanghai, Xi’an and Chengdu, 7/10/14/21-day totals, hidden fees and a free PDF cheat sheet.';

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

const CITIES = [
  ['Beijing', 'US$85–105', 'US$160–200', 'US$320–430', 'Hostel beds and metro are good value; the Great Wall transfer is the main extra.'],
  ['Shanghai', 'US$90–110', 'US$170–220', 'US$340–460', 'The most expensive city on this list. Stay near a metro, not necessarily on the Bund.'],
  ['Xi’an', 'US$65–85', 'US$130–165', 'US$260–350', 'Cheap food and taxis; Terracotta Army transport is the biggest day cost.'],
  ['Chengdu', 'US$65–85', 'US$125–160', 'US$250–340', 'Teahouses and noodles are cheap. Panda base and day trips add the most.'],
  ['Guilin / Yangshuo', 'US$55–75', 'US$115–150', 'US$230–310', 'Lower hotel costs; scenic transfers and guided river trips add up.'],
  ['Zhangjiajie', 'US$60–80', 'US$120–155', 'US$240–330', 'Park tickets and cable cars are the variable. Staying inside Wulingyuan saves time.']
] as const;

const TOTALS = [
  ['7 days', 'US$500–800', 'US$1,000–1,500', 'US$2,100–3,200'],
  ['10 days', 'US$700–1,100', 'US$1,400–2,100', 'US$3,000–4,500'],
  ['14 days', 'US$1,000–1,500', 'US$2,000–2,900', 'US$4,200–6,200'],
  ['21 days', 'US$1,500–2,300', 'US$3,000–4,300', 'US$6,300–9,300']
] as const;

const BREAKDOWN = [
  ['Accommodation', 'US$55–90', 'Hostel private room / simple 3-star double, per person sharing'],
  ['Food', 'US$20–35', 'Local breakfast, casual lunch, one proper dinner and coffee'],
  ['Local transport', 'US$5–10', 'Metro and the occasional DiDi; not airport transfers every day'],
  ['Attractions', 'US$10–25', 'One major sight most days, averaged across museum and park days'],
  ['Miscellaneous', 'US$5–15', 'eSIM, laundry, water, pharmacy and small buffer']
] as const;

const FAQS: FaqItem[] = [
  {
    id: 'faq-daily-cost',
    q: 'How much does China cost per day in 2026?',
    a: 'For a solo traveller sharing a double room, budget about US$60–90 per day, mid-range US$130–180 and comfortable US$260–400. A solo traveller in a single room pays more. These figures exclude international flights and major intercity transport.'
  },
  {
    id: 'faq-cheap',
    q: 'Is China cheap for tourists now?',
    a: 'Still good value outside the biggest cities, but not as cheap as older guides suggest. Hotels, tickets and airport transfers have risen. Food and metro travel remain inexpensive; premium hotels and private guides are where budgets jump.'
  },
  {
    id: 'faq-cash',
    q: 'Do I need cash in China?',
    a: 'Very little. Alipay and WeChat Pay linked to a foreign card cover almost everything. Carry RMB 300–500 as backup for small vendors, rural areas or a phone battery failure. Tell your bank you are travelling and keep a second card separate.'
  },
  {
    id: 'faq-three-weeks',
    q: 'How much should I budget for 3 weeks in China?',
    a: 'A realistic 21-day mid-range budget is US$3,000–4,300 per person sharing a room, including high-speed trains, one domestic flight, hotels, food and attractions. Budget travel can land near US$1,500–2,300; comfortable travel starts around US$6,300.'
  },
  {
    id: 'faq-hidden',
    q: 'What costs do China travel budgets usually miss?',
    a: 'Travel insurance, visa fees if your passport needs one, airport transfers, peak-holiday hotel surcharges, ATM/card fees, and the cost of changing plans. Add a 10–15% buffer rather than budgeting to the last dollar.'
  }
];

export default function ChinaTravelBudgetPage({ params }: { params: { locale: string } }) {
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
    publisher: { '@type': 'Organization', name: 'China Quest', url: SITE_URL }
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
        <p className="text-[10px] font-semibold uppercase tracking-[0.24em] text-[#A89154]">Money guide · Updated December 2026</p>
        <h1 className="mt-2 max-w-3xl font-serif-cn text-[30px] font-semibold leading-[1.18] text-ink sm:text-[42px]">{TITLE}</h1>
        <p className="mt-4 max-w-3xl text-[15px] leading-[1.9] text-[#526574]">{DESCRIPTION}</p>
        <div className="mt-5 flex flex-wrap gap-2 text-[11.5px] text-gray-500">
          <span className="rounded-full bg-white px-3 py-1.5">Per person, per day</span>
          <span className="rounded-full bg-white px-3 py-1.5">Excludes international flights</span>
          <span className="rounded-full bg-white px-3 py-1.5">2026 prices</span>
        </div>
        <div className="mt-6 flex flex-wrap gap-2">
          <a href="/downloads/china-travel-budget-2026.pdf" download className="inline-flex items-center gap-2 rounded-full bg-glaze px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-glaze-dark">
            Download the free PDF <span aria-hidden="true">↓</span>
          </a>
          <Link href={plannerHref} className="inline-flex items-center gap-2 rounded-full border border-[#D4A843] bg-white px-5 py-3 text-sm font-semibold text-[#8A6A25] transition hover:bg-[#FBF3DD]">
            Build a budgeted route <span aria-hidden="true">→</span>
          </Link>
        </div>
      </header>

      <section className="mt-10 rounded-2xl border border-[#E4D5B2] bg-white p-5 sm:p-6">
        <h2 className="font-serif-cn text-[22px] font-semibold text-ink">The number to remember</h2>
        <p className="mt-2 text-[14px] leading-[1.9] text-[#526574]">
          A comfortable independent trip, not luxury and not hostelling, lands around <strong className="text-ink">US$130–180 per person per day</strong> in the main cities. Add US$300–500 for the intercity trains and one flight on a three-week route. If your total is far below that, you are either travelling very cheaply or leaving out airport transfers, travel insurance and paid attractions.
        </p>
      </section>

      <section className="mt-10">
        <h2 className="font-serif-cn text-[24px] font-semibold text-ink">Daily budget by city</h2>
        <p className="mt-1 text-[12px] text-gray-500">Per person, double occupancy, excluding intercity transport and international flights.</p>
        <div className="mt-4 overflow-x-auto rounded-xl border border-gray-200">
          <table className="w-full min-w-[720px] text-left text-[12.5px]">
            <thead className="bg-[#F7F3EA] text-[10px] uppercase tracking-[0.12em] text-[#8A6A25]">
              <tr><th className="px-3 py-2">City</th><th className="px-3 py-2">Budget</th><th className="px-3 py-2">Mid-range</th><th className="px-3 py-2">Comfortable</th><th className="px-3 py-2">Main cost driver</th></tr>
            </thead>
            <tbody className="divide-y divide-gray-100 bg-white text-[#526574]">
              {CITIES.map(([city, budget, mid, comfort, note]) => (
                <tr key={city}><td className="px-3 py-2 font-semibold text-ink">{city}</td><td className="whitespace-nowrap px-3 py-2">{budget}</td><td className="whitespace-nowrap px-3 py-2">{mid}</td><td className="whitespace-nowrap px-3 py-2">{comfort}</td><td className="px-3 py-2">{note}</td></tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="mt-10">
        <h2 className="font-serif-cn text-[24px] font-semibold text-ink">What a mid-range day actually buys</h2>
        <div className="mt-3 overflow-hidden rounded-xl border border-gray-200">
          <table className="w-full text-left text-[12.5px]">
            <thead className="bg-[#F7F3EA] text-[10px] uppercase tracking-[0.12em] text-[#8A6A25]">
              <tr><th className="px-3 py-2">Category</th><th className="px-3 py-2">Per day</th><th className="px-3 py-2">Assumption</th></tr>
            </thead>
            <tbody className="divide-y divide-gray-100 bg-white text-[#526574]">
              {BREAKDOWN.map(([cat, cost, note]) => (
                <tr key={cat}><td className="px-3 py-2 font-semibold text-ink">{cat}</td><td className="whitespace-nowrap px-3 py-2">{cost}</td><td className="px-3 py-2">{note}</td></tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-2 text-[11px] leading-relaxed text-gray-400">Solo travellers usually pay 20–40% more per day because a double room is not shared.</p>
      </section>

      <section className="mt-10">
        <h2 className="font-serif-cn text-[24px] font-semibold text-ink">Total trip cost</h2>
        <div className="mt-3 overflow-hidden rounded-xl border border-gray-200">
          <table className="w-full text-left text-[12.5px]">
            <thead className="bg-[#F7F3EA] text-[10px] uppercase tracking-[0.12em] text-[#8A6A25]">
              <tr><th className="px-3 py-2">Length</th><th className="px-3 py-2">Budget</th><th className="px-3 py-2">Mid-range</th><th className="px-3 py-2">Comfortable</th></tr>
            </thead>
            <tbody className="divide-y divide-gray-100 bg-white text-[#526574]">
              {TOTALS.map(([duration, budget, mid, comfort]) => (
                <tr key={duration}><td className="px-3 py-2 font-semibold text-ink">{duration}</td><td className="whitespace-nowrap px-3 py-2">{budget}</td><td className="whitespace-nowrap px-3 py-2">{mid}</td><td className="whitespace-nowrap px-3 py-2">{comfort}</td></tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-2 text-[11px] leading-relaxed text-gray-400">Estimates include intercity trains or one flight where relevant, but exclude international flights and travel insurance.</p>
      </section>

      <section className="mt-10 grid gap-3 sm:grid-cols-2">
        <div className="rounded-2xl border border-[#E4D5B2] bg-white p-4">
          <h2 className="font-serif-cn text-[20px] font-semibold text-ink">Where budgets go wrong</h2>
          <ul className="mt-2 space-y-1.5 text-[12.5px] leading-[1.8] text-[#526574]">
            <li>Airport transfers, especially late arrivals.</li>
            <li>Peak-holiday hotel prices around Lunar New Year.</li>
            <li>ATM and foreign-card fees on small withdrawals.</li>
            <li>Changing train tickets at short notice.</li>
            <li>Travel insurance and visa costs left out entirely.</li>
          </ul>
        </div>
        <div className="rounded-2xl border border-[#E4D5B2] bg-white p-4">
          <h2 className="font-serif-cn text-[20px] font-semibold text-ink">Where to save without ruining the trip</h2>
          <ul className="mt-2 space-y-1.5 text-[12.5px] leading-[1.8] text-[#526574]">
            <li>Stay near a metro, not on the most famous street.</li>
            <li>Book museums and trains directly, not through resellers.</li>
            <li>Eat a proper local lunch; dinner prices rise fast.</li>
            <li>Take high-speed trains instead of short-haul flights.</li>
            <li>Use one premium experience per city, not five.</li>
          </ul>
        </div>
      </section>

      <section className="mt-10 rounded-2xl bg-[#2B5B84] p-5 text-white sm:p-7">
        <h2 className="font-serif-cn text-[22px] font-semibold">A 21-day mid-range example</h2>
        <p className="mt-2 text-[13px] leading-[1.85] text-white/85">Beijing 5 nights, Xi’an 4, Chengdu 5 and Shanghai 6. Two high-speed trains, one domestic flight, hotels, food and normal attraction entry.</p>
        <p className="mt-4 font-serif-cn text-[34px] font-semibold">US$3,000–4,300</p>
        <p className="text-[11.5px] text-white/65">per person, sharing a room, excluding international flights</p>
        <div className="mt-4 flex flex-wrap gap-2">
          <Link href="/en/guide/3-weeks-china-winter-itinerary" className="rounded-full bg-white px-4 py-2.5 text-[12.5px] font-semibold text-glaze transition hover:bg-[#FBF3DD]">See the full route →</Link>
          <a href="/downloads/china-travel-budget-2026.pdf" download className="rounded-full border border-white/35 px-4 py-2.5 text-[12.5px] font-semibold text-white transition hover:bg-white/10">Download PDF ↓</a>
        </div>
      </section>

      <section className="mt-10">
        <h2 className="font-serif-cn text-[24px] font-semibold text-ink">Budget FAQ</h2>
        <div className="mt-3 rounded-xl border border-[#EAE3D4] bg-white px-4">
          <FaqAccordion items={FAQS} defaultOpen={0} />
        </div>
      </section>

      <section className="mt-10">
        <h2 className="font-serif-cn text-[24px] font-semibold text-ink">Related planning pages</h2>
        <div className="mt-3 grid gap-2 sm:grid-cols-2">
          <Link href="/en/guide/3-weeks-china-winter-itinerary" className="rounded-xl border border-[#E4D5B2] bg-[#FBF9F5] p-4 transition hover:border-[#D4A843] hover:bg-[#FBF3DD]"><strong className="block text-[13px] text-ink">3 Weeks in China in January →</strong><span className="mt-1 block text-[11.5px] leading-relaxed text-gray-500">The exact 21-day route this budget is based on.</span></Link>
          <Link href="/en/hotel-guide" className="rounded-xl border border-[#E4D5B2] bg-[#FBF9F5] p-4 transition hover:border-[#D4A843] hover:bg-[#FBF3DD]"><strong className="block text-[13px] text-ink">Hotels for foreigners →</strong><span className="mt-1 block text-[11.5px] leading-relaxed text-gray-500">How to avoid smoky rooms and fake reviews.</span></Link>
          <Link href="/en/faq" className="rounded-xl border border-[#E4D5B2] bg-[#FBF9F5] p-4 transition hover:border-[#D4A843] hover:bg-[#FBF3DD]"><strong className="block text-[13px] text-ink">China travel FAQ →</strong><span className="mt-1 block text-[11.5px] leading-relaxed text-gray-500">Payments, eSIM, trains and emergency care.</span></Link>
          <Link href="/en/guide/china-winter-travel" className="rounded-xl border border-[#E4D5B2] bg-[#FBF9F5] p-4 transition hover:border-[#D4A843] hover:bg-[#FBF3DD]"><strong className="block text-[13px] text-ink">China Winter Travel 2026/27 →</strong><span className="mt-1 block text-[11.5px] leading-relaxed text-gray-500">Snow, hot springs, warm escapes and Spring Festival costs and routes.</span></Link>
          <Link href="/en/guide/china-spring-festival-2027" className="rounded-xl border border-[#E4D5B2] bg-[#FBF9F5] p-4 transition hover:border-[#D4A843] hover:bg-[#FBF3DD]"><strong className="block text-[13px] text-ink">China Spring Festival 2027 →</strong><span className="mt-1 block text-[11.5px] leading-relaxed text-gray-500">2027 dates, best cities, booking timeline and 7-, 10- or 12-day routes.</span></Link>
          <Link href={plannerHref} className="rounded-xl border border-[#E4D5B2] bg-[#FBF9F5] p-4 transition hover:border-[#D4A843] hover:bg-[#FBF3DD]"><strong className="block text-[13px] text-ink">Plan a budgeted route →</strong><span className="mt-1 block text-[11.5px] leading-relaxed text-gray-500">Set your cities and days, then fill in real places.</span></Link>
        </div>
      </section>

      <p className="mt-8 border-t border-[#EAE3D4] pt-4 text-[11px] leading-relaxed text-gray-400">
        China Quest · Travel budget guide · Last updated December 2026. Prices are planning estimates, not quotes. Check current fares and hotel rates before booking.
      </p>
    </article>
  );
}
