#!/usr/bin/env node
/**
 * Pinterest seasonal pin — Christmas & New Year in China 2026.
 * Concept B: Forbidden City daylight photo + snowy frame + warm fairy lights.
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
const bgPhoto = path.join(root, 'public', 'images', 'cities', 'bj-nature-clean.jpg');
const captionsFile = path.join(outDir, 'captions.md');
const creditsFile = path.join(outDir, 'CREDITS.md');
const LINK = 'https://www.joinchinaquest.com/en/guide/christmas-in-china-2026';
await fsp.mkdir(outDir, { recursive: true });

if (!fs.existsSync(bgPhoto)) throw new Error(`Missing background photo: ${path.relative(root, bgPhoto)}`);

const bg = await sharp(bgPhoto)
  .resize(1000, 1500, { fit: 'cover', position: 'centre' })
  .modulate({ brightness: 1.04, saturation: 1.04 })
  .jpeg({ quality: 92, mozjpeg: true })
  .toBuffer();
const uri = `data:image/jpeg;base64,${bg.toString('base64')}`;

function pineBranch(x, y, rot, len, scale = 1, c1 = '#255C43', c2 = '#3F8060') {
  let s = `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${scale})">`;
  s += `<path d="M0 0 Q ${len * 0.5} ${-len * 0.06} ${len} 0" fill="none" stroke="#5B4630" stroke-width="2.4" stroke-linecap="round"/>`;
  const n = 14;
  for (let i = 1; i <= n; i++) {
    const px = (len * i) / n;
    const t = i / n;
    const nl = 30 * (0.55 + 0.55 * Math.sin(Math.PI * t));
    const col = i % 2 ? c1 : c2;
    s += `<line x1="${px}" y1="0" x2="${px + nl * 0.55}" y2="${-nl}" stroke="${col}" stroke-width="2.2" stroke-linecap="round" opacity=".95"/>`;
    s += `<line x1="${px}" y1="0" x2="${px + nl * 0.55}" y2="${nl}" stroke="${col}" stroke-width="2.2" stroke-linecap="round" opacity=".95"/>`;
    s += `<line x1="${px + nl * 0.2}" y1="${-nl * 0.35}" x2="${px + nl * 0.85}" y2="${-nl * 0.85}" stroke="${col}" stroke-width="1.8" stroke-linecap="round" opacity=".9"/>`;
    s += `<line x1="${px + nl * 0.2}" y1="${nl * 0.35}" x2="${px + nl * 0.85}" y2="${nl * 0.85}" stroke="${col}" stroke-width="1.8" stroke-linecap="round" opacity=".9"/>`;
  }
  return `${s}</g>`;
}

function snowflake(cx, cy, r, opacity = 0.75, rot = 0, color = '#FFFFFF') {
  let s = `<g transform="translate(${cx} ${cy}) rotate(${rot})" opacity="${opacity}" stroke="${color}" stroke-width="2" stroke-linecap="round" fill="none">`;
  for (let k = 0; k < 6; k++) {
    s += `<g transform="rotate(${k * 60})">`;
    s += `<line x1="0" y1="0" x2="0" y2="${-r}"/>`;
    s += `<path d="M0 ${-r * 0.55}l-${r * 0.2} -${r * 0.2}M0 ${-r * 0.55}l${r * 0.2} -${r * 0.2}"/>`;
    s += `<path d="M0 ${-r * 0.82}l-${r * 0.15} -${r * 0.15}M0 ${-r * 0.82}l${r * 0.15} -${r * 0.15}"/>`;
    s += '</g>';
  }
  return `${s}</g>`;
}

function bauble(cx, cy, r, fill = '#C23B32') {
  return `<g>
    <line x1="${cx}" y1="${cy - r}" x2="${cx}" y2="${cy - r - 18}" stroke="#D9B56A" stroke-width="2"/>
    <rect x="${cx - 4}" y="${cy - r - 6}" width="8" height="8" rx="1.5" fill="#D9B56A"/>
    <circle cx="${cx}" cy="${cy}" r="${r}" fill="${fill}"/>
    <circle cx="${cx}" cy="${cy}" r="${r}" fill="url(#baubleShine)"/>
    <path d="M${cx - r * 0.42} ${cy - r * 0.3}a${r * 0.5} ${r * 0.5} 0 0 1 ${r * 0.38} -${r * 0.35}" fill="none" stroke="#FFFFFF" stroke-opacity=".55" stroke-width="${Math.max(2, r * 0.1)}" stroke-linecap="round"/>
    <rect x="${cx - r}" y="${cy + r * 0.45}" width="${r * 2}" height="${r * 0.22}" rx="${r * 0.1}" fill="#E7C77E" opacity=".85"/>
  </g>`;
}

function bow(cx, cy, scale = 1, fill = '#B63A32') {
  return `<g transform="translate(${cx} ${cy}) scale(${scale})">
    <path d="M-6 8 C-36 38 -44 66 -30 84 C-16 66 -6 40 0 14 Z" fill="${fill}" stroke="#7D221F" stroke-width="1.2"/>
    <path d="M6 8 C36 38 44 66 30 84 C16 66 6 40 0 14 Z" fill="${fill}" stroke="#7D221F" stroke-width="1.2"/>
    <path d="M0 0 C-28 -40 -76 -44 -82 -10 C-86 22 -44 30 0 8 Z" fill="${fill}" stroke="#7D221F" stroke-width="1.4"/>
    <path d="M0 0 C28 -40 76 -44 82 -10 C86 22 44 30 0 8 Z" fill="${fill}" stroke="#7D221F" stroke-width="1.4"/>
    <path d="M0 0 C-28 -40 -76 -44 -82 -10 C-86 22 -44 30 0 8 Z" fill="none" stroke="#E7C77E" stroke-opacity=".55" stroke-width="1.4" transform="translate(0 -3)"/>
    <path d="M0 0 C28 -40 76 -44 82 -10 C86 22 44 30 0 8 Z" fill="none" stroke="#E7C77E" stroke-opacity=".55" stroke-width="1.4" transform="translate(0 -3)"/>
    <ellipse cx="0" cy="4" rx="13" ry="16" fill="#9E2D29" stroke="#E7C77E" stroke-width="1.5"/>
  </g>`;
}

function fairyLights(points, colors = ['#F5C95E', '#E7C77E', '#D8584A', '#FFF4D6']) {
  const d = points.map((p, i) => (i === 0 ? `M${p[0]} ${p[1]}` : `L${p[0]} ${p[1]}`)).join(' ');
  let s = `<path d="${d}" fill="none" stroke="#D9B56A" stroke-width="2.4" opacity=".9"/>`;
  points.forEach((p, i) => {
    if (i === 0 || i === points.length - 1) return;
    const col = colors[i % colors.length];
    s += `<line x1="${p[0]}" y1="${p[1]}" x2="${p[0]}" y2="${p[1] + 12}" stroke="#D9B56A" stroke-width="1.6"/>`;
    s += `<circle cx="${p[0]}" cy="${p[1] + 18}" r="7" fill="${col}"/>`;
    s += `<circle cx="${p[0]}" cy="${p[1] + 18}" r="11" fill="${col}" opacity=".22"/>`;
  });
  return s;
}

function borderB() {
  let s = `<rect x="0" y="0" width="1000" height="1500" fill="none" stroke="#FFFFFF" stroke-opacity=".9" stroke-width="26"/>`;
  s += `<rect x="12" y="12" width="976" height="1476" fill="none" stroke="#FFFFFF" stroke-width="10" opacity=".95"/>`;
  s += `<rect x="36" y="36" width="928" height="1428" rx="28" fill="none" stroke="#FFFFFF" stroke-opacity=".65" stroke-width="2.6"/>`;
  s += `<rect x="46" y="46" width="908" height="1408" rx="22" fill="none" stroke="#D9B56A" stroke-opacity=".65" stroke-width="1.5"/>`;

  // warm fairy lights along top and bottom edges
  s += fairyLights([[28, 26], [120, 34], [214, 26], [308, 34], [400, 26], [500, 34], [600, 26], [692, 34], [786, 26], [880, 34], [972, 26]]);
  s += fairyLights([[28, 1474], [120, 1466], [214, 1474], [308, 1466], [400, 1474], [500, 1466], [600, 1474], [692, 1466], [786, 1474], [880, 1466], [972, 1474]]);

  // pine corner clusters and bows
  s += pineBranch(18, 28, 20, 255, 1.15) + pineBranch(40, 44, 12, 180, 0.95, '#2F6B4F', '#4A8D6A');
  s += pineBranch(982, 28, 160, 255, 1.15) + pineBranch(960, 44, 168, 180, 0.95, '#2F6B4F', '#4A8D6A');
  s += pineBranch(18, 1472, -20, 265, 1.12) + pineBranch(42, 1458, -12, 185, 0.95, '#2F6B4F', '#4A8D6A');
  s += pineBranch(982, 1472, 200, 265, 1.12) + pineBranch(958, 1458, 192, 185, 0.95, '#2F6B4F', '#4A8D6A');
  s += bow(94, 86, 0.52) + bow(906, 86, 0.52) + bow(100, 1400, 0.6) + bow(900, 1400, 0.6);

  // baubles hanging inside bottom corners
  s += bauble(70, 1328, 18, '#C23B32') + bauble(114, 1366, 13, '#D9B56A') + bauble(190, 1408, 15, '#2B5B7A');
  s += bauble(930, 1328, 18, '#2B5B7A') + bauble(886, 1366, 13, '#C23B32') + bauble(810, 1408, 15, '#D9B56A');

  // snowflakes in the margins and sky
  s += snowflake(860, 650, 22, 0.85, 10) + snowflake(912, 708, 12, 0.75, 20);
  s += snowflake(72, 930, 22, 0.85, 0) + snowflake(128, 982, 12, 0.75, 15);
  s += snowflake(860, 1090, 13, 0.8, 8) + snowflake(78, 212, 14, 0.8, 0) + snowflake(922, 212, 12, 0.8, 15);
  return s;
}

const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1000" height="1500" viewBox="0 0 1000 1500">
  <defs>
    <linearGradient id="button" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stop-color="#F8E6B7"/>
      <stop offset="1" stop-color="#DEB767"/>
    </linearGradient>
    <linearGradient id="topGlow" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#FFFFFF" stop-opacity=".18"/>
      <stop offset="1" stop-color="#FFFFFF" stop-opacity="0"/>
    </linearGradient>
    <filter id="panelShadow" x="-20%" y="-20%" width="140%" height="160%">
      <feDropShadow dx="0" dy="10" stdDeviation="14" flood-color="#173042" flood-opacity=".18"/>
    </filter>
    <filter id="buttonShadow" x="-20%" y="-20%" width="140%" height="170%">
      <feDropShadow dx="0" dy="7" stdDeviation="8" flood-color="#6F4E14" flood-opacity=".28"/>
    </filter>
    <radialGradient id="baubleShine" cx=".35" cy=".3" r=".75">
      <stop offset="0" stop-color="#FFFFFF" stop-opacity=".35"/>
      <stop offset=".55" stop-color="#FFFFFF" stop-opacity="0"/>
      <stop offset="1" stop-color="#2A0A08" stop-opacity=".22"/>
    </radialGradient>
  </defs>

  <image href="${uri}" x="0" y="0" width="1000" height="1500" preserveAspectRatio="xMidYMid slice"/>
  ${borderB()}
  <rect x="0" y="0" width="1000" height="240" fill="url(#topGlow)"/>

  <g font-family="Helvetica, Arial, sans-serif">
    <rect x="52" y="46" width="368" height="42" rx="21" fill="#FFFFFF" fill-opacity=".90" filter="url(#panelShadow)"/>
    <circle cx="78" cy="67" r="10" fill="none" stroke="#B0812F" stroke-width="1.7"/>
    <path d="M73 70l8-10 4 7" fill="none" stroke="#2B5B84" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"/>
    <text x="97" y="73" fill="#2B5B84" font-size="12" font-weight="800" letter-spacing="3.0">CHINA QUEST · SEASONAL GUIDE</text>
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
    <text x="500" y="623" text-anchor="middle" fill="#2B5B84" font-size="11.5" font-weight="800" letter-spacing="2.2">BEIJING · HARBIN · SHANGHAI  ·  WEATHER + PREFILLED ROUTES</text>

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

const creditsBlock = `## Christmas in China 2026\n- background photo: Beijing — Forbidden City (netograph .capture / Pexels, via \`bj-nature-clean.jpg\`)\n- Christmas border + layout + copy: China Quest original`;
let credits = fs.existsSync(creditsFile) ? await fsp.readFile(creditsFile, 'utf8') : '# Pinterest image credits\n';
const credRe = /## Christmas in China 2026\n[\s\S]*?(?=\n## |$)/;
credits = credRe.test(credits) ? credits.replace(credRe, creditsBlock) : `${credits.trim()}\n\n${creditsBlock}\n`;
await fsp.writeFile(creditsFile, `${credits.trim()}\n`);

const meta = await sharp(outFile).metadata();
console.log(`Generated ${meta.width}×${meta.height}: ${path.relative(root, outFile)}`);
console.log('Updated public/pinterest/captions.md and CREDITS.md (christmas-in-china-2026, Forbidden City + fairy-light border)');
