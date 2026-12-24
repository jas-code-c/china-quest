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
    focusY: 0.30,
    label: { kicker: 'FOSHAN · WONG FEI-HONG SCHOOL', title: 'Cantonese lion dance', note: 'High-pole lion dancing' },
    strip: 'LION DANCE · FOSHAN · GUANGZHOU · CHAOZHOU',
    creditShort: 'PHOTO: LUKWO RUO SHUMA SIMONZ / CC BY-SA 4.0',
    board: 'China Culture & Heritage',
    pinTitle: 'Lion Dances: Where to Watch Them in China',
    pinDescription:
      'Lion dances (xing shi) are the sound of Spring Festival in Guangdong: drumbeats, high-pole leaps and red lanterns from Foshan’s ancestral temple to Guangzhou and Chaozhou. Find where to watch lion dances for Spring Festival 2027, when to go, and 7–12 day itineraries in the free China Quest guide.',
    hashtags: '#LionDance #SpringFestival2027 #Foshan #Guangzhou #ChinaTravel',
    creditLine: 'Commons File:GD 廣東 Guangdong FS 佛山 Foshan 南海區 Nanhai 西樵山 Xiqiao Mountain 黃飛鴻獅藝武術館 Wong Fei-hong Lion Dance & Martial Arts School 操場 playground square 表演 show time June 2023 Px3 25.jpg — Lukwo RuoShuma Simonz / CC BY-SA 4.0 — https://commons.wikimedia.org/wiki/File:GD_%E5%BB%A3%E6%9D%B1_Guangdong_FS_%E4%BD%9B%E5%B1%B1_Foshan_%E5%8D%97%E6%B5%B7%E5%8D%80_Nanhai_%E8%A5%BF%E6%A8%B5%E5%B1%B1_Xiqiao_Mountain_%E9%BB%83%E9%A3%9B%E9%B4%BB%E7%8D%85%E8%97%9D%E6%AD%A6%E8%A1%93%E9%A4%A8_Wong_Fei-hong_Lion_Dance_%26_Martial_Arts_School_%E6%93%8D%E5%A0%B4_playground_square_%E8%A1%A8%E6%BC%94_show_time_June_2023_Px3_25.jpg'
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

/* ---------- Spring Festival (年味) decorations ---------- */
const CREAM = '#F6F0E4';
const RED = '#C8322B';
const RED_DEEP = '#A9281F';
const GOLD = '#D9B56A';
const GOLD_LIGHT = '#F3D38C';
const FU_FONT = "Songti SC, STSong, SimSun, serif";

/** Circular paper-cut window flower (窗花), centred at cx,cy with radius r. */
function papercut(cx, cy, r) {
  const f = (v) => v.toFixed(1);
  let g = `<g transform="translate(${cx} ${cy})">`;
  g += `<circle r="${f(r)}" fill="${RED}"/>`;
  // scalloped outer edge
  for (let i = 0; i < 20; i++) {
    const a = (i / 20) * Math.PI * 2;
    g += `<circle cx="${f(Math.cos(a) * r)}" cy="${f(Math.sin(a) * r)}" r="${f(r * 0.075)}" fill="${CREAM}"/>`;
  }
  // gold rim
  g += `<circle r="${f(r * 0.855)}" fill="none" stroke="${GOLD_LIGHT}" stroke-width="${f(r * 0.022)}" opacity=".9"/>`;
  // ring of petals (cream cut-outs)
  for (let i = 0; i < 12; i++) {
    const ang = (i / 12) * 360;
    g += `<ellipse cx="0" cy="${f(-r * 0.6)}" rx="${f(r * 0.08)}" ry="${f(r * 0.165)}" fill="${CREAM}" transform="rotate(${ang})"/>`;
    g += `<ellipse cx="0" cy="${f(-r * 0.6)}" rx="${f(r * 0.028)}" ry="${f(r * 0.07)}" fill="${RED}" transform="rotate(${ang})"/>`;
    // small diamond between petals
    const rad = ((i + 0.5) / 12) * Math.PI * 2;
    g += `<rect x="${f(-r * 0.055)}" y="${f(-r * 0.055)}" width="${f(r * 0.11)}" height="${f(r * 0.11)}" fill="${CREAM}" transform="translate(${f(Math.cos(rad) * r * 0.55)} ${f(Math.sin(rad) * r * 0.55)}) rotate(45)"/>`;
  }
  // inner flower
  g += `<circle r="${f(r * 0.36)}" fill="none" stroke="${CREAM}" stroke-width="${f(r * 0.03)}" opacity=".92"/>`;
  for (let i = 0; i < 8; i++) {
    const ang = (i / 8) * 360;
    g += `<ellipse cx="0" cy="${f(-r * 0.245)}" rx="${f(r * 0.05)}" ry="${f(r * 0.095)}" fill="${CREAM}" transform="rotate(${ang})"/>`;
  }
  g += `<circle r="${f(r * 0.15)}" fill="${CREAM}"/>`;
  g += `<circle r="${f(r * 0.085)}" fill="${RED}"/>`;
  g += '</g>';
  return g;
}

