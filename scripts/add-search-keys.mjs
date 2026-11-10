// scripts/add-search-keys.mjs —— 为 9 个语种补充首页搜索框占位文案（幂等）
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');

const T = {
  zh: '搜索城市（中文 / 拼音 / 英文）',
  en: 'Search cities (Chinese / pinyin / English)',
  ja: '都市を検索（中国語・ピンイン・英語）',
  ko: '도시 검색 (중국어 / 병음 / 영어)',
  fr: 'Rechercher une ville (chinois / pinyin / anglais)',
  de: 'Städte suchen (Chinesisch / Pinyin / Englisch)',
  es: 'Buscar ciudades (chino / pinyin / inglés)',
  ru: 'Поиск городов (китайский / пиньинь / английский)',
  ar: 'ابحث عن مدينة (الصينية / بينيين / الإنجليزية)'
};

for (const [loc, val] of Object.entries(T)) {
  const file = path.join(ROOT, 'messages', `${loc}.json`);
  const obj = JSON.parse(fs.readFileSync(file, 'utf8'));
  obj.web_search_placeholder = val;
  fs.writeFileSync(file, JSON.stringify(obj, null, 2) + '\n', 'utf8');
  console.log(`[search-key] ${loc}: ${val}`);
}
