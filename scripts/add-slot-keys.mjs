// scripts/add-slot-keys.mjs
// 1) 废弃「基于 100 条策展路线」副标题，17 语种换成更宏大的定位文案
// 2) 新增 4 个时段标签 key × 17 语种
// 幂等：重复运行只覆盖值
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');

const SUBTITLE = {
  zh: '全能中国旅行规划师', en: 'Expert China Travel Planner', ja: '中国旅行のエキスパート',
  ko: '중국 여행 전문 플래너', fr: 'Expert en voyages en Chine', de: 'China-Reiseexperte',
  es: 'Experto en viajes por China', ru: 'Эксперт по путешествиям в Китай',
  ar: 'خبير تخطيط السفر في الصين', pt: 'Especialista em viagens pela China',
  it: 'Esperto di viaggi in Cina', th: 'ผู้เชี่ยวชาญการเดินทางในจีน',
  vi: 'Chuyên gia du lịch Trung Quốc', id: 'Perencana Perjalanan Tiongkok',
  ms: 'Perancang Perjalanan China', tr: 'Çin Seyahat Uzmanı', nl: 'China-reisplanner'
};

const SLOT = {
  mytrip_slot_morning: {
    zh: '上午', en: 'Morning', ja: '午前', ko: '오전', fr: 'Matin', de: 'Vormittag',
    es: 'Mañana', ru: 'Утро', ar: 'صباحًا', pt: 'Manhã', it: 'Mattina', th: 'เช้า',
    vi: 'Buổi sáng', id: 'Pagi', ms: 'Pagi', tr: 'Sabah', nl: 'Ochtend'
  },
  mytrip_slot_noon: {
    zh: '中午', en: 'Noon', ja: '昼', ko: '정오', fr: 'Midi', de: 'Mittag',
    es: 'Mediodía', ru: 'Полдень', ar: 'الظهر', pt: 'Meio-dia', it: 'Mezzogiorno',
    th: 'เที่ยง', vi: 'Buổi trưa', id: 'Siang', ms: 'Tengah hari', tr: 'Öğle', nl: 'Middag'
  },
  mytrip_slot_afternoon: {
    zh: '下午', en: 'Afternoon', ja: '午後', ko: '오후', fr: 'Après-midi', de: 'Nachmittag',
    es: 'Tarde', ru: 'День', ar: 'بعد الظهر', pt: 'Tarde', it: 'Pomeriggio', th: 'บ่าย',
    vi: 'Buổi chiều', id: 'Sore', ms: 'Petang', tr: 'Öğleden sonra', nl: 'Middag'
  },
  mytrip_slot_evening: {
    zh: '晚上', en: 'Evening', ja: '夜', ko: '저녁', fr: 'Soir', de: 'Abend',
    es: 'Noche', ru: 'Вечер', ar: 'مساءً', pt: 'Noite', it: 'Sera', th: 'เย็น',
    vi: 'Buổi tối', id: 'Malam', ms: 'Malam', tr: 'Akşam', nl: 'Avond'
  }
};

const LOCALES = ['en', 'zh', 'ja', 'ko', 'fr', 'de', 'es', 'ru', 'ar', 'pt', 'it', 'th', 'vi', 'id', 'ms', 'tr', 'nl'];

for (const loc of LOCALES) {
  const file = path.join(ROOT, 'messages', `${loc}.json`);
  const json = JSON.parse(fs.readFileSync(file, 'utf8'));

  // 两个 key 一起换，确保任何页面状态都不再出现旧文案
  json.ai_subtitle = SUBTITLE[loc] ?? SUBTITLE.en;
  json.ai_context = SUBTITLE[loc] ?? SUBTITLE.en;

  for (const [k, v] of Object.entries(SLOT)) json[k] = v[loc] ?? v.en;

  fs.writeFileSync(file, JSON.stringify(json, null, 2) + '\n');
}

console.log(`[slot] ai_subtitle/ai_context 已替换 × ${LOCALES.length} 语种`);
console.log(`[slot] 时段标签 ${Object.keys(SLOT).length} 个 key × ${LOCALES.length} 语种`);
