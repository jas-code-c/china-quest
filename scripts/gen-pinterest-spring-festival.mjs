#!/usr/bin/env node
/**
 * Pinterest seasonal pin — China Spring Festival 2027.
 * Bright cream-paper editorial layout: white frosted labels, navy serif title, gold CTA,
 * hero photo of red lanterns (the same approved lantern shot used in the seasonal collection).
 *
 * Usage: npm run pinterest:spring-festival
 *
 * Output:
 *   public/pinterest/spring-festival-2027.jpg     (1000×1500)
 *   public/pinterest/captions.md                  (spring block added, old Christmas block removed)
 *   public/pinterest/captions-archive.md          (retired Christmas caption archived here)
 *   public/pinterest/CREDITS.md                   (idempotent blocks)
 */
import fs from 'node:fs';
import fsp from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, '..');
const outDir = path.join(root, 'public', 'pinterest');
const outFile = path.join(outDir, 'spring-festival-2027.jpg');
const photoFile = path.join(root, 'public', 'images', 'pinterest', 'seasonal', 'spring-festival-lanterns.jpg');
const captionsFile = path.join(outDir, 'captions.md');
const archiveFile = path.join(outDir, 'captions-archive.md');
const creditsFile = path.join(outDir, 'CREDITS.md');
const LINK = 'https://www.joinchinaquest.com/en/guide/china-spring-festival-2027';
await fsp.mkdir(outDir, { recursive: true });

if (!fs.existsSync(photoFile)) throw new Error(`Missing lantern photo: ${path.relative(root, photoFile)}`);

const SANS = 'Helvetica, Arial, sans-serif';
const SERIF = 'Georgia, Times New Roman, serif';

// Hero photo: 2400×1600 lanterns → 2.11:1 banner crop that keeps the main lantern bodies.
const hero = await sharp(photoFile)
  .extract({ left: 0, top: 90, width: 2400, height: 1135 })
  .resize(1776, 840, { fit: 'fill' })
  .modulate({ brightness: 1.07, saturation: 1.08 })
  .jpeg({ quality: 92, mozjpeg: true })
  .toBuffer();
