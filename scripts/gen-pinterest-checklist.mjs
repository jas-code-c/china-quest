#!/usr/bin/env node
/**
 * Pinterest editorial pin — China Trip Checklist (Photo Card concept C).
 *
 * Usage: npm run pinterest:checklist
 *
 * Output:
 *   public/pinterest/china-trip-checklist.jpg  (1000×1500)
 *   public/pinterest/captions.md               (checklist block updated in place)
 */
import fs from 'node:fs';
import fsp from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, '..');
const outDir = path.join(root, 'public', 'pinterest');
const outFile = path.join(outDir, 'china-trip-checklist.jpg');
const headerPhoto = path.join(root, 'public', 'huangshan-cloudsea.jpg');
const captionsFile = path.join(outDir, 'captions.md');
await fsp.mkdir(outDir, { recursive: true });

const FONT_SANS = 'Helvetica Neue, Helvetica, Arial, sans-serif';
const FONT_SERIF = 'Georgia, Times New Roman, serif';

const sections = [
  {
    no: '01',
    title: 'BEFORE YOU BOOK',
    items: [
      ['Check passport validity +', 'visa / visa-free eligibility'],
      ['Book flights and pick', 'your arrival city'],
      ['Reserve stays that can', 'register foreign guests'],
      ['Map your must-see cities', 'and travel dates']
    ]
  },
  {
    no: '02',
    title: 'BEFORE YOU FLY',
    items: [
      ['Set up China Railway 12306', 'and verify your passport'],
      ['Link a card to Alipay or', 'WeChat Pay + carry cash'],
      ['Sort mobile data that works', 'in China + offline maps'],
      ['Save tickets, hotel addresses', 'and bookings offline']
    ]
  },
  {
    no: '03',
    title: 'IN YOUR BAG',
    items: [
      ['Type A / I plug adapter', '(China runs on 220V)'],
      ['Comfortable shoes + layers', 'for the season'],
      ['Translation app + key', 'phrases saved offline'],
      ['Travel insurance +', 'emergency contacts']
    ]
  }
];

