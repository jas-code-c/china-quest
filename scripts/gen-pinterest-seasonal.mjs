#!/usr/bin/env node
/**
 * Pinterest seasonal collection — China in December–February.
 * Four horizontal photo strips: snow scenery, hot springs, Harbin Ice & Snow World, Spring Festival.
 *
 * Usage: npm run pinterest:seasonal
 * Output: public/pinterest/seasonal-dec-feb.jpg (1000×1500)
 */
import fs from 'node:fs';
import fsp from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, '..');
const outFile = path.join(root, 'public', 'pinterest', 'seasonal-dec-feb.jpg');
const captionsFile = path.join(root, 'public', 'pinterest', 'captions.md');
const creditsFile = path.join(root, 'public', 'pinterest', 'CREDITS.md');
const LINK = 'https://www.joinchinaquest.com/en/guide/3-weeks-china-winter-itinerary';

const SANS = 'Helvetica Neue, Helvetica, Arial, sans-serif';
const SERIF = 'Georgia, Times New Roman, serif';

const STRIPS = [
  {
    id: 'snow',
    num: '01',
    kicker: 'SNOW SCENERY',
    title: 'Winter peaks',
    lines: ['Snow peaks and blue winter', 'skies in Tibet.'],
    src: 'public/images/pinterest/seasonal/snow-tibet.jpg',
    crop: { left: 0, top: 375, width: 2400, height: 537 },
    adjust: { brightness: 1.04, saturation: 1.06 }
  },
  {
    id: 'hotspring',
    num: '02',
    kicker: 'HOT SPRINGS',
    title: 'Steam & snow',
    lines: ['An outdoor soak after a', 'day in the cold.'],
    src: 'public/images/pinterest/seasonal/hotspring-snow.jpg',
    crop: { left: 0, top: 780, width: 1800, height: 402 },
    adjust: { brightness: 1.02, saturation: 1.04 }
  },
  {
    id: 'harbin',
    num: '03',
    kicker: 'HARBIN ICE & SNOW WORLD',
    title: 'An ice city after dark',
    lines: ['Illuminated ice castles in', 'Harbin, after dark.'],
    src: 'public/images/pinterest/seasonal/harbin-ice.jpg',
    crop: { left: 0, top: 650, width: 3840, height: 858 },
    adjust: { brightness: 1.14, saturation: 1.1 }
  },
  {
    id: 'spring',
    num: '04',
    kicker: 'SPRING FESTIVAL',
    title: 'Lanterns & reunion',
    lines: ['Red lanterns, temple fairs', 'and Lunar New Year.'],
    src: 'public/images/pinterest/seasonal/spring-festival-lanterns.jpg',
    crop: { left: 0, top: 390, width: 2400, height: 536 },
    adjust: { brightness: 1.06, saturation: 1.08 }
  }
];

const STRIP_W = 904;
const STRIP_H = 202;
const STRIP_X = 48;
const STRIP_YS = [410, 626, 842, 1058];

for (const [i, s] of STRIPS.entries()) {
  const file = path.join(root, s.src);
  if (!fs.existsSync(file)) throw new Error(`Missing seasonal photo: ${s.src}`);
  const buf = await sharp(file)
    .extract(s.crop)
    .resize(1808, 404, { fit: 'fill' })
    .modulate(s.adjust)
    .jpeg({ quality: 92, mozjpeg: true })
    .toBuffer();
  s.uri = `data:image/jpeg;base64,${buf.toString('base64')}`;
  s.y = STRIP_YS[i];
}

