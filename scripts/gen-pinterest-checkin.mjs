#!/usr/bin/env node
/**
 * Pinterest pin — China Travel Check-in Challenge.
 * Uses the real mastered city badge SVGs from public/badges.
 *
 * Usage: npm run pinterest:checkin
 *
 * Output:
 *   public/pinterest/check-in-challenge.jpg  (1000×1500)
 *   public/pinterest/captions.md             (idempotent block)
 *   public/pinterest/CREDITS.md              (idempotent block)
 */
import fs from 'node:fs';
import fsp from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, '..');
const outDir = path.join(root, 'public', 'pinterest');
const outFile = path.join(outDir, 'check-in-challenge.jpg');
const captionsFile = path.join(outDir, 'captions.md');
const creditsFile = path.join(outDir, 'CREDITS.md');
const LINK = 'https://www.joinchinaquest.com/en/check-in-challenge';
await fsp.mkdir(outDir, { recursive: true });

const SANS = 'Helvetica Neue, Helvetica, Arial, sans-serif';
const SERIF = 'Georgia, Times New Roman, serif';
const BADGES = [
  { id: 'beijing', label: 'BEIJING' },
  { id: 'shanghai', label: 'SHANGHAI' },
  { id: 'chengdu', label: 'CHENGDU' }
];

async function badgeUri(id) {
  const file = path.join(root, 'public', 'badges', `${id}-mastered.svg`);
  if (!fs.existsSync(file)) throw new Error(`Missing badge SVG: ${path.relative(root, file)}`);
  const buf = await sharp(await fsp.readFile(file), { density: 220 })
    .resize(300, 300, { fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } })
    .png()
    .toBuffer();
  return `data:image/png;base64,${buf.toString('base64')}`;
}

const badgeUris = await Promise.all(BADGES.map((b) => badgeUri(b.id)));

const centers = [196, 500, 804];
const medallions = BADGES.map((b, i) => {
  const cx = centers[i];
  const cy = 716;
  return `<g>
    <circle cx="${cx}" cy="${cy}" r="98" fill="none" stroke="#D9B56A" stroke-opacity=".35" stroke-width="1.2"/>
    <circle cx="${cx}" cy="${cy}" r="88" fill="url(#disc)" stroke="#D9B56A" stroke-width="2.5"/>
    <circle cx="${cx}" cy="${cy}" r="78" fill="none" stroke="#FFFFFF" stroke-opacity=".14" stroke-width="1.2"/>
    <image href="${badgeUris[i]}" x="${cx - 73}" y="${cy - 73}" width="146" height="146"/>
    <text x="${cx}" y="846" text-anchor="middle" font-family="${SERIF}" font-size="22" font-weight="700" letter-spacing="2.2" fill="#F6F0E3">${b.label}</text>
    <text x="${cx}" y="868" text-anchor="middle" font-family="${SANS}" font-size="9.5" font-weight="800" letter-spacing="2.4" fill="#E7C77E">CITY BADGE</text>
  </g>`;
}).join('\n');

const STEPS = [
  { n: '01', title: 'CHECK IN', lines: ["Tap a spot you've", 'already visited.'] },
  { n: '02', title: 'LIGHT UP', lines: ['Watch your map fill in', 'city by city.'] },
  { n: '03', title: 'COLLECT', lines: ['Unlock city, food &amp;', 'culture badges.'] }
];
const steps = STEPS.map((s, i) => {
  const x = 52 + i * 307;
  const y = 940;
  return `<g>
    <rect x="${x}" y="${y}" width="282" height="118" rx="22" fill="#FFFDF9" stroke="#E7DDCB" stroke-width="1.4" filter="url(#softShadow)"/>
    <text x="${x + 22}" y="${y + 51}" font-family="${SERIF}" font-size="31" font-weight="700" fill="#B0812F">${s.n}</text>
    <text x="${x + 72}" y="${y + 45}" font-family="${SANS}" font-size="15.5" font-weight="800" letter-spacing=".6" fill="#183341">${s.title}</text>
    <line x1="${x + 22}" y1="${y + 62}" x2="${x + 260}" y2="${y + 62}" stroke="#EFE4D2" stroke-width="1.2"/>
    <text x="${x + 22}" y="${y + 83}" font-family="${SANS}" font-size="12.5" font-weight="600" fill="#526574">${s.lines[0]}</text>
    <text x="${x + 22}" y="${y + 102}" font-family="${SANS}" font-size="12.5" font-weight="600" fill="#526574">${s.lines[1]}</text>
  </g>`;
}).join('\n');