function escapeXml(s) {
  return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

function brandMark(x, y, color = '#2B5B84', gold = '#B0812F') {
  return `
    <g transform="translate(${x} ${y})">
      <circle cx="13" cy="13" r="12" fill="none" stroke="${gold}" stroke-width="2"/>
      <path d="M7 16l8-10 4 7" fill="none" stroke="${color}" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/>
      <text x="36" y="18" font-family="${FONT_SANS}" font-size="16" font-weight="800" letter-spacing="3.2" fill="${color}">CHINA QUEST</text>
    </g>`;
}

function checklistCard(s, x, y, w, colGap) {
  const h = 180;
  const body = 15.3;
  const lh = 20;
  const colW = (w - 56 - colGap) / 2;
  let out = `<g>
    <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="20" fill="#FFFFFF" fill-opacity=".86" stroke="#E7DDCB" stroke-width="1.4"/>
    <text x="${x + 28}" y="${y + 32}" font-family="${FONT_SANS}" font-size="11.5" font-weight="800" letter-spacing="2.7" fill="#B0812F">${s.no}</text>
    <line x1="${x + 58}" y1="${y + 27}" x2="${x + 82}" y2="${y + 27}" stroke="#D8C7A8" stroke-width="1.4"/>
    <text x="${x + 94}" y="${y + 32}" font-family="${FONT_SANS}" font-size="12.5" font-weight="800" letter-spacing="2.4" fill="#2B5B84">${s.title}</text>`;
  s.items.forEach((lines, i) => {
    const cx = x + 28 + (i % 2) * (colW + colGap);
    const cy = y + (i < 2 ? 70 : 124);
    const num = String(i + 1 + Number(s.no) * 4 - 4).padStart(2, '0');
    out += `
      <g><rect x="${cx}" y="${cy - 12}" width="15" height="15" rx="4" fill="#FFFFFF" stroke="#2B5B84" stroke-width="1.8"/><path d="M${cx + 4.2} ${cy - 3.8}l2.8 3 4.4-6" fill="none" stroke="#B0812F" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></g>
      <text x="${cx + 25}" y="${cy + 1}" font-family="${FONT_SANS}" font-size="11" font-weight="800" fill="#B0812F">${num}</text>
      <text x="${cx + 52}" y="${cy + 1}" font-family="${FONT_SANS}" font-size="${body}" font-weight="700" fill="#183341">${escapeXml(lines[0])}</text>
      <text x="${cx + 52}" y="${cy + 1 + lh}" font-family="${FONT_SANS}" font-size="${body}" font-weight="500" fill="#445D69">${escapeXml(lines[1])}</text>`;
  });
  return `${out}</g>`;
}

async function renderPin() {
  if (!fs.existsSync(headerPhoto)) throw new Error(`Missing header photo: ${path.relative(root, headerPhoto)}`);
  const img = await sharp(headerPhoto)
    .resize(1000, 680, { fit: 'cover', position: 'centre' })
    .modulate({ brightness: 1.04, saturation: 1.04 })
    .jpeg({ quality: 88, mozjpeg: true })
    .toBuffer();
  const uri = `data:image/jpeg;base64,${img.toString('base64')}`;
  let cards = '';
  sections.forEach((s, i) => { cards += checklistCard(s, 82, 820 + i * 186, 836, 26); });

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1000" height="1500" viewBox="0 0 1000 1500">
    <defs>
      <linearGradient id="fadeC" x1="0" y1="0" x2="0" y2="1"><stop offset=".5" stop-color="#0B1E27" stop-opacity="0"/><stop offset="1" stop-color="#0B1E27" stop-opacity=".5"/></linearGradient>
      <linearGradient id="cardShadowC" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0E2028" stop-opacity=".25"/><stop offset="1" stop-color="#0E2028" stop-opacity=".08"/></linearGradient>
    </defs>
    <rect width="1000" height="1500" fill="#F3EDE2"/>
    <image href="${uri}" x="0" y="0" width="1000" height="680" preserveAspectRatio="xMidYMid slice"/>
    <rect x="0" y="360" width="1000" height="320" fill="url(#fadeC)"/>
    <rect x="56" y="48" width="308" height="44" rx="22" fill="#FFFFFF" fill-opacity=".9"/>
    ${brandMark(72, 62)}
    <text x="940" y="76" text-anchor="end" font-family="${FONT_SANS}" font-size="11.5" font-weight="800" letter-spacing="2.6" fill="#FFFFFF">SAVE THIS FOR LATER</text>
    <text x="58" y="558" font-family="${FONT_SERIF}" font-size="22" font-style="italic" font-weight="700" fill="#FFFFFF" opacity=".92">The first-timer edit</text>
    <rect x="44" y="578" width="912" height="874" rx="32" fill="url(#cardShadowC)"/>
    <rect x="40" y="568" width="920" height="878" rx="32" fill="#FFFDF9"/>
    <text x="82" y="628" font-family="${FONT_SANS}" font-size="11.5" font-weight="800" letter-spacing="2.8" fill="#B0812F">FREE · 12-POINT CHECKLIST</text>
    <text x="78" y="714" font-family="${FONT_SERIF}" font-size="74" font-weight="700" letter-spacing="-2" fill="#183341">China Trip Checklist</text>
    <text x="82" y="756" font-family="${FONT_SANS}" font-size="18.5" font-weight="600" fill="#516878">Everything to sort before you fly — save it, screenshot it, share it.</text>
    <line x1="82" y1="786" x2="918" y2="786" stroke="#E7DDCB" stroke-width="1.5"/>
    ${cards}
    <rect x="40" y="1446" width="920" height="54" rx="0" fill="#2B5B84"/>
    <text x="500" y="1479" text-anchor="middle" font-family="${FONT_SANS}" font-size="14.5" font-weight="800" letter-spacing="1.8" fill="#FFFFFF">FIRST-TRIP ANSWERS → JOINCHINAQUEST.COM/FAQ</text>
  </svg>`;

  await sharp(Buffer.from(svg)).jpeg({ quality: 94, mozjpeg: true }).toFile(outFile);
  return outFile;
}

async function writeCredits() {
  const file = path.join(outDir, 'CREDITS.md');
  let text = fs.existsSync(file) ? await fsp.readFile(file, 'utf8') : '# Pinterest image credits\n';
  const block = `## China Trip Checklist\n- header photo: Huangshan — China Quest site asset (\`public/huangshan-cloudsea.jpg\`)\n- design + copy: China Quest original`;
  const re = /## China Trip Checklist\n[\s\S]*?(?=\n## |$)/;
  text = re.test(text) ? text.replace(re, block) : `${text.trim()}\n\n${block}\n`;
  await fsp.writeFile(file, `${text.trim()}\n`);
}

async function writeCaptions() {
  const block = `<!-- pin:china-trip-checklist:start -->
## China Trip Checklist

- **Image**: \`public/pinterest/china-trip-checklist.jpg\`
- **Title**: China Trip Checklist: 12 Things to Sort Before You Fly
- **Description**: First time in China? Save this 12-point checklist: check passport and visa or visa-free eligibility, book flights and stays, set up China Railway 12306, link Alipay or WeChat Pay, sort mobile data and offline maps, pack a Type A/I adapter — plus the small things that make arrival easier. Get the full China travel FAQ at the link.
- **Link**: https://www.joinchinaquest.com/en/faq
- **Hashtags**: #ChinaTravel #ChinaTrip #TravelChecklist #FirstTimeInChina #ChinaTravelTips

<!-- pin:china-trip-checklist:end -->`;
  let text = fs.existsSync(captionsFile) ? await fsp.readFile(captionsFile, 'utf8') : '# Pinterest captions\n';
  const re = /<!-- pin:china-trip-checklist:start -->[\s\S]*?<!-- pin:china-trip-checklist:end -->/;
  text = re.test(text) ? text.replace(re, block) : `${text.trim()}\n\n${block}\n`;
  await fsp.writeFile(captionsFile, `${text.trim()}\n`);
}

const file = await renderPin();
await writeCaptions();
await writeCredits();
const meta = await sharp(file).metadata();
console.log(`Generated ${meta.width}×${meta.height}: ${path.relative(root, file)}`);
console.log('Updated public/pinterest/captions.md (china-trip-checklist block)');