const stripsSvg = STRIPS.map((s, i) => {
  const panelY = s.y + 26;
  return `<g>
    <clipPath id="stripClip${i}"><rect x="${STRIP_X}" y="${s.y}" width="${STRIP_W}" height="${STRIP_H}" rx="22"/></clipPath>
    <image href="${s.uri}" x="${STRIP_X}" y="${s.y}" width="${STRIP_W}" height="${STRIP_H}" preserveAspectRatio="xMidYMid slice" clip-path="url(#stripClip${i})"/>
    <rect x="${STRIP_X + 0.6}" y="${s.y + 0.6}" width="${STRIP_W - 1.2}" height="${STRIP_H - 1.2}" rx="21.4" fill="none" stroke="#FFFFFF" stroke-opacity=".55" stroke-width="1.2"/>
    <rect x="64" y="${panelY}" width="306" height="150" rx="20" fill="#FFFFFF" fill-opacity=".93" filter="url(#panelShadow)"/>
    <text x="84" y="${panelY + 27}" font-family="${SANS}" font-size="9.8" font-weight="800" letter-spacing="1.6" fill="#B0812F">${s.num} · ${s.kicker.replace(/&/g, '&amp;')}</text>
    <text x="84" y="${panelY + 62}" font-family="${SERIF}" font-size="22.5" font-weight="700" fill="#183341">${s.title.replace(/&/g, '&amp;')}</text>
    <text x="84" y="${panelY + 92}" font-family="${SANS}" font-size="11.8" font-weight="600" fill="#526574">${s.lines[0].replace(/&/g, '&amp;')}</text>
    <text x="84" y="${panelY + 111}" font-family="${SANS}" font-size="11.8" font-weight="600" fill="#526574">${s.lines[1].replace(/&/g, '&amp;')}</text>
  </g>`;
}).join('\n');

const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1000" height="1500" viewBox="0 0 1000 1500">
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
    <filter id="stripShadow" x="-10%" y="-20%" width="120%" height="150%">
      <feDropShadow dx="0" dy="8" stdDeviation="11" flood-color="#173042" flood-opacity=".15"/>
    </filter>
  </defs>

  <!-- warm paper base -->
  <rect width="1000" height="1500" fill="#F6F0E4"/>
  <circle cx="905" cy="110" r="228" fill="#EADCC3" opacity=".42"/>
  <circle cx="905" cy="110" r="164" fill="none" stroke="#D9B56A" stroke-opacity=".38" stroke-width="1.5"/>
  <circle cx="905" cy="110" r="268" fill="none" stroke="#FFFFFF" stroke-opacity=".55" stroke-width="20"/>
  <circle cx="20" cy="1360" r="170" fill="#E9DCC5" opacity=".3"/>
  <path d="M-20 404 C 120 360 210 450 320 408" fill="none" stroke="#D9B56A" stroke-opacity=".26" stroke-width="2" stroke-dasharray="4 9"/>

  <!-- brand + season pill -->
  <g font-family="${SANS}">
    <rect x="52" y="44" width="404" height="44" rx="22" fill="#FFFFFF" fill-opacity=".92" filter="url(#panelShadow)"/>
    <circle cx="78" cy="66" r="10" fill="none" stroke="#B0812F" stroke-width="1.7"/>
    <path d="M73 69l8-10 4 7" fill="none" stroke="#2B5B84" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"/>
    <text x="98" y="72" font-size="11.5" font-weight="800" letter-spacing="2.2" fill="#2B5B84">CHINA QUEST · SEASONAL COLLECTION</text>
    <rect x="800" y="44" width="150" height="44" rx="22" fill="#FFFFFF" fill-opacity=".92" filter="url(#panelShadow)"/>
    <text x="875" y="72" text-anchor="middle" font-size="11" font-weight="800" letter-spacing="2.2" fill="#8A6A25">DEC – FEB</text>
  </g>

  <!-- headline -->
  <text x="58" y="140" font-family="${SANS}" font-size="11.5" font-weight="800" letter-spacing="2.8" fill="#B0812F">WINTER COLLECTION · DECEMBER — FEBRUARY</text>
  <g font-family="${SERIF}" font-weight="700" letter-spacing="-1.8" fill="#183341">
    <text x="54" y="240" font-size="88">China in</text>
    <text x="54" y="330" font-size="88">December–February</text>
  </g>
  <text x="58" y="378" font-family="${SANS}" font-size="17.5" font-weight="600" fill="#516878">Snow peaks, hot springs, Harbin's ice city and Spring Festival — four reasons to go.</text>

  <!-- four photo strips -->
  <g filter="url(#stripShadow)">
    ${stripsSvg}
  </g>

  <!-- CTA -->
  <rect x="210" y="1284" width="580" height="74" rx="37" fill="url(#button)" filter="url(#buttonShadow)"/>
  <text x="500" y="1330" text-anchor="middle" font-family="${SANS}" font-size="21.5" font-weight="900" fill="#17384A" letter-spacing=".1">Plan your December–February trip →</text>

  <!-- footer -->
  <rect x="150" y="1384" width="700" height="82" rx="20" fill="#FFFFFF" fill-opacity=".92" filter="url(#panelShadow)"/>
  <text x="500" y="1418" text-anchor="middle" font-family="${SANS}" font-size="13.5" font-weight="800" letter-spacing="1.9" fill="#2B5B84">JOINCHINAQUEST.COM/GUIDE/3-WEEKS-CHINA-WINTER-ITINERARY</text>
  <text x="500" y="1443" text-anchor="middle" font-family="${SANS}" font-size="9.2" font-weight="700" letter-spacing=".7" fill="#6B7D88">PHOTOS: PEXELS (SNOW, HOT SPRING, LANTERNS) · HARBIN: TOMSKYHAHA / CC BY-SA 4.0</text>
