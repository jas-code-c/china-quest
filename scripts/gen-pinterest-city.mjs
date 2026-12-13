#!/usr/bin/env node
/**
 * Pinterest manual-asset pipeline — one city, three curated images, one visual system.
 *
 * Usage: npm run pinterest:city -- chengdu
 *
 * STRICT MANUAL MODE:
 * - Reads ONLY scripts/pinterest-manual-assets.json.
 * - No Commons search, no city-cover fallback, no automatic POI scraping.
 * - Missing city or missing theme = skip. Nothing ugly is generated just to fill slots.
 *
 * Config:
 *   { "<cityId>": { "nature|food|culture": { title, image, credit?, source? } } }
 *   image = https URL or a local path relative to the Next.js project root.
 *
 * Output:
 *   public/pinterest/<cityId>-<nature|food|culture>.jpg
 *   public/pinterest/captions.md
 *   public/pinterest/CREDITS.md
 */
import fs from 'node:fs';
import fsp from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
import sharp from 'sharp';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, '..');
const require = createRequire(import.meta.url);
const routes = require(path.join(root, 'data/routes.js'));
const boards = JSON.parse(await fsp.readFile(path.join(__dirname, 'pinterest-boards.json'), 'utf8'));
const manual = JSON.parse(await fsp.readFile(path.join(__dirname, 'pinterest-manual-assets.json'), 'utf8'));

const cityArg = (process.argv[2] || '').trim().toLowerCase();
if (!cityArg) {
  console.error('Usage: npm run pinterest:city -- <cityId>   e.g. chengdu');
  process.exit(1);
}

const route =
  routes.getAllRoutes('en', []).find(
    (r) => r.id === cityArg || String(r.city || '').toLowerCase() === cityArg
  ) || null;
if (!route) {
  console.error(`Unknown cityId "${cityArg}". Use an id from data/routes.js.`);
  process.exit(1);
}

const cityId = route.id;
const city = route.city || route.name;
const outDir = path.join(root, 'public', 'pinterest');
const cacheDir = path.join(outDir, '_cache');
await fsp.mkdir(outDir, { recursive: true });
await fsp.mkdir(cacheDir, { recursive: true });

const HEADLINES = {
  nature: (c) => `The real ${c} is waiting.`,
  food: (c) => `Eat your way through ${c}.`,
  culture: (c) => `Unlock the soul of ${c}.`
};
const BOARD_KEYS = ['nature', 'food', 'culture'];
const UA = 'ChinaQuestPinterestBot/1.0 (https://www.joinchinaquest.com; curated editorial pins)';