/** Red diamond 福 sticker, upright character, slight tilt. */
function fuSticker(cx, cy, side, tilt = -5) {
  const h = side / 2;
  return `<g filter="url(#stickerShadow)">
    <g transform="translate(${cx} ${cy}) rotate(${45 + tilt})">
      <rect x="${-h}" y="${-h}" width="${side}" height="${side}" rx="5" fill="url(#fuRed)"/>
      <rect x="${-h + 4.5}" y="${-h + 4.5}" width="${side - 9}" height="${side - 9}" rx="3" fill="none" stroke="${GOLD_LIGHT}" stroke-width="1.8" opacity=".95"/>
    </g>
    <text x="${cx}" y="${cy + side * 0.25}" text-anchor="middle" font-family="${FU_FONT}" font-weight="900" font-size="${side * 0.62}" fill="${GOLD_LIGHT}">福</text>
  </g>`;
}

/** Hanging red lantern. topY = string start y. */
function lantern(cx, topY, w, h, stringLen, tasselLen) {
  const bt = topY + stringLen;
  const cy = bt + h / 2;
  const f = (v) => v.toFixed(1);
  const capW = w * 0.46;
  let g = `<g>`;
  g += `<line x1="${cx}" y1="${topY}" x2="${cx}" y2="${bt}" stroke="${RED_DEEP}" stroke-width="2"/>`;
  g += `<rect x="${f(cx - capW / 2)}" y="${bt - 5}" width="${f(capW)}" height="8" rx="2.5" fill="url(#goldCap)"/>`;
  g += `<ellipse cx="${cx}" cy="${f(cy)}" rx="${f(w / 2)}" ry="${f(h / 2)}" fill="url(#lanternRed)"/>`;
  g += `<ellipse cx="${cx}" cy="${f(cy)}" rx="${f(w / 2)}" ry="${f(h / 2)}" fill="none" stroke="${RED_DEEP}" stroke-width="1.4" opacity=".55"/>`;
  g += `<ellipse cx="${cx}" cy="${f(cy)}" rx="${f(w / 3.1)}" ry="${f(h / 2)}" fill="none" stroke="${GOLD_LIGHT}" stroke-width="1.3" opacity=".62"/>`;
  g += `<ellipse cx="${cx}" cy="${f(cy)}" rx="${f(w / 9)}" ry="${f(h / 2)}" fill="none" stroke="${GOLD_LIGHT}" stroke-width="1.1" opacity=".52"/>`;
  g += `<rect x="${f(cx - capW / 2)}" y="${f(bt + h - 3)}" width="${f(capW)}" height="8" rx="2.5" fill="url(#goldCap)"/>`;
  // tassel
  const ty = bt + h + 5;
  g += `<line x1="${cx}" y1="${ty}" x2="${cx}" y2="${ty + tasselLen * 0.28}" stroke="${GOLD}" stroke-width="2"/>`;
  g += `<circle cx="${cx}" cy="${f(ty + tasselLen * 0.28 + 3)}" r="3.4" fill="${GOLD}"/>`;
  g += `<line x1="${cx}" y1="${f(ty + tasselLen * 0.28 + 6)}" x2="${cx}" y2="${ty + tasselLen}" stroke="${RED}" stroke-width="3" stroke-linecap="round"/>`;
  g += `<line x1="${cx - 4}" y1="${f(ty + tasselLen * 0.58)}" x2="${cx - 4}" y2="${ty + tasselLen}" stroke="${RED}" stroke-width="1.6" stroke-linecap="round" opacity=".8"/>`;
  g += `<line x1="${cx + 4}" y1="${f(ty + tasselLen * 0.58)}" x2="${cx + 4}" y2="${ty + tasselLen}" stroke="${RED}" stroke-width="1.6" stroke-linecap="round" opacity=".8"/>`;
  g += '</g>';
  return g;
}