const heroUri = `data:image/jpeg;base64,${hero.toString('base64')}`;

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
    <filter id="photoShadow" x="-8%" y="-16%" width="116%" height="142%">
      <feDropShadow dx="0" dy="10" stdDeviation="13" flood-color="#173042" flood-opacity=".18"/>
    </filter>
    <clipPath id="heroClip"><rect x="56" y="646" width="888" height="420" rx="28"/></clipPath>
  </defs>

  <!-- warm paper base + soft decorative rings -->
  <rect width="1000" height="1500" fill="#F6F0E4"/>
  <circle cx="905" cy="110" r="228" fill="#EADCC3" opacity=".42"/>
  <circle cx="905" cy="110" r="164" fill="none" stroke="#D9B56A" stroke-opacity=".38" stroke-width="1.5"/>
  <circle cx="905" cy="110" r="268" fill="none" stroke="#FFFFFF" stroke-opacity=".55" stroke-width="20"/>
  <circle cx="20" cy="1360" r="170" fill="#E9DCC5" opacity=".3"/>
  <path d="M-20 1210 C 120 1170 220 1250 330 1212" fill="none" stroke="#D9B56A" stroke-opacity=".26" stroke-width="2" stroke-dasharray="4 9"/>

  <!-- eyebrow pill + date pill -->
  <g font-family="${SANS}">
    <rect x="52" y="44" width="436" height="44" rx="22" fill="#FFFFFF" fill-opacity=".92" filter="url(#panelShadow)"/>
    <circle cx="78" cy="66" r="10" fill="none" stroke="#B0812F" stroke-width="1.7"/>
    <path d="M73 69l8-10 4 7" fill="none" stroke="#2B5B84" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"/>
    <text x="98" y="72" font-size="11.5" font-weight="800" letter-spacing="2.2" fill="#2B5B84">CHINA QUEST · SPRING FESTIVAL 2027</text>

    <rect x="798" y="44" width="150" height="44" rx="22" fill="#FFFFFF" fill-opacity=".92" filter="url(#panelShadow)"/>
    <text x="873" y="72" text-anchor="middle" font-size="11" font-weight="800" letter-spacing="2.2" fill="#8A6A25">5–13 FEB</text>
  </g>

  <!-- headline -->
  <g font-family="${SERIF}" font-weight="700" letter-spacing="-2" fill="#183341">
    <text x="54" y="246" font-size="88">China Spring</text>
    <text x="54" y="334" font-size="88">Festival 2027:</text>
    <text x="54" y="422" font-size="88">Dates, Itineraries</text>
    <text x="54" y="510" font-size="88">&amp; Travel Tips</text>
  </g>
  <text x="58" y="566" font-family="${SANS}" font-size="24.5" font-weight="600" fill="#526574">Book trains &amp; hotels early. See lantern fairs,</text>
  <text x="58" y="602" font-family="${SANS}" font-size="24.5" font-weight="600" fill="#526574">temple markets, and fireworks.</text>

  <!-- hero photo -->
  <rect x="56" y="646" width="888" height="420" rx="28" fill="#1A1210" filter="url(#photoShadow)"/>
  <image href="${heroUri}" x="56" y="646" width="888" height="420" preserveAspectRatio="xMidYMid slice" clip-path="url(#heroClip)"/>
  <rect x="56.6" y="646.6" width="886.8" height="418.8" rx="27.4" fill="none" stroke="#FFFFFF" stroke-opacity=".5" stroke-width="1.2"/>

  <!-- frosted fact label on photo -->
  <g font-family="${SANS}">
    <rect x="84" y="950" width="330" height="94" rx="20" fill="#FFFFFF" fill-opacity=".93" filter="url(#panelShadow)"/>
    <text x="106" y="978" font-size="9.8" font-weight="800" letter-spacing="1.9" fill="#B0812F">PUBLIC HOLIDAY</text>
    <text x="106" y="1008" font-family="${SERIF}" font-size="23.5" font-weight="700" fill="#183341">5–13 February 2027</text>
    <text x="106" y="1029" font-size="11.4" font-weight="600" fill="#526574">Nine days · Year of the Goat</text>
  </g>

  <!-- CTA -->
  <rect x="220" y="1116" width="560" height="78" rx="39" fill="url(#button)" filter="url(#buttonShadow)"/>
  <text x="500" y="1164" text-anchor="middle" font-family="${SANS}" font-size="22.5" font-weight="900" fill="#17384A" letter-spacing=".1">Read the Free Guide →</text>

  <!-- topic strip -->
  <text x="500" y="1268" text-anchor="middle" font-family="${SANS}" font-size="11" font-weight="800" letter-spacing="3" fill="#A89154">DATES · ITINERARIES · TRAVEL TIPS</text>

  <!-- footer watermark -->
  <g font-family="${SANS}">
    <rect x="150" y="1322" width="700" height="86" rx="20" fill="#FFFFFF" fill-opacity=".92" filter="url(#panelShadow)"/>
    <text x="500" y="1358" text-anchor="middle" font-size="14" font-weight="800" letter-spacing="2.6" fill="#2B5B84">JOINCHINAQUEST.COM</text>
    <text x="500" y="1386" text-anchor="middle" font-size="9.4" font-weight="700" letter-spacing="1.2" fill="#6B7D88">CHINA QUEST · SPRING FESTIVAL 2027 TRAVEL GUIDE · PHOTO: PEXELS</text>
  </g>
  <text x="500" y="1448" text-anchor="middle" font-family="${SANS}" font-size="9" font-weight="700" letter-spacing="1.6" fill="#9AA6AC">SPRING FESTIVAL 2027 · 5–13 FEBRUARY · CHINA</text>
