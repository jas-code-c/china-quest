// scripts/update-faq-cta.mjs
// AI 已不再限于 100 城，清掉最后残留的「100 curated routes」表述（17 语种）
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');

const V = {
  zh: '让全能中国旅行规划师，帮你排出一趟合适的行程。',
  en: 'Let our Expert China Travel Planner put together the right itinerary for you.',
  ja: '中国旅行のエキスパートが、ぴったりの旅程を組み立てます。',
  ko: '중국 여행 전문 플래너가 딱 맞는 일정을 만들어 드립니다.',
  fr: 'Notre expert en voyages en Chine compose l’itinéraire qu’il vous faut.',
  de: 'Unser China-Reiseexperte stellt die passende Route für Sie zusammen.',
  es: 'Nuestro experto en viajes por China prepara el itinerario ideal para ti.',
  ru: 'Эксперт по путешествиям в Китай составит подходящий маршрут для вас.',
  ar: 'سيضع خبير تخطيط السفر في الصين مسارًا مناسبًا لك.',
  pt: 'Nosso especialista em viagens pela China monta o roteiro ideal para você.',
  it: 'Il nostro esperto di viaggi in Cina prepara l’itinerario giusto per te.',
  th: 'ให้ผู้เชี่ยวชาญการเดินทางในจีนจัด itinerary ที่เหมาะกับคุณ',
  vi: 'Chuyên gia du lịch Trung Quốc sẽ giúp bạn sắp xếp hành trình phù hợp.',
  id: 'Perencana Perjalanan Tiongkok kami menyusun itinerary yang tepat untuk Anda.',
  ms: 'Perancang Perjalanan China kami menyusun itinerari yang sesuai untuk anda.',
  tr: 'Çin Seyahat Uzmanımız size uygun rotayı hazırlar.',
  nl: 'Onze China-reisplanner stelt de juiste route voor je samen.'
};

const LOCALES = Object.keys(V);
for (const loc of LOCALES) {
  const file = path.join(ROOT, 'messages', `${loc}.json`);
  const json = JSON.parse(fs.readFileSync(file, 'utf8'));
  json.faq_cta_desc = V[loc];
  fs.writeFileSync(file, JSON.stringify(json, null, 2) + '\n');
}
console.log(`[faq-cta] faq_cta_desc × ${LOCALES.length} 语种已更新`);
