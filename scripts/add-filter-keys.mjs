// scripts/add-filter-keys.mjs
// 首页两级筛选区标题文案，17 语种。幂等。
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const LOCALES = ['en', 'zh', 'ja', 'ko', 'fr', 'de', 'es', 'ru', 'ar', 'pt', 'it', 'th', 'vi', 'id', 'ms', 'tr', 'nl'];

const K = {
  web_filter_title: {
    en: 'Filters', zh: '筛选', ja: '絞り込み', ko: '필터', fr: 'Filtres', de: 'Filter',
    es: 'Filtros', ru: 'Фильтры', ar: 'عوامل التصفية', pt: 'Filtros', it: 'Filtri',
    th: 'ตัวกรอง', vi: 'Bộ lọc', id: 'Filter', ms: 'Penapis', tr: 'Filtreler', nl: 'Filters'
  },
  filter_pref_title: {
    en: 'Travel preferences', zh: '旅行偏好', ja: '旅の好み', ko: '여행 취향',
    fr: 'Préférences de voyage', de: 'Reisevorlieben', es: 'Preferencias de viaje',
    ru: 'Предпочтения', ar: 'تفضيلات السفر', pt: 'Preferências de viagem',
    it: 'Preferenze di viaggio', th: 'ความชอบในการเดินทาง', vi: 'Sở thích du lịch',
    id: 'Preferensi perjalanan', ms: 'Keutamaan perjalanan', tr: 'Seyahat tercihleri',
    nl: 'Reisvoorkeuren'
  },
  filter_geo_title: {
    en: 'Explore regions', zh: '探索地域', ja: '地域を探す', ko: '지역 탐색',
    fr: 'Explorer par région', de: 'Regionen entdecken', es: 'Explorar regiones',
    ru: 'Регионы', ar: 'استكشف المناطق', pt: 'Explorar regiões',
    it: 'Esplora regioni', th: 'สำรวจภูมิภาค', vi: 'Khám phá vùng',
    id: 'Jelajahi wilayah', ms: 'Terokai wilayah', tr: 'Bölgeleri keşfet',
    nl: "Regio's verkennen"
  }
};

const report = [];
for (const loc of LOCALES) {
  const file = path.join(ROOT, 'messages', `${loc}.json`);
  const obj = JSON.parse(fs.readFileSync(file, 'utf8'));
  let added = 0;
  for (const [key, map] of Object.entries(K)) {
    const val = map[loc];
    if (val === undefined) throw new Error(`缺少 ${key} 的 ${loc} 译文`);
    if (obj[key] === undefined) added++;
    obj[key] = val;
  }
  fs.writeFileSync(file, JSON.stringify(obj, null, 2) + '\n', 'utf8');
  report.push({ loc, added, total: Object.keys(obj).length });
}

console.log('语种  新增  总key数');
for (const r of report) console.log(r.loc.padEnd(5) + String(r.added).padStart(5) + String(r.total).padStart(9));
console.log('\n新增 key:', Object.keys(K).length, '× 17 语种');
