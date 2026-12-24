#!/usr/bin/env node
/**
 * Pinterest — "Spring Festival 2027" themed set (5 pins, 1000×1500 each).
 * Bright cream-paper editorial layout: white frosted labels, navy serif headline,
 * gold capsule CTA, JOINCHINAQUEST.COM watermark, photo band with a frosted fact label.
 *
 * Usage: npm run pinterest:spring-collection
 *
 * Output:
 *   public/pinterest/spring-dinner.jpg
 *   public/pinterest/spring-temple-fair.jpg
 *   public/pinterest/spring-lanterns.jpg
 *   public/pinterest/spring-parade.jpg
 *   public/pinterest/spring-lion-dance.jpg
 *   public/pinterest/captions.md   (5 idempotent blocks)
 *   public/pinterest/CREDITS.md    (idempotent block)
 */
import fs from 'node:fs';
import fsp from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, '..');
const outDir = path.join(root, 'public', 'pinterest');
const captionsFile = path.join(outDir, 'captions.md');
const creditsFile = path.join(outDir, 'CREDITS.md');
const LINK = 'https://www.joinchinaquest.com/en/guide/china-spring-festival-2027';
const CTA = 'Read the Free Spring Festival Guide →';
await fsp.mkdir(outDir, { recursive: true });

const SANS = 'Helvetica, Arial, sans-serif';
const SERIF = 'Georgia, Times New Roman, serif';