/** Small gold auspicious-cloud curl pair, centred at cx,cy. */
function cloudCurl(cx, cy, s, flip = 1) {
  return `<g transform="translate(${cx} ${cy}) scale(${flip} 1)" fill="none" stroke="${GOLD}" stroke-width="${(2.4 / s).toFixed(2)}" stroke-linecap="round" opacity=".85">
    <path d="M ${-34 * s} 0 H ${-6 * s} C ${2 * s} 0 ${2 * s} ${-13 * s} ${-8 * s} ${-13 * s} C ${-17 * s} ${-13 * s} ${-17 * s} ${-1 * s} ${-8 * s} ${-1 * s}"/>
    <path d="M ${-6 * s} 0 C ${4 * s} 0 ${4 * s} ${13 * s} ${14 * s} ${13 * s} C ${24 * s} ${13 * s} ${24 * s} ${2 * s} ${15 * s} ${2 * s}"/>
    <path d="M ${14 * s} ${13 * s} H ${34 * s}"/>
  </g>`;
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
    <linearGradient id="lanternRed" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stop-color="#B3261E"/><stop offset=".5" stop-color="#E04336"/><stop offset="1" stop-color="#B3261E"/>
    </linearGradient>
    <linearGradient id="goldCap" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stop-color="#C79A45"/><stop offset=".5" stop-color="#F3D38C"/><stop offset="1" stop-color="#C79A45"/>
    </linearGradient>
    <linearGradient id="fuRed" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#D8463A"/><stop offset="1" stop-color="#B02B22"/>
    </linearGradient>
    <filter id="stickerShadow" x="-30%" y="-30%" width="160%" height="170%">
      <feDropShadow dx="0" dy="4" stdDeviation="5" flood-color="#3A0E0A" flood-opacity=".35"/>
    </filter>
  </defs>

  <!-- warm paper base + soft decorative rings -->
  <rect width="1000" height="1500" fill="#F6F0E4"/>
  <circle cx="905" cy="110" r="228" fill="#EADCC3" opacity=".42"/>
  <circle cx="905" cy="110" r="164" fill="none" stroke="#D9B56A" stroke-opacity=".38" stroke-width="1.5"/>
  <circle cx="905" cy="110" r="268" fill="none" stroke="#FFFFFF" stroke-opacity=".55" stroke-width="20"/>
  <circle cx="20" cy="1360" r="170" fill="#E9DCC5" opacity=".3"/>
  <path d="M-20 1210 C 120 1170 220 1250 330 1212" fill="none" stroke="#D9B56A" stroke-opacity=".26" stroke-width="2" stroke-dasharray="4 9"/>

  <!-- 年味: paper-cut window flowers in the bottom corners -->
  ${papercut(2, 1404, 150)}
  ${papercut(998, 1404, 150)}

  <!-- 年味: hanging red lanterns in the top gap -->
  ${lantern(600, 0, 46, 54, 20, 38)}
  ${lantern(547, 0, 32, 38, 10, 26)}
  ${lantern(653, 0, 32, 38, 10, 26)}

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
  <!-- 年味: 福 sticker pasted on the photo's top-right corner -->
  ${fuSticker(902, 690, 62, -6)}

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
  ${cloudCurl(138, 1264, 0.9, 1)}
  ${cloudCurl(862, 1264, 0.9, -1)}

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