</svg>`;

await sharp(Buffer.from(svg)).jpeg({ quality: 94, mozjpeg: true }).toFile(outFile);

const captionBlock = `<!-- pin:seasonal:dec-feb:start -->
## China in December–February: Winter Seasonal Collection

- **Image**: \`public/pinterest/seasonal-dec-feb.jpg\`
- **Title**: China in December–February: Snow, Hot Springs, Harbin Ice & Spring Festival
- **Description**: A seasonal collection for December, January and February in China: snow scenery in Tibet, warming outdoor hot springs, Harbin Ice and Snow World after dark and glowing Spring Festival lanterns. Save this winter moodboard, then plan your cold-weather route with China Quest.
- **Link**: ${LINK}
- **Hashtags**: #ChinaWinter #ChinaTravel #HarbinIceFestival #SpringFestival #HotSprings

<!-- pin:seasonal:dec-feb:end -->`;
let captions = fs.existsSync(captionsFile) ? await fsp.readFile(captionsFile, 'utf8') : '# Pinterest captions\n';
const capRe = /<!-- pin:seasonal:dec-feb:start -->[\s\S]*?<!-- pin:seasonal:dec-feb:end -->/;
captions = capRe.test(captions) ? captions.replace(capRe, captionBlock) : `${captions.trim()}\n\n${captionBlock}\n`;
await fsp.writeFile(captionsFile, `${captions.trim()}\n`);

const creditsBlock = `## Seasonal Collection — December–February\n- snow: Senthilkumar Sivasamy / Pexels (Tibet, China)\n- hot spring: Yaroslav Shuraev / Pexels (illustrative winter hot spring)\n- Harbin Ice & Snow World: Tomskyhaha / CC BY-SA 4.0, via Wikimedia Commons\n- Spring Festival lanterns: 浪 郭 / Pexels`;
let credits = fs.existsSync(creditsFile) ? await fsp.readFile(creditsFile, 'utf8') : '# Pinterest image credits\n';
const credRe = /## Seasonal Collection — December–February\n[\s\S]*?(?=\n## |$)/;
credits = credRe.test(credits) ? credits.replace(credRe, creditsBlock) : `${credits.trim()}\n\n${creditsBlock}\n`;
await fsp.writeFile(creditsFile, `${credits.trim()}\n`);

const meta = await sharp(outFile).metadata();
console.log(`Generated ${meta.width}×${meta.height}: ${path.relative(root, outFile)}`);
console.log('Updated public/pinterest/captions.md and CREDITS.md (seasonal:dec-feb)');