const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1000" height="1500" viewBox="0 0 1000 1500">
  <defs>
    <linearGradient id="card" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#0E2A3A"/><stop offset=".6" stop-color="#183E52"/><stop offset="1" stop-color="#0F2B3A"/>
    </linearGradient>
    <radialGradient id="disc" cx=".5" cy=".32" r=".75">
      <stop offset="0" stop-color="#204A60"/><stop offset=".62" stop-color="#123142"/><stop offset="1" stop-color="#091A25"/>
    </radialGradient>
    <linearGradient id="button" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stop-color="#F8E6B7"/><stop offset="1" stop-color="#DEB767"/>
    </linearGradient>
    <filter id="softShadow" x="-20%" y="-20%" width="140%" height="170%">
      <feDropShadow dx="0" dy="8" stdDeviation="10" flood-color="#173042" flood-opacity=".12"/>
    </filter>
    <filter id="cardShadow" x="-15%" y="-15%" width="130%" height="150%">
      <feDropShadow dx="0" dy="14" stdDeviation="18" flood-color="#173042" flood-opacity=".22"/>
    </filter>
    <filter id="buttonShadow" x="-20%" y="-20%" width="140%" height="170%">
      <feDropShadow dx="0" dy="8" stdDeviation="9" flood-color="#6F4E14" flood-opacity=".28"/>
    </filter>
  </defs>

  <!-- warm paper base + subtle compass / route ornaments -->
  <rect width="1000" height="1500" fill="#F6F0E4"/>
  <circle cx="896" cy="148" r="248" fill="#EADCC3" opacity=".42"/>
  <circle cx="896" cy="148" r="180" fill="none" stroke="#D9B56A" stroke-opacity=".38" stroke-width="1.5"/>
  <circle cx="896" cy="148" r="300" fill="none" stroke="#FFFFFF" stroke-opacity=".55" stroke-width="20"/>
  <circle cx="36" cy="1302" r="196" fill="#E9DCC5" opacity=".36"/>
  <path d="M-30 468 C 120 420 210 500 300 460" fill="none" stroke="#D9B56A" stroke-opacity=".28" stroke-width="2" stroke-dasharray="4 9"/>
  <path d="M-30 1290 C 110 1235 190 1325 260 1290" fill="none" stroke="#2B5B84" stroke-opacity=".12" stroke-width="2" stroke-dasharray="3 10"/>

  <!-- brand + free pill -->
  <g font-family="${SANS}">
    <rect x="52" y="44" width="436" height="44" rx="22" fill="#FFFFFF" fill-opacity=".92" filter="url(#softShadow)"/>
    <circle cx="78" cy="66" r="10" fill="none" stroke="#B0812F" stroke-width="1.7"/>
    <path d="M73 69l8-10 4 7" fill="none" stroke="#2B5B84" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"/>
    <text x="98" y="72" font-family="${SANS}" font-size="12" font-weight="800" letter-spacing="2.4" fill="#2B5B84">CHINA QUEST · CHECK-IN CHALLENGE</text>
    <rect x="792" y="44" width="156" height="44" rx="22" fill="#FFFFFF" fill-opacity=".92" filter="url(#softShadow)"/>
    <text x="870" y="72" text-anchor="middle" font-family="${SANS}" font-size="11" font-weight="800" letter-spacing="2.0" fill="#8A6A25">FREE TO START</text>
  </g>

  <!-- editorial headline -->
  <text x="58" y="146" font-family="${SANS}" font-size="11.5" font-weight="800" letter-spacing="2.8" fill="#B0812F">TRACK YOUR FOOTPRINTS · EARN REAL CITY BADGES</text>
  <g font-family="${SERIF}" font-weight="700" letter-spacing="-2">
    <text x="54" y="246" font-size="88" fill="#183341">Collect a badge</text>
    <text x="54" y="336" font-size="88" fill="#183341">for every city</text>
    <text x="56" y="426" font-size="88" font-style="italic" fill="#2B5B84">you explore.</text>
  </g>
  <text x="58" y="476" font-family="${SANS}" font-size="18" font-weight="600" fill="#516878">Check in at one spot to unlock a city badge. Reach 100% to master the city.</text>

  <!-- real city badge showcase -->
  <g filter="url(#cardShadow)">
    <rect x="52" y="520" width="896" height="392" rx="32" fill="url(#card)"/>
    <rect x="52.75" y="520.75" width="894.5" height="390.5" rx="31.25" fill="none" stroke="#D9B56A" stroke-opacity=".42" stroke-width="1.5"/>
  </g>
  <text x="88" y="565" font-family="${SANS}" font-size="11" font-weight="800" letter-spacing="2.8" fill="#E7C77E">REAL LANDMARK BADGES</text>
  <text x="912" y="565" text-anchor="end" font-family="${SANS}" font-size="10.5" font-weight="700" letter-spacing="2.0" fill="#FFFFFF" opacity=".55">SAMPLE CITIES</text>
  <line x1="88" y1="582" x2="912" y2="582" stroke="#FFFFFF" stroke-opacity=".14" stroke-width="1"/>
  ${medallions}

  <!-- 3 steps -->
  ${steps}

  <!-- rule strip -->
  <rect x="52" y="1080" width="896" height="56" rx="28" fill="#FFFFFF" fill-opacity=".86" stroke="#E7DDCB" stroke-width="1.4" filter="url(#softShadow)"/>
  <text x="500" y="1115" text-anchor="middle" font-family="${SANS}" font-size="15.5" font-weight="700" fill="#36566A">1 spot = basic city badge   ·   100% = city master</text>

  <!-- CTA -->
  <rect x="220" y="1168" width="560" height="78" rx="39" fill="url(#button)" filter="url(#buttonShadow)"/>
  <text x="500" y="1216" text-anchor="middle" font-family="${SANS}" font-size="22" font-weight="900" fill="#17384A" letter-spacing=".1">Start your check-in challenge →</text>
  <text x="500" y="1292" text-anchor="middle" font-family="${SANS}" font-size="12.5" font-weight="600" fill="#6B7D88">Free to use  ·  No account needed to start  ·  Works on mobile</text>

  <!-- footer -->
  <rect x="140" y="1334" width="720" height="88" rx="20" fill="#FFFFFF" fill-opacity=".90" filter="url(#softShadow)"/>
  <text x="500" y="1371" text-anchor="middle" font-family="${SANS}" font-size="14" font-weight="800" letter-spacing="2.0" fill="#2B5B84">JOINCHINAQUEST.COM/CHECK-IN-CHALLENGE</text>
  <text x="500" y="1397" text-anchor="middle" font-family="${SANS}" font-size="9.5" font-weight="700" letter-spacing="1.6" fill="#6B7D88">CHINA QUEST · TRAVEL TRACE · EARN BADGES CITY BY CITY</text>
