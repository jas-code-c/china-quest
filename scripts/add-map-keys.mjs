// scripts/add-map-keys.mjs
// 地图缩放提示文案：1 个 key × 17 语种。幂等。
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');

const V = {
  zh: '点击地图可缩放',
  en: 'Click map to zoom',
  ja: 'クリックで拡大・縮小',
  ko: '클릭하면 확대/축소',
  fr: 'Cliquez pour zoomer',
  de: 'Klicken zum Zoomen',
  es: 'Clic para hacer zoom',
  ru: 'Нажмите для масштаба',
  ar: 'انقر للتكبير',
  pt: 'Clique para ampliar',
  it: 'Clicca per lo zoom',
  th: 'คลิกเพื่อซูม',
  vi: 'Nhấp để thu phóng',
  id: 'Klik untuk zoom',
  ms: 'Klik untuk zum',
  tr: 'Yakınlaştırmak için tıkla',
  nl: 'Klik om te zoomen'
};

const LOCALES = ['en', 'zh', 'ja', 'ko', 'fr', 'de', 'es', 'ru', 'ar', 'pt', 'it', 'th', 'vi', 'id', 'ms', 'tr', 'nl'];

for (const loc of LOCALES) {
  const file = path.join(ROOT, 'messages', `${loc}.json`);
  const json = JSON.parse(fs.readFileSync(file, 'utf8'));
  json.map_zoom_hint = V[loc] ?? V.en;
  fs.writeFileSync(file, JSON.stringify(json, null, 2) + '\n');
}
console.log(`[map] map_zoom_hint × ${LOCALES.length} 语种完成`);