const CARDS = [
  {
    slug: 'spring-dinner',
    pill: 'REUNION DINNER',
    titleLines: ['The Reunion Dinner:', 'China’s Most', 'Important Meal'],
    titleSize: 86,
    subtitle: 'Where to experience it as a traveler',
    photo: 'public/images/pinterest/spring/spring-dinner.jpg',
    focusY: 0.62,
    label: { kicker: 'NEW YEAR’S EVE · 5 FEB 2027', title: 'The reunion table', note: 'Fish, dumplings & hotpot' },
    strip: 'REUNION DINNER · WHERE TO GO · BOOKING TIPS',
    creditShort: 'PHOTO: CHANGE C.C / PEXELS',
    board: 'China Street Food & Cuisine',
    pinTitle: 'The Reunion Dinner: China’s Most Important Meal',
    pinDescription:
      'The reunion dinner — nian ye fan — is the meal that matters most in the Chinese calendar: a round table of fish, dumplings and hotpot on New Year’s Eve (5 February 2027). Here is what to expect, where travellers can join a family-style feast, and how to book ahead for Spring Festival 2027. Read the free guide for dates, cities and 7–12 day itineraries.',
    hashtags: '#ChineseNewYear #ReunionDinner #SpringFestival2027 #ChinaTravel #ChineseFood',
    creditLine: 'Pexels photo 32860317 — Change C.C / Pexels — https://www.pexels.com/photo/sumptuous-chinese-banquet-spread-on-large-table-32860317/'
  },
  {
    slug: 'spring-temple-fair',
    pill: 'TEMPLE FAIR',
    titleLines: ['Temple Fairs:', 'The Heart of Chinese', 'New Year'],
    titleSize: 82,
    subtitle: 'Lanterns, street food, and festive crowds',
    photo: 'public/images/pinterest/spring/spring-temple-fair.jpg',
    focusY: 0.45,
    label: { kicker: 'BEIJING · CHANGDIAN TEMPLE FAIR', title: 'Temple fair crowds', note: 'Snacks, lanterns & folk shows' },
    strip: 'TEMPLE FAIRS · STREET FOOD · WHAT TO EXPECT',
    creditShort: 'PHOTO: N509FZ / CC BY-SA 4.0',
    board: 'China Culture & Heritage',
    pinTitle: 'Temple Fairs: The Heart of Chinese New Year',
    pinDescription:
      'Temple fairs (miao hui) are the heart of Chinese New Year: red lanterns, sugar figures, street snacks and festive crowds — from Beijing’s Changdian fair in Liulichang to temple courtyards across the country. Find out when and where to go for Spring Festival 2027, what stays open, and how to plan a route with the free China Quest guide.',
    hashtags: '#SpringFestival2027 #TempleFair #ChineseNewYear #ChinaTravel #StreetFood',
    creditLine: 'Commons File:Liulichang East St during Changdian Temple Fair (20240210144753).jpg — N509FZ / CC BY-SA 4.0 — https://commons.wikimedia.org/wiki/File:Liulichang_East_St_during_Changdian_Temple_Fair_(20240210144753).jpg'
  },
  {
    slug: 'spring-lanterns',
    pill: 'LANTERN FESTIVAL',
    titleLines: ['China’s Most Magical', 'Lantern Festivals'],
    titleSize: 84,
    subtitle: 'Where to see them for Spring Festival 2027',
    photo: 'public/images/pinterest/spring/spring-lanterns.jpg',
    focusY: 0.55,
    label: { kicker: 'XI’AN · CITY WALL LANTERNS', title: 'The lantern dragon', note: 'Lantern fairs light up after dark' },
    strip: 'LANTERN FAIRS · XI’AN · SHANGHAI · 2027',
    creditShort: 'PHOTO: KIVINCHOA / CC BY-SA 4.0',
    board: 'China Travel Guides',
    pinTitle: 'China’s Most Magical Lantern Festivals',
    pinDescription:
      'From Xi’an’s lantern-lit City Wall to Shanghai’s Yu Garden, lantern festivals are the most magical nights of Spring Festival — and many run into the Lantern Festival on 20 February 2027. See where and when to catch them, plus 7–12 day itineraries and booking tips in the free Spring Festival 2027 guide.',
    hashtags: '#LanternFestival #SpringFestival2027 #XiAn #ChinaTravel #ChineseNewYear',
    creditLine: 'Commons File:Lantern dragon on the City wall of Xi\'an.JPG — Kivinchoa / CC BY-SA 4.0 — https://commons.wikimedia.org/wiki/File:Lantern_dragon_on_the_City_wall_of_Xi%27an.JPG'
  },
  {
    slug: 'spring-parade',
    pill: 'PARADES & FLOATS',
    titleLines: ['Spring Festival', 'Parades & Floats'],
    titleSize: 94,
    subtitle: 'The best cities for festive street parades',
    photo: 'public/images/pinterest/spring/spring-parade.jpg',
    focusY: 0.5,
    label: { kicker: 'GUANGZHOU · FLOAT PARADE', title: 'Spring Festival floats', note: 'Street parades & lion troupes' },
    strip: 'PARADES · FLOATS · HONG KONG · GUANGZHOU',
    creditShort: 'PHOTO: PQ77WD / CC BY-SA 4.0',
    board: 'China Travel Guides',
    pinTitle: 'Spring Festival Parades & Floats',
    pinDescription:
      'Spring Festival parades bring lion dances, drum troupes and giant flower floats to the streets — from Hong Kong’s Lunar New Year night parade to Guangzhou’s Chinese New Year parade. Here is when and where to watch for Spring Festival 2027, plus booking tips and routes from the free China Quest guide.',
    hashtags: '#SpringFestival2027 #ChineseNewYearParade #HongKong #Guangzhou #ChinaTravel',
    creditLine: 'Commons File:Float Guangzhou for the 1st. Guangzhou Chinese New Year Parade.jpg — PQ77wd / CC BY-SA 4.0 — https://commons.wikimedia.org/wiki/File:Float_Guangzhou_for_the_1st._Guangzhou_Chinese_New_Year_Parade.jpg'
  },
  {
    slug: 'spring-lion-dance',
    pill: 'LION DANCE',
    titleLines: ['Lion Dances:', 'Where to Watch', 'Them in China'],
    titleSize: 90,
    subtitle: 'Guangzhou, Foshan, Chaozhou and beyond',
    photo: 'public/images/pinterest/spring/spring-lion-dance.jpg',
    focusY: 0.25,
    label: { kicker: 'FOSHAN · ANCESTRAL TEMPLE', title: 'Cantonese lion dance', note: 'High-pole lion dancing' },
    strip: 'LION DANCE · FOSHAN · GUANGZHOU · CHAOZHOU',
    creditShort: 'PHOTO: HEXOCAT / CC BY-SA 4.0',
    board: 'China Culture & Heritage',
    pinTitle: 'Lion Dances: Where to Watch Them in China',
    pinDescription:
      'Lion dances (xing shi) are the sound of Spring Festival in Guangdong: drumbeats, high-pole leaps and red lanterns from Foshan’s ancestral temple to Guangzhou and Chaozhou. Find where to watch lion dances for Spring Festival 2027, when to go, and 7–12 day itineraries in the free China Quest guide.',
    hashtags: '#LionDance #SpringFestival2027 #Foshan #Guangzhou #ChinaTravel',
    creditLine: 'Commons File:佛山祖庙的醒狮表演 (Lion Dance at Foshan Ancestral Temple).jpg — Hexocat / CC BY-SA 4.0 — https://commons.wikimedia.org/wiki/File:%E4%BD%9B%E5%B1%B1%E7%A5%96%E5%BA%99%E7%9A%84%E9%86%92%E7%8B%AE%E8%A1%A8%E6%BC%94_(Lion_Dance_at_Foshan_Ancestral_Temple).jpg'
  }
];

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

