#!/usr/bin/env node
/**
 * Pinterest seasonal pin — Christmas & New Year in China 2026.
 *
 * Usage: npm run pinterest:christmas
 *
 * Output:
 *   public/pinterest/christmas-in-china-2026.jpg  (1000×1500)
 *   public/pinterest/captions.md                  (idempotent block)
 *   public/pinterest/CREDITS.md                   (idempotent block)
 */
import fs from 'node:fs';
import fsp from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, '..');
const outDir = path.join(root, 'public', 'pinterest');
const outFile = path.join(outDir, 'christmas-in-china-2026.jpg');
const bgPhoto = path.join(root, 'public', 'images', 'cities', 'shanghai-nature-clean.jpg');
const captionsFile = path.join(outDir, 'captions.md');
const creditsFile = path.join(outDir, 'CREDITS.md');
const LINK = 'https://www.joinchinaquest.com/en/guide/christmas-in-china-2026';
await fsp.mkdir(outDir, { recursive: true });

if (!fs.existsSync(bgPhoto)) throw new Error(`Missing background photo: ${path.relative(root, bgPhoto)}`);

const bg = await sharp(bgPhoto)
  .resize(1000, 1500, { fit: 'cover', position: 'centre' })
  .modulate({ brightness: 1.06, saturation: 1.06 })
  .jpeg({ quality: 90, mozjpeg: true })
  .toBuffer();
const uri = `data:image/jpeg;base64,${bg.toString('base64')}`;

const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1000" height="1500" viewBox="0 0 1000 1500">
  <defs>
    <linearGradient id="button" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stop-color="#F8E6B7"/>
      <stop offset="1" stop-color="#DEB767"/>
    </linearGradient>
    <linearGradient id="topGlow" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#FFFFFF" stop-opacity=".24"/>
      <stop offset="1" stop-color="#FFFFFF" stop-opacity="0"/>
    </linearGradient>
    <filter id="panelShadow" x="-20%" y="-20%" width="140%" height="160%">
      <feDropShadow dx="0" dy="10" stdDeviation="14" flood-color="#173042" flood-opacity=".18"/>
    </filter>
    <filter id="buttonShadow" x="-20%" y="-20%" width="140%" height="170%">
      <feDropShadow dx="0" dy="7" stdDeviation="8" flood-color="#6F4E14" flood-opacity=".28"/>
    </filter>
  </defs>

  <image href="${uri}" x="0" y="0" width="1000" height="1500" preserveAspectRatio="xMidYMid slice"/>
  <rect x="0" y="0" width="1000" height="260" fill="url(#topGlow)"/>

  <g font-family="Helvetica, Arial, sans-serif">
    <rect x="52" y="46" width="368" height="42" rx="21" fill="#FFFFFF" fill-opacity=".90" filter="url(#panelShadow)"/>
    <circle cx="78" cy="67" r="10" fill="none" stroke="#B0812F" stroke-width="1.7"/>
    <path d="M73 70l8-10 4 7" fill="none" stroke="#2B5B84" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"/>
    <text x="97" y="73" fill="#2B5B84" font-size="12" font-weight="800" letter-spacing="3.0">CHINA QUEST · SEASONAL GUIDE</text>

    <rect x="282" y="112" width="436" height="34" rx="17" fill="#FFFFFF" fill-opacity=".92" filter="url(#panelShadow)"/>
    <text x="500" y="134" text-anchor="middle" fill="#8A6A25" font-size="11" font-weight="800" letter-spacing="3.2">CHRISTMAS &amp; NEW YEAR 2026</text>
  </g>

  <g filter="url(#panelShadow)">
    <rect x="62" y="208" width="876" height="368" rx="28" fill="#FFFFFF" fill-opacity=".88"/>
    <rect x="62.75" y="208.75" width="874.5" height="366.5" rx="27.5" fill="none" stroke="#FFFFFF" stroke-opacity=".75"/>
  </g>

  <g font-family="Arial Black, Helvetica Neue, Helvetica, Arial, sans-serif" font-weight="900" text-anchor="middle" fill="#2B5B84" letter-spacing="-2.4">
    <text x="500" y="298" font-size="74">Christmas</text>
    <text x="500" y="368" font-size="74">in China:</text>
    <text x="500" y="438" font-size="74">Best Cities &amp;</text>
    <text x="500" y="508" font-size="74">10-Day Itinerary</text>
  </g>

  <g font-family="Helvetica, Arial, sans-serif">
    <rect x="130" y="596" width="740" height="44" rx="22" fill="#FFFFFF" fill-opacity=".88" filter="url(#panelShadow)"/>
    <text x="500" y="623" text-anchor="middle" fill="#2B5B84" font-size="11.5" font-weight="800" letter-spacing="2.2">SHANGHAI · HARBIN · BEIJING  ·  WEATHER + PREFILLED ROUTES</text>

    <rect x="214" y="1178" width="572" height="74" rx="37" fill="url(#button)" filter="url(#buttonShadow)"/>
    <text x="500" y="1223" text-anchor="middle" fill="#17384A" font-size="19" font-weight="900" letter-spacing=".1">Open the 10-Day Itinerary →</text>

    <rect x="150" y="1362" width="700" height="82" rx="18" fill="#FFFFFF" fill-opacity=".88" filter="url(#panelShadow)"/>
    <text x="500" y="1395" text-anchor="middle" fill="#2B5B84" font-size="11.5" font-weight="800" letter-spacing="2.0">JOINCHINAQUEST.COM/EN/GUIDE/CHRISTMAS-IN-CHINA-2026</text>
    <text x="500" y="1422" text-anchor="middle" fill="#516878" font-size="9.5" font-weight="600" letter-spacing="1.4">CHINA QUEST · WHAT STAYS OPEN · WHERE TO GO · WHAT TO PACK</text>
  </g>
