// scripts/add-nav-mytrip-keys.mjs
// 我的行程升级为一级导航：2 个 key × 17 语种。幂等。
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');

const T = {
  nav_my_trip: {
    zh: '我的行程', en: 'My Trip', ja: 'マイトリップ', ko: '내 여행',
    fr: 'Mon voyage', de: 'Meine Reise', es: 'Mi viaje', ru: 'Моя поездка',
    ar: 'رحلتي', pt: 'Minha viagem', it: 'Il mio viaggio', th: 'ทริปของฉัน',
    vi: 'Chuyến đi của tôi', id: 'Perjalanan saya', ms: 'Perjalanan saya',
    tr: 'Gezim', nl: 'Mijn reis'
  },
  shortcut_view_trip: {
    zh: '查看我的行程', en: 'View my trip', ja: 'マイトリップを見る', ko: '내 여행 보기',
    fr: 'Voir mon voyage', de: 'Meine Reise ansehen', es: 'Ver mi viaje',
    ru: 'Открыть мою поездку', ar: 'عرض رحلتي', pt: 'Ver minha viagem',
    it: 'Vedi il mio viaggio', th: 'ดูทริปของฉัน', vi: 'Xem chuyến đi của tôi',
    id: 'Lihat perjalanan saya', ms: 'Lihat perjalanan saya',
    tr: 'Gezimi gör', nl: 'Mijn reis bekijken'
  }
};

const LOCALES = ['en', 'zh', 'ja', 'ko', 'fr', 'de', 'es', 'ru', 'ar', 'pt', 'it', 'th', 'vi', 'id', 'ms', 'tr', 'nl'];
const KEYS = Object.keys(T);

for (const loc of LOCALES) {
  const file = path.join(ROOT, 'messages', `${loc}.json`);
  const json = JSON.parse(fs.readFileSync(file, 'utf8'));
  for (const k of KEYS) json[k] = T[k][loc] ?? T[k].en;
  fs.writeFileSync(file, JSON.stringify(json, null, 2) + '\n');
}
console.log(`[nav-mytrip] ${KEYS.length} 个 key × ${LOCALES.length} 语种完成`);