function escapeXml(s) {
  return String(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function wrap(text, maxChars = 15) {
  const words = String(text).trim().split(/\s+/);
  const lines = [];
  let line = '';
  for (const word of words) {
    if (!line) line = word;
    else if (`${line} ${word}`.length <= maxChars) line += ` ${word}`;
    else {
      lines.push(line);
      line = word;
    }
  }
  if (line) lines.push(line);
  return lines;
}

async function loadManualImage(entry, kind) {
  const image = String(entry.image || '').trim();
  if (!image) return null;

  if (/^https?:\/\//i.test(image)) {
    const hash = crypto.createHash('sha1').update(image).digest('hex').slice(0, 10);
    const cacheFile = path.join(cacheDir, `${cityId}-${kind}-${hash}.jpg`);
    if (fs.existsSync(cacheFile)) return { buffer: await fsp.readFile(cacheFile), resolved: image, cached: true };
    const res = await fetch(image, {
      headers: { 'User-Agent': UA, Accept: 'image/avif,image/webp,image/jpeg,image/png,*/*' },
      signal: AbortSignal.timeout(30000)
    });
    if (!res.ok) throw new Error(`Image HTTP ${res.status}: ${image}`);
    const buffer = Buffer.from(await res.arrayBuffer());
    if (buffer.length < 50_000) throw new Error(`Image suspiciously small: ${image}`);
    await fsp.writeFile(cacheFile, buffer);
    return { buffer, resolved: image, cached: false };
  }

  const local = path.isAbsolute(image) ? image : path.resolve(root, image);
  if (!fs.existsSync(local)) throw new Error(`Local image not found: ${image}`);
  return { buffer: await fsp.readFile(local), resolved: local, cached: true };
}

function templateSvg({ category, title, credit }) {
  const lines = wrap(title, 15);
  const fontSize = lines.length >= 3 ? 96 : 106;
  const titleTop = lines.length >= 3 ? 252 : 292;
  const tspans = lines
    .map((line, i) => `<tspan x="500" dy="${i === 0 ? 0 : Math.round(fontSize * 0.91)}">${escapeXml(line)}</tspan>`)
    .join('');

  return `
  <svg xmlns="http://www.w3.org/2000/svg" width="1000" height="1500" viewBox="0 0 1000 1500">
    <defs>
      <linearGradient id="navy" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#071a25" stop-opacity=".88"/>
        <stop offset=".30" stop-color="#071a25" stop-opacity=".58"/>
        <stop offset=".51" stop-color="#071a25" stop-opacity=".12"/>
        <stop offset=".69" stop-color="#071a25" stop-opacity=".28"/>
        <stop offset=".83" stop-color="#071a25" stop-opacity=".80"/>
        <stop offset="1" stop-color="#071a25" stop-opacity=".96"/>
      </linearGradient>
      <linearGradient id="button" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0" stop-color="#F5E1AB"/>
        <stop offset="1" stop-color="#D9AD5E"/>
      </linearGradient>
    </defs>
    <rect width="1000" height="1500" fill="url(#navy)"/>
    <rect x="26" y="26" width="948" height="1448" fill="none" stroke="#F0D899" stroke-opacity=".34"/>

    <g font-family="Helvetica, Arial, sans-serif">
      <circle cx="71" cy="79" r="12" fill="none" stroke="#E7CC91" stroke-width="1.7"/>
      <path d="M65 83l9-12 5 8" fill="none" stroke="#F6E7C2" stroke-width="1.8"/>
      <text x="93" y="85" fill="#F8F2E7" font-size="13" font-weight="700" letter-spacing="3.8">CHINA QUEST · ${escapeXml(city.toUpperCase())}</text>
      <text x="500" y="160" text-anchor="middle" fill="#E8CC8C" font-size="11" font-weight="700" letter-spacing="4.4">${escapeXml(category.toUpperCase())}</text>
    </g>

    <g>
      <line x1="402" y1="${titleTop - 58}" x2="598" y2="${titleTop - 58}" stroke="#E8CC8C" stroke-opacity=".58"/>
      <text x="500" y="${titleTop}" text-anchor="middle" fill="#FFFFFF" font-family="Baskerville, Georgia, 'Times New Roman', serif" font-size="${fontSize}" font-weight="700" letter-spacing="-4">${tspans}</text>
    </g>

    <g font-family="Helvetica, Arial, sans-serif">
      <rect x="264" y="1204" width="472" height="68" rx="34" fill="url(#button)"/>
      <text x="500" y="1246" text-anchor="middle" fill="#122B38" font-size="19" font-weight="800">Discover the Free Itinerary →</text>
      <text x="500" y="1412" text-anchor="middle" fill="#F8F2E7" fill-opacity=".66" font-size="12" font-weight="700" letter-spacing="3.4">JOINCHINAQUEST.COM</text>
      <text x="500" y="1472" text-anchor="middle" fill="#F8F2E7" fill-opacity=".40" font-size="8">${escapeXml(credit || 'China Quest')}</text>
    </g>
  </svg>`;
}

async function makePin(kind, entry, loaded) {
  const board = boards[kind];
  const out = path.join(outDir, `${cityId}-${board.fileSuffix}.jpg`);
  const base = await sharp(loaded.buffer)
    .resize(1000, 1500, { fit: 'cover', position: 'centre' })
    .modulate({ brightness: 0.86, saturation: 1.03 })
    .sharpen({ sigma: 0.7 })
    .toBuffer();
  const svg = Buffer.from(templateSvg({
    category: entry.title,
    title: HEADLINES[kind](city),
    credit: `Photo: ${entry.credit || 'China Quest'}`
  }));
  await sharp(base)
    .composite([{ input: svg }])
    .jpeg({ quality: 93, mozjpeg: true })
    .toFile(out);
  return {
    kind,
    board: board.board,
    img: out,
    poi: entry.title,
    credit: entry.credit || 'China Quest',
    source: entry.source || loaded.resolved,
    image: entry.image
  };
}

function captionBlock(results) {
  const date = new Date().toISOString().slice(0, 10);
  const sections = results.map((r) => {
    const cityTag = `#${city.replace(/[^a-zA-Z0-9]/g, '')}`;
    const tags =
      r.kind === 'nature'
        ? `${cityTag} #ChinaNature #ChinaTravel #Landscapes`
        : r.kind === 'food'
          ? `${cityTag} #ChinaFood #ChineseCuisine #FoodTravel`
          : `${cityTag} #ChinaCulture #HeritageTravel #ChinaTravel`;
    const title =
      r.kind === 'nature'
        ? `${city}: Where China Gets Wild`
        : r.kind === 'food'
          ? `${city}: The Ultimate Foodie Destination`
          : `${city}: Unlock Its Heritage`;
    const desc =
      r.kind === 'nature'
        ? `${r.poi} is the kind of place that makes the map worth opening. Follow this ${route.days}-day ${city} route for the view, the walk and the story behind it.`
        : r.kind === 'food'
          ? `${r.poi} is why ${city} deserves more than a quick stop. Find the right local plate, then build the rest of your route around it.`
          : `${r.poi} turns a city break into something you remember. Explore ${city}'s heritage, then collect its digital badge on the trip.`;
    return `### ${r.kind[0].toUpperCase() + r.kind.slice(1)} — ${r.board}
- **Image**: \`public/pinterest/${cityId}-${boards[r.kind].fileSuffix}.jpg\`
- **POI**: ${r.poi}
- **Title**: ${title}
- **Description**: ${desc}
- **Link**: https://www.joinchinaquest.com/en/route/${cityId}
- **Hashtags**: ${tags}`;
  }).join('\n\n');

  return `<!-- city:${cityId}:start -->
## ${city} — ${date}

${sections}

<!-- city:${cityId}:end -->`;
}

async function writeCaptions(results) {
  const file = path.join(outDir, 'captions.md');
  let text = fs.existsSync(file) ? await fsp.readFile(file, 'utf8') : '# Pinterest captions\n';
  const block = captionBlock(results);
  const re = new RegExp(`<!-- city:${cityId}:start -->[\\s\\S]*?<!-- city:${cityId}:end -->`);
  text = re.test(text) ? text.replace(re, block) : `${text.trim()}\n\n${block}`;
  await fsp.writeFile(file, `${text.trim()}\n`);
}

async function writeCredits(results) {
  const file = path.join(outDir, 'CREDITS.md');
  let text = fs.existsSync(file) ? await fsp.readFile(file, 'utf8') : '# Pinterest image credits\n';
  const lines = results
    .map((r) => `- ${r.kind}: ${r.poi} — ${r.credit} — ${r.source}`)
    .join('\n');
  const block = `## ${city} (${cityId})\n${lines}\n`;
  const re = new RegExp(`## ${city.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')} \\(${cityId}\\)[\\s\\S]*?(?=\\n## |$)`);
  text = re.test(text) ? text.replace(re, block) : `${text.trim()}\n\n${block}`;
  await fsp.writeFile(file, `${text.trim()}\n`);
}

async function main() {
  const config = manual[cityId] || manual[cityArg] || null;
  if (!config) {
    console.log(`Skipped ${city} (${cityId}): add this city to scripts/pinterest-manual-assets.json first.`);
    return;
  }

  const results = [];
  for (const kind of BOARD_KEYS) {
    const entry = config[kind];
    if (!entry || !entry.title || !entry.image) {
      console.log(`  skip ${kind}: no manual title/image configured.`);
      continue;
    }
    console.log(`  ${kind}: ${entry.title}`);
    const loaded = await loadManualImage(entry, kind);
    results.push(await makePin(kind, entry, loaded));
  }

  if (!results.length) {
    console.log(`Skipped ${city} (${cityId}): config has no complete nature/food/culture entries.`);
    return;
  }

  await writeCaptions(results);
  await writeCredits(results);

  console.log(`\nGenerated ${results.length} × 1000×1500 Pinterest pin(s) for ${city}:`);
  for (const r of results) console.log(`- ${path.relative(root, r.img)}  [${r.board}]`);
  console.log('- public/pinterest/captions.md');
  console.log('\nNext city: add its 3 curated images to scripts/pinterest-manual-assets.json, then run:');
  console.log('npm run pinterest:city -- <cityId>');
}

main().catch((err) => {
  console.error(`\nERROR: ${err.message}`);
  process.exit(1);
});
