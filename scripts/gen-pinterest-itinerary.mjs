#!/usr/bin/env node
/**
 * Pinterest editorial pin — City Itinerary (concept B: editorial paper + 3 city thumbs).
 *
 * Usage: npm run pinterest:itinerary -- xian
 *
 * Reads the real route from data/routes.js and the city's three clean images
 * (public/images/cities/<cityId>-{nature,food,culture}-clean.jpg).
 * Supports 4- or 5-day routes with 1–5 stops per day (4–5 stops compact, 1 stop = ALL DAY).
 *
 * Output:
 *   public/pinterest/<cityId>-itinerary.jpg  (1000×1500)
 *   public/pinterest/captions.md             (pin block updated in place)
 *   public/pinterest/CREDITS.md              (block updated in place)
 */
import fs from 'node:fs';
import fsp from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
import sharp from 'sharp';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, '..');
const require = createRequire(import.meta.url);
const routes = require(path.join(root, 'data/routes.js'));
const configs = JSON.parse(await fsp.readFile(path.join(__dirname, 'pinterest-itinerary.json'), 'utf8'));

const cityArg = (process.argv[2] || '').trim().toLowerCase();
if (!cityArg) {
  console.error('Usage: npm run pinterest:itinerary -- <cityId>   e.g. xian');
  process.exit(1);
}
const route = routes.getAllRoutes('en', []).find((r) => r.id === cityArg);
if (!route) {
  console.error(`Unknown cityId "${cityArg}". Use an id from data/routes.js.`);
  process.exit(1);
}
if (!route.hasDayPlan || !Array.isArray(route.daysPlan) || ![4, 5].includes(route.daysPlan.length)) {
  console.error(`Skipped ${cityArg}: City Itinerary B currently supports 4- or 5-day routes only.`);
  process.exit(1);
}

const cityId = route.id;
const city = route.city || route.name;
const cfg = configs[cityId] || {};
const outDir = path.join(root, 'public', 'pinterest');
const cleanDir = path.join(root, 'public', 'images', 'cities');
const outFile = path.join(outDir, `${cityId}-itinerary.jpg`);
const captionsFile = path.join(outDir, 'captions.md');
const creditsFile = path.join(outDir, 'CREDITS.md');
await fsp.mkdir(outDir, { recursive: true });

const FONT_SANS = 'Helvetica Neue, Helvetica, Arial, sans-serif';
const FONT_SERIF = 'Georgia, Times New Roman, serif';

const escapeXml = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

const cleanFiles = {
  nature: path.join(cleanDir, `${cityId}-nature-clean.jpg`),
  food: path.join(cleanDir, `${cityId}-food-clean.jpg`),
  culture: path.join(cleanDir, `${cityId}-culture-clean.jpg`)
};
for (const [kind, file] of Object.entries(cleanFiles)) {
  if (!fs.existsSync(file)) {
    console.error(`Missing ${kind} clean image: ${path.relative(root, file)}. Run "npm run pinterest:city -- ${cityId}" first.`);
    process.exit(1);
  }
}

const days = route.daysPlan.map((day, i) => {
  const stops = day.slots.flatMap((slot) => slot.items.map((item) => ({
    label: String(slot.labelKey || '').replace(/^slot_/, '').toUpperCase(),
    name: item.name
  })));
  if (stops.length < 1 || stops.length > 5) {
    console.error(`Day ${day.day} has ${stops.length} stops; City Itinerary B supports 1–5 stops per day.`);
    process.exit(1);
  }
  if (stops.length === 1) stops[0].label = 'ALL DAY';
  return {
    n: String(day.day).padStart(2, '0'),
    theme: (cfg.dayTitles || [])[i] || '',
    stops
  };
});

const totalStops = days.reduce((sum, d) => sum + d.stops.length, 0);
const numberWord = ['zero', 'one', 'two', 'three', 'four', 'five'][days.length] || String(days.length);
const subtitle = cfg.subtitle || route.desc || `${route.city} in ${days.length} days.`;

function brandMark(x, y, color = '#2B5B84', gold = '#B0812F') {
  return `<g transform="translate(${x} ${y})">
    <circle cx="13" cy="13" r="12" fill="none" stroke="${gold}" stroke-width="2"/>
    <path d="M7 16l8-10 4 7" fill="none" stroke="${color}" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/>
    <text x="36" y="18" font-family="${FONT_SANS}" font-size="16" font-weight="800" letter-spacing="3.2" fill="${color}">CHINA QUEST</text>
  </g>`;
}

async function dataUri(file, w, h) {
  const buf = await sharp(file)
    .resize(w, h, { fit: 'cover', position: 'centre' })
    .modulate({ brightness: 1.03, saturation: 1.04 })
    .jpeg({ quality: 86, mozjpeg: true })
    .toBuffer();
  return `data:image/jpeg;base64,${buf.toString('base64')}`;
}