</svg>`;

await sharp(Buffer.from(svg)).jpeg({ quality: 94, mozjpeg: true }).toFile(outFile);

const captionBlock = `<!-- pin:spring-festival-2027:start -->
## China Spring Festival 2027

- **Image**: \`public/pinterest/spring-festival-2027.jpg\`
- **Board**: China Travel Guides
- **Title**: China Spring Festival 2027: Dates, Itineraries & Travel Tips
- **Description**: Spring Festival (Chinese New Year) 2027 falls on 6 February, with a nine-day public holiday from 5 to 13 February. Trains, flights and hotels sell out fast and small local restaurants close for a few days, but temple fairs, lantern fairs, malls and major attractions stay open. Save this guide for 2027 dates, the best cities for lanterns, temple markets and lion dances, booking timelines and 7-, 10- and 12-day itineraries with a prefilled planner.
- **Link**: ${LINK}
- **Hashtags**: #ChinaTravel #SpringFestival2027 #ChineseNewYear #ChinaItinerary #VisitChina

<!-- pin:spring-festival-2027:end -->`;

// 1) Retire the old Christmas caption: remove it from captions.md and keep a copy in captions-archive.md
const christmasRe = /<!-- pin:christmas-in-china-2026:start -->[\s\S]*?<!-- pin:christmas-in-china-2026:end -->\n?/;
let captions = fs.existsSync(captionsFile) ? await fsp.readFile(captionsFile, 'utf8') : '# Pinterest captions\n';
const oldChristmas = captions.match(christmasRe);
if (oldChristmas) {
  captions = captions.replace(christmasRe, '');
  let archive = fs.existsSync(archiveFile) ? await fsp.readFile(archiveFile, 'utf8') : '# Pinterest captions — archived (retired pins)\n\nDo not reuse these blocks: their landing pages have been replaced. Kept for reference only.\n';
  if (!archive.includes('<!-- pin:christmas-in-china-2026:start -->')) {
    archive = `${archive.trim()}\n\n## Retired: Christmas in China 2026 (replaced by China Spring Festival 2027)\n\n${oldChristmas[0].trim()}\n`;
    await fsp.writeFile(archiveFile, `${archive.trim()}\n`);
  }
}
captions = captions.replace(/\n{3,}/g, '\n\n').trim();

// 2) Insert / replace the Spring Festival block (live block first, then archive pointer)
const capRe = /<!-- pin:spring-festival-2027:start -->[\s\S]*?<!-- pin:spring-festival-2027:end -->/;
captions = capRe.test(captions) ? captions.replace(capRe, captionBlock) : `${captions.trim()}\n\n${captionBlock}\n`;
await fsp.writeFile(captionsFile, `${captions.trim()}\n`);

// 3) Credits: retire Christmas block, add Spring Festival 2027 block
const creditsBlock = `## China Spring Festival 2027
- hero photo: red lanterns — 浪 郭 / Pexels (via \`public/images/pinterest/seasonal/spring-festival-lanterns.jpg\`)
- layout + copy: China Quest original`;
let credits = fs.existsSync(creditsFile) ? await fsp.readFile(creditsFile, 'utf8') : '# Pinterest image credits\n';
credits = credits.replace(/^## Christmas in China 2026$/m, '## Christmas in China 2026 (retired — caption archived in captions-archive.md)');
const credRe = /## China Spring Festival 2027\n[\s\S]*?(?=\n## |$)/;
credits = credRe.test(credits) ? credits.replace(credRe, creditsBlock) : `${credits.trim()}\n\n${creditsBlock}\n`;
await fsp.writeFile(creditsFile, `${credits.trim()}\n`);

const meta = await sharp(outFile).metadata();
console.log(`Generated ${meta.width}×${meta.height}: ${path.relative(root, outFile)}`);
console.log('Updated public/pinterest/captions.md (spring-festival-2027), captions-archive.md (retired christmas) and CREDITS.md');