</svg>`;

await sharp(Buffer.from(svg)).jpeg({ quality: 94, mozjpeg: true }).toFile(outFile);

const captionBlock = `<!-- pin:christmas-in-china-2026:start -->
## Christmas in China 2026

- **Image**: \`public/pinterest/christmas-in-china-2026.jpg\`
- **Title**: Christmas in China: Best Cities & 10-Day Itinerary
- **Description**: Where to spend Christmas and New Year in China: Shanghai festive lights, Harbin ice sculptures, Beijing winter and a ready-made 10-day Beijing–Harbin–Shanghai route. See what stays open, what to pack and open the prefilled trip planner.
- **Link**: ${LINK}
- **Hashtags**: #ChristmasInChina #ChinaTravel #ChinaWinter #Harbin #Shanghai

<!-- pin:christmas-in-china-2026:end -->`;
let captions = fs.existsSync(captionsFile) ? await fsp.readFile(captionsFile, 'utf8') : '# Pinterest captions\n';
const capRe = /<!-- pin:christmas-in-china-2026:start -->[\s\S]*?<!-- pin:christmas-in-china-2026:end -->/;
captions = capRe.test(captions) ? captions.replace(capRe, captionBlock) : `${captions.trim()}\n\n${captionBlock}\n`;
await fsp.writeFile(captionsFile, `${captions.trim()}\n`);

const creditsBlock = `## Christmas in China 2026\n- background photo: Shanghai — The Bund (FENG HE / Pexels, via \`shanghai-nature-clean.jpg\`)\n- layout + copy: China Quest original`;
let credits = fs.existsSync(creditsFile) ? await fsp.readFile(creditsFile, 'utf8') : '# Pinterest image credits\n';
const credRe = /## Christmas in China 2026\n[\s\S]*?(?=\n## |$)/;
credits = credRe.test(credits) ? credits.replace(credRe, creditsBlock) : `${credits.trim()}\n\n${creditsBlock}\n`;
await fsp.writeFile(creditsFile, `${credits.trim()}\n`);

const meta = await sharp(outFile).metadata();
console.log(`Generated ${meta.width}×${meta.height}: ${path.relative(root, outFile)}`);
console.log('Updated public/pinterest/captions.md and CREDITS.md (christmas-in-china-2026)');