async function buildSvg() {
  const thumbSpecs = [
    { file: cleanFiles.nature, x: 610, y: 92, w: 132, h: 172, rot: -5 },
    { file: cleanFiles.food, x: 728, y: 72, w: 132, h: 172, rot: 2 },
    { file: cleanFiles.culture, x: 824, y: 98, w: 118, h: 158, rot: 6 }
  ];
  let defs = '';
  let thumbs = '';
  for (let i = 0; i < thumbSpecs.length; i++) {
    const t = thumbSpecs[i];
    const href = await dataUri(t.file, 300, 380);
    defs += `<clipPath id="tc${i}"><rect x="${t.x}" y="${t.y}" width="${t.w}" height="${t.h}" rx="14"/></clipPath>`;
    const cx = t.x + t.w / 2;
    const cy = t.y + t.h / 2;
    thumbs += `<g transform="rotate(${t.rot} ${cx} ${cy})">
      <rect x="${t.x - 6}" y="${t.y - 6}" width="${t.w + 12}" height="${t.h + 12}" rx="18" fill="#FFFFFF" filter="url(#thumbSh)"/>
      <image href="${href}" x="${t.x}" y="${t.y}" width="${t.w}" height="${t.h}" preserveAspectRatio="xMidYMid slice" clip-path="url(#tc${i})"/>
    </g>`;
  }

  // 5-day routes keep the original rhythm; 4-day routes use taller cards + wider gaps to fill the page.
  const cardH = days.length === 4 ? 214 : 182;
  const cardGap = days.length === 4 ? 34 : 12;
  const dy = (cardH - 182) / 2;
  let cards = '';
  days.forEach((d, i) => {
    const y = 394 + i * (cardH + cardGap);
    const cy = y + cardH / 2;
    cards += `<g>
      <rect x="48" y="${y}" width="904" height="${cardH}" rx="24" fill="#FFFDF9" stroke="#E7DDCB" stroke-width="1.4"/>
      <circle cx="101" cy="${cy}" r="43" fill="#2B5B84"/>
      <text x="101" y="${cy + 7}" text-anchor="middle" font-family="${FONT_SERIF}" font-size="35" font-weight="700" fill="#FFFFFF">${d.n}</text>
      <text x="101" y="${cy + 25}" text-anchor="middle" font-family="${FONT_SANS}" font-size="8" font-weight="800" letter-spacing="2" fill="#E7C77E">DAY</text>
      ${d.theme ? `<text x="916" y="${y + 30}" text-anchor="end" font-family="${FONT_SERIF}" font-size="16.5" font-style="italic" font-weight="700" fill="#8A6A25">${escapeXml(d.theme)}</text>` : ''}`;
    const n = d.stops.length;
    const rowYs = n === 1 ? [y + 100 + dy] : n === 2 ? [y + 66 + dy, y + 120 + dy] : n === 3 ? [y + 48 + dy, y + 96 + dy, y + 144 + dy] : n === 4 ? [y + 46 + dy, y + 82 + dy, y + 118 + dy, y + 154 + dy] : [y + 44 + dy, y + 74 + dy, y + 104 + dy, y + 134 + dy, y + 164 + dy];
    const nameSize = n === 1 ? 22 : n === 4 ? 18.2 : n === 5 ? 17.2 : 19.5;
    const sepGap = n === 5 ? 12 : n === 4 ? 14 : 15;
    d.stops.forEach((stop, j) => {
      const ry = rowYs[j];
      cards += `
        <text x="172" y="${ry}" font-family="${FONT_SANS}" font-size="10.5" font-weight="800" letter-spacing="1.6" fill="#B0812F">${escapeXml(stop.label)}</text>
        <text x="270" y="${ry}" font-family="${FONT_SANS}" font-size="${nameSize}" font-weight="700" fill="#183341">${escapeXml(stop.name)}</text>`;
      if (j < n - 1) cards += `<line x1="172" y1="${ry + sepGap}" x2="916" y2="${ry + sepGap}" stroke="#EFE6D6" stroke-width="1"/>`;
    });
    cards += `</g>`;
  });

  const urlLine = `GET THE FULL ROUTE & MAP → JOINCHINAQUEST.COM/ROUTE/${cityId.toUpperCase()}`;
  // Long city names (Shanghai, Guangzhou…) must clear the three thumbnails at x≈604
  const citySize = city.length >= 10 ? 92 : city.length >= 7 ? 104 : 126;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1000" height="1500" viewBox="0 0 1000 1500">
    <defs>
      <linearGradient id="bgB" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#F8F3E9"/><stop offset="1" stop-color="#EFE4D1"/></linearGradient>
      <filter id="thumbSh" x="-20%" y="-20%" width="140%" height="145%"><feDropShadow dx="0" dy="8" stdDeviation="10" flood-color="#213A46" flood-opacity=".18"/></filter>
      ${defs}
    </defs>
    <rect width="1000" height="1500" fill="url(#bgB)"/>
    <circle cx="916" cy="134" r="196" fill="#EADBC0" opacity=".38"/>
    <text x="948" y="312" text-anchor="end" font-family="${FONT_SERIF}" font-size="174" font-weight="700" fill="none" stroke="#D8C7A8" stroke-width="1.8" opacity=".55">${String(days.length).padStart(2, '0')}</text>
    ${brandMark(58, 54)}
    ${thumbs}
    <text x="60" y="138" font-family="${FONT_SANS}" font-size="11.5" font-weight="800" letter-spacing="2.6" fill="#B0812F">${days.length} DAYS · ${totalStops} STOPS · ONE CLASSIC ROUTE</text>
    <text x="54" y="266" font-family="${FONT_SERIF}" font-size="${citySize}" font-weight="700" letter-spacing="-3" fill="#183341">${escapeXml(city)}</text>
    <text x="58" y="338" font-family="${FONT_SERIF}" font-size="72" font-style="italic" font-weight="700" letter-spacing="-1.5" fill="#2B5B84">in ${numberWord} days.</text>
    <text x="60" y="372" font-family="${FONT_SANS}" font-size="17.5" font-weight="600" fill="#516878">${escapeXml(subtitle)}</text>
    ${cards}
    <rect x="48" y="1390" width="904" height="56" rx="28" fill="#2B5B84"/>
    <text x="500" y="1424" text-anchor="middle" font-family="${FONT_SANS}" font-size="14.5" font-weight="800" letter-spacing="1.7" fill="#FFFFFF">${escapeXml(urlLine)}</text>
    <text x="500" y="1478" text-anchor="middle" font-family="${FONT_SANS}" font-size="10.5" font-weight="700" letter-spacing="2.2" fill="#7B8C93">CHINA QUEST · TRAVEL TRACE</text>
  </svg>`;
}

async function writeCaptions() {
  const block = `<!-- pin:itinerary:${cityId}:start -->
## ${city} City Itinerary

- **Image**: \`public/pinterest/${cityId}-itinerary.jpg\`
- **Title**: ${cfg.pinTitle || `${city} in ${days.length} Days: The Classic Itinerary`}
- **Description**: ${cfg.pinDescription || `${city} in ${days.length} days, planned day by day with ${totalStops} stops. Save the route, then open it on the interactive map and add stops to your own trip.`}
- **Link**: https://www.joinchinaquest.com/en/route/${cityId}
- **Hashtags**: ${cfg.hashtags || `#${city.replace(/[^a-zA-Z0-9]/g, '')} #ChinaTravel #ChinaItinerary #ChinaTravelTips`}

<!-- pin:itinerary:${cityId}:end -->`;
  let text = fs.existsSync(captionsFile) ? await fsp.readFile(captionsFile, 'utf8') : '# Pinterest captions\n';
  const re = new RegExp(`<!-- pin:itinerary:${cityId}:start -->[\\s\\S]*?<!-- pin:itinerary:${cityId}:end -->`);
  text = re.test(text) ? text.replace(re, block) : `${text.trim()}\n\n${block}\n`;
  await fsp.writeFile(captionsFile, `${text.trim()}\n`);
}

async function writeCredits() {
  let text = fs.existsSync(creditsFile) ? await fsp.readFile(creditsFile, 'utf8') : '# Pinterest image credits\n';
  const block = `## ${city} City Itinerary (${cityId})\n- layout + editorial day titles: China Quest original\n- thumbnails: \`${cityId}-{nature,food,culture}-clean.jpg\` (credits above)`;
  const re = new RegExp(`## ${city.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')} City Itinerary \\(${cityId}\\)[\\s\\S]*?(?=\\n## |$)`);
  text = re.test(text) ? text.replace(re, block) : `${text.trim()}\n\n${block}\n`;
  await fsp.writeFile(creditsFile, `${text.trim()}\n`);
}

const svg = await buildSvg();
await sharp(Buffer.from(svg)).jpeg({ quality: 94, mozjpeg: true }).toFile(outFile);
await writeCaptions();
await writeCredits();
const meta = await sharp(outFile).metadata();
console.log(`Generated ${meta.width}×${meta.height}: ${path.relative(root, outFile)}`);
console.log(`Updated public/pinterest/captions.md (itinerary:${cityId}) and CREDITS.md`);