async function heroBuffer(card) {
  const file = path.join(root, card.photo);
  if (!fs.existsSync(file)) throw new Error(`Missing photo: ${card.photo}`);
  const meta = await sharp(file).metadata();
  const aspect = 888 / 420;
  let cw = meta.width;
  let ch = Math.round(cw / aspect);
  if (ch > meta.height) {
    ch = meta.height;
    cw = Math.round(ch * aspect);
  }
  const left = Math.round((meta.width - cw) / 2);
  const top = Math.round((meta.height - ch) * (card.focusY ?? 0.5));
  return sharp(file)
    .extract({ left, top, width: cw, height: ch })
    .resize(1776, 840, { fit: 'fill' })
    .modulate({ brightness: 1.03, saturation: 1.05 })
    .jpeg({ quality: 92, mozjpeg: true })
    .toBuffer();
}

function buildSvg(card, heroUri) {
  const size = card.titleSize;
  const lineHeight = Math.round(size * 1.03);
  const lines = card.titleLines;
  const capBlock = (lines.length - 1) * lineHeight + size;
  const subGap = 46;
  const blockH = capBlock + subGap + 28;
  const top = 150 + (640 - 150 - blockH) / 2;
  const firstBaseline = top + size * 0.82;
  const subBaseline = top + capBlock + subGap + 22;

  const titleSvg = lines
    .map((l, i) => `<text x="58" y="${Math.round(firstBaseline + i * lineHeight)}" font-size="${size}">${esc(l)}</text>`)
    .join('\n    ');

  const pillW = 40 + card.pill.length * 8.4;
  const pillX = 948 - pillW;

  return `<svg xmlns="http://www.w3.org/2000/svg" width="1000" height="1500" viewBox="0 0 1000 1500">
  <defs>
    <linearGradient id="button" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stop-color="#F8E6B7"/><stop offset="1" stop-color="#DEB767"/>
    </linearGradient>
    <filter id="panelShadow" x="-20%" y="-20%" width="140%" height="160%">
      <feDropShadow dx="0" dy="8" stdDeviation="10" flood-color="#173042" flood-opacity=".16"/>
    </filter>
    <filter id="buttonShadow" x="-20%" y="-20%" width="140%" height="170%">
      <feDropShadow dx="0" dy="8" stdDeviation="9" flood-color="#6F4E14" flood-opacity=".28"/>
    </filter>
    <filter id="photoShadow" x="-8%" y="-16%" width="116%" height="142%">
      <feDropShadow dx="0" dy="10" stdDeviation="13" flood-color="#173042" flood-opacity=".18"/>
    </filter>
    <clipPath id="heroClip"><rect x="56" y="650" width="888" height="420" rx="28"/></clipPath>
  </defs>

  <!-- warm paper base + soft decorative rings -->
  <rect width="1000" height="1500" fill="#F6F0E4"/>
  <circle cx="905" cy="110" r="228" fill="#EADCC3" opacity=".42"/>
  <circle cx="905" cy="110" r="164" fill="none" stroke="#D9B56A" stroke-opacity=".38" stroke-width="1.5"/>
  <circle cx="905" cy="110" r="268" fill="none" stroke="#FFFFFF" stroke-opacity=".55" stroke-width="20"/>
  <circle cx="20" cy="1360" r="170" fill="#E9DCC5" opacity=".3"/>
  <path d="M-20 1210 C 120 1170 220 1250 330 1212" fill="none" stroke="#D9B56A" stroke-opacity=".26" stroke-width="2" stroke-dasharray="4 9"/>

  <!-- eyebrow pill + theme pill -->
  <g font-family="${SANS}">
    <rect x="52" y="44" width="372" height="44" rx="22" fill="#FFFFFF" fill-opacity=".92" filter="url(#panelShadow)"/>
    <circle cx="78" cy="66" r="10" fill="none" stroke="#B0812F" stroke-width="1.7"/>
    <path d="M73 69l8-10 4 7" fill="none" stroke="#2B5B84" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"/>
    <text x="98" y="72" font-size="11.5" font-weight="800" letter-spacing="2.2" fill="#2B5B84">SPRING FESTIVAL 2027</text>

    <rect x="${pillX}" y="44" width="${pillW}" height="44" rx="22" fill="#FFFFFF" fill-opacity=".92" filter="url(#panelShadow)"/>
    <text x="${pillX + pillW / 2}" y="72" text-anchor="middle" font-size="11" font-weight="800" letter-spacing="1.9" fill="#8A6A25">${esc(card.pill)}</text>
  </g>

  <!-- headline + subtitle -->
  <g font-family="${SERIF}" font-weight="700" letter-spacing="-2" fill="#183341">
    ${titleSvg}
  </g>
  <text x="60" y="${Math.round(subBaseline)}" font-family="${SANS}" font-size="25" font-weight="600" fill="#526574">${esc(card.subtitle)}</text>

  <!-- hero photo -->
  <rect x="56" y="650" width="888" height="420" rx="28" fill="#1A1210" filter="url(#photoShadow)"/>
  <image href="${heroUri}" x="56" y="650" width="888" height="420" preserveAspectRatio="xMidYMid slice" clip-path="url(#heroClip)"/>
  <rect x="56.6" y="650.6" width="886.8" height="418.8" rx="27.4" fill="none" stroke="#FFFFFF" stroke-opacity=".5" stroke-width="1.2"/>

  <!-- frosted fact label on photo -->
  <g font-family="${SANS}">
    <rect x="84" y="952" width="340" height="94" rx="20" fill="#FFFFFF" fill-opacity=".93" filter="url(#panelShadow)"/>
    <text x="106" y="980" font-size="9.8" font-weight="800" letter-spacing="1.8" fill="#B0812F">${esc(card.label.kicker)}</text>
    <text x="106" y="1010" font-family="${SERIF}" font-size="23.5" font-weight="700" fill="#183341">${esc(card.label.title)}</text>
    <text x="106" y="1031" font-size="11.4" font-weight="600" fill="#526574">${esc(card.label.note)}</text>
  </g>

  <!-- CTA -->
  <rect x="180" y="1116" width="640" height="78" rx="39" fill="url(#button)" filter="url(#buttonShadow)"/>
  <text x="500" y="1164" text-anchor="middle" font-family="${SANS}" font-size="21.5" font-weight="900" fill="#17384A" letter-spacing=".1">${esc(CTA)}</text>

  <!-- topic strip -->
  <text x="500" y="1268" text-anchor="middle" font-family="${SANS}" font-size="11" font-weight="800" letter-spacing="2.6" fill="#A89154">${esc(card.strip)}</text>

  <!-- footer watermark -->
  <g font-family="${SANS}">
    <rect x="150" y="1322" width="700" height="86" rx="20" fill="#FFFFFF" fill-opacity=".92" filter="url(#panelShadow)"/>
    <text x="500" y="1358" text-anchor="middle" font-size="14" font-weight="800" letter-spacing="2.6" fill="#2B5B84">JOINCHINAQUEST.COM</text>
    <text x="500" y="1386" text-anchor="middle" font-size="9.2" font-weight="700" letter-spacing="1.1" fill="#6B7D88">CHINA QUEST · SPRING FESTIVAL 2027 GUIDE · ${esc(card.creditShort)}</text>
  </g>
  <text x="500" y="1448" text-anchor="middle" font-family="${SANS}" font-size="9" font-weight="700" letter-spacing="1.6" fill="#9AA6AC">SPRING FESTIVAL 2027 · 5–13 FEBRUARY · CHINA</text>
</svg>`;
}