</svg>`;

await sharp(Buffer.from(svg)).jpeg({ quality: 94, mozjpeg: true }).toFile(outFile);

const captionBlock = `<!-- pin:check-in-challenge:start -->
## China Travel Check-in Challenge

- **Image**: \`public/pinterest/check-in-challenge.jpg\`
- **Title**: China Travel Check-in Challenge: Collect a Badge for Every City
- **Description**: Most China guides only tell you where to go. China Quest remembers where you have been: check in at attractions, light up your travel map and collect real landmark badges city by city. One spot unlocks the basic city badge; 100% masters the city. Free to start, no account needed.
- **Link**: ${LINK}
- **Hashtags**: #ChinaTravel #TravelTracker #ChinaCheckInChallenge #TravelBadges #ChinaTrip

<!-- pin:check-in-challenge:end -->`;
let captions = fs.existsSync(captionsFile) ? await fsp.readFile(captionsFile, 'utf8') : '# Pinterest captions\n';
const capRe = /<!-- pin:check-in-challenge:start -->[\s\S]*?<!-- pin:check-in-challenge:end -->/;
captions = capRe.test(captions) ? captions.replace(capRe, captionBlock) : `${captions.trim()}\n\n${captionBlock}\n`;
await fsp.writeFile(captionsFile, `${captions.trim()}\n`);

const creditsBlock = `## China Travel Check-in Challenge\n- badge icons: China Quest original city badges (\`public/badges/{beijing,shanghai,chengdu}-mastered.svg\`)\n- layout + copy: China Quest original`;
let credits = fs.existsSync(creditsFile) ? await fsp.readFile(creditsFile, 'utf8') : '# Pinterest image credits\n';
const credRe = /## China Travel Check-in Challenge\n[\s\S]*?(?=\n## |$)/;
credits = credRe.test(credits) ? credits.replace(credRe, creditsBlock) : `${credits.trim()}\n\n${creditsBlock}\n`;
await fsp.writeFile(creditsFile, `${credits.trim()}\n`);

const meta = await sharp(outFile).metadata();
console.log(`Generated ${meta.width}×${meta.height}: ${path.relative(root, outFile)}`);
console.log('Updated public/pinterest/captions.md and CREDITS.md (check-in-challenge)');
