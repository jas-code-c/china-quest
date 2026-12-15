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
const cleanDir = path.join(root, 'public', 'images', 'cities');
const cacheDir = path.join(outDir, '_cache');
await fsp.mkdir(outDir, { recursive: true });
await fsp.mkdir(cleanDir, { recursive: true });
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

function templateSvg({ category, title, credit, panel = 'top' }) {
  const lines = wrap(title, 16);
  const fontSize = lines.length >= 3 ? 78 : 84;
  const titlePanelHeight = lines.length >= 3 ? 342 : 272;
  const titlePanelTop = panel === 'lower' ? (lines.length >= 3 ? 670 : 690) : (lines.length >= 3 ? 225 : 245);
  const titleFirstY = titlePanelTop + (lines.length >= 3 ? 91 : 99);
  const lineHeight = Math.round(fontSize * 0.94);
  const tspans = lines
    .map((line, i) => `<tspan x="500" dy="${i === 0 ? 0 : lineHeight}">${escapeXml(line)}</tspan>`)
    .join('');

  return `
  <svg xmlns="http://www.w3.org/2000/svg" width="1000" height="1500" viewBox="0 0 1000 1500">
    <defs>
      <linearGradient id="button" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0" stop-color="#F8E6B7"/>
        <stop offset="1" stop-color="#DEB767"/>
      </linearGradient>
      <filter id="panelShadow" x="-20%" y="-20%" width="140%" height="160%">
        <feDropShadow dx="0" dy="10" stdDeviation="14" flood-color="#173042" flood-opacity=".18"/>
      </filter>
      <filter id="buttonShadow" x="-20%" y="-20%" width="140%" height="170%">
        <feDropShadow dx="0" dy="7" stdDeviation="8" flood-color="#6F4E14" flood-opacity=".28"/>
      </filter>
    </defs>

    <g font-family="Helvetica, Arial, sans-serif">
      <rect x="52" y="46" width="334" height="42" rx="21" fill="#FFFFFF" fill-opacity=".88" filter="url(#panelShadow)"/>
      <circle cx="78" cy="67" r="10" fill="none" stroke="#B0812F" stroke-width="1.7"/>
      <path d="M73 70l8-10 4 7" fill="none" stroke="#2B5B84" stroke-width="1.8"/>
      <text x="97" y="73" fill="#2B5B84" font-size="12" font-weight="800" letter-spacing="3.1">CHINA QUEST · ${escapeXml(city.toUpperCase())}</text>

      <rect x="318" y="112" width="364" height="31" rx="15.5" fill="#FFFFFF" fill-opacity=".90" filter="url(#panelShadow)"/>
      <text x="500" y="133" text-anchor="middle" fill="#8A6A25" font-size="10.5" font-weight="800" letter-spacing="3.5">${escapeXml(category.toUpperCase())}</text>
    </g>

    <g filter="url(#panelShadow)">
      <rect x="62" y="${titlePanelTop}" width="876" height="${titlePanelHeight}" rx="28" fill="#FFFFFF" fill-opacity=".87"/>
      <rect x="62.75" y="${titlePanelTop + 0.75}" width="874.5" height="${titlePanelHeight - 1.5}" rx="27.5" fill="none" stroke="#FFFFFF" stroke-opacity=".72"/>
    </g>

    <text x="500" y="${titleFirstY}" text-anchor="middle" fill="#2B5B84" font-family="Arial Black, Helvetica Neue, Helvetica, Arial, sans-serif" font-size="${fontSize}" font-weight="900" letter-spacing="-2.6">${tspans}</text>

    <g font-family="Helvetica, Arial, sans-serif">
      <rect x="260" y="1200" width="480" height="72" rx="36" fill="url(#button)" filter="url(#buttonShadow)"/>
      <text x="500" y="1244" text-anchor="middle" fill="#17384A" font-size="18.5" font-weight="900" letter-spacing=".1">Discover the Free Itinerary →</text>

      <rect x="272" y="1372" width="456" height="72" rx="18" fill="#FFFFFF" fill-opacity=".84" filter="url(#panelShadow)"/>
      <text x="500" y="1402" text-anchor="middle" fill="#2B5B84" font-size="11.5" font-weight="800" letter-spacing="3.2">JOINCHINAQUEST.COM</text>
      <text x="500" y="1427" text-anchor="middle" fill="#516878" font-size="8">${escapeXml(credit || 'China Quest')}</text>
    </g>
  </svg>`;
}

async function makePin(kind, entry, loaded) {
  const board = boards[kind];
  const out = path.join(outDir, `${cityId}-${board.fileSuffix}.jpg`);
  const cleanOut = path.join(cleanDir, `${cityId}-${board.fileSuffix}-clean.jpg`);
  // 不压暗：保留原图亮度与颜色，只轻微提饱和；同一份底图同时输出无字竖图与带字海报
  const base = await sharp(loaded.buffer)
    .resize(1000, 1500, { fit: 'cover', position: 'centre' })
    .modulate({ brightness: 1.01, saturation: 1.06 })
    .sharpen({ sigma: 0.55 })
    .toBuffer();
  await sharp(base).jpeg({ quality: 93, mozjpeg: true }).toFile(cleanOut);
  const svg = Buffer.from(templateSvg({
    category: entry.title,
    title: HEADLINES[kind](city),
    credit: `Photo: ${entry.credit || 'China Quest'}`,
    panel: entry.panel || 'top'
  }));
  await sharp(base)
    .composite([{ input: svg }])
    .jpeg({ quality: 93, mozjpeg: true })
    .toFile(out);
  return {
    kind,
    board: board.board,
    img: out,
    cleanImg: cleanOut,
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

  console.log(`\nGenerated ${results.length} × 1000×1500 poster + clean pair(s) for ${city}:`);
  for (const r of results) {
    console.log(`- ${path.relative(root, r.img)}  [${r.board}]`);
    console.log(`- ${path.relative(root, r.cleanImg)}  [clean]`);
  }
  console.log('- public/pinterest/captions.md');
  console.log('\nNext city: add its 3 curated images to scripts/pinterest-manual-assets.json, then run:');
  console.log('npm run pinterest:city -- <cityId>');
}

main().catch((err) => {
  console.error(`\nERROR: ${err.message}`);
  process.exit(1);
});