const results = [];
for (const card of CARDS) {
  const hero = await heroBuffer(card);
  const heroUri = `data:image/jpeg;base64,${hero.toString('base64')}`;
  const outFile = path.join(outDir, `${card.slug}.jpg`);
  await sharp(Buffer.from(buildSvg(card, heroUri))).jpeg({ quality: 94, mozjpeg: true }).toFile(outFile);
  const meta = await sharp(outFile).metadata();
  results.push({ card, outFile, meta });
  console.log(`  ${card.slug}.jpg  ${meta.width}×${meta.height}`);
}

// captions.md — 5 idempotent blocks
let captions = fs.existsSync(captionsFile) ? await fsp.readFile(captionsFile, 'utf8') : '# Pinterest captions\n';
for (const card of CARDS) {
  const start = `<!-- pin:${card.slug}:start -->`;
  const end = `<!-- pin:${card.slug}:end -->`;
  const block = `${start}
## ${card.pinTitle}

- **Image**: \`public/pinterest/${card.slug}.jpg\`
- **Board**: ${card.board}
- **Title**: ${card.pinTitle}
- **Description**: ${card.pinDescription}
- **Link**: ${LINK}
- **Hashtags**: ${card.hashtags}

${end}`;
  const re = new RegExp(`${start}[\\s\\S]*?${end}`);
  captions = re.test(captions) ? captions.replace(re, block) : `${captions.trim()}\n\n${block}\n`;
}
await fsp.writeFile(captionsFile, `${captions.trim()}\n`);

// CREDITS.md — one idempotent block for the themed set
const creditsBlock = `## Spring Festival 2027 — themed pin set (5)
${CARDS.map((c) => `- \`${c.slug}.jpg\`: ${c.creditLine}`).join('\n')}
- layout + copy: China Quest original`;
let credits = fs.existsSync(creditsFile) ? await fsp.readFile(creditsFile, 'utf8') : '# Pinterest image credits\n';
const credRe = /## Spring Festival 2027 — themed pin set \(5\)\n[\s\S]*?(?=\n## |$)/;
credits = credRe.test(credits) ? credits.replace(credRe, creditsBlock) : `${credits.trim()}\n\n${creditsBlock}\n`;
await fsp.writeFile(creditsFile, `${credits.trim()}\n`);

console.log(`\nGenerated ${results.length} themed pins (1000×1500) + captions.md + CREDITS.md`);
