// scripts/add-faq-cta-keys.mjs
// FAQ 底部 CTA 文案：3 个 key × 17 语种。幂等。
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');

const T = {
  faq_cta_title: {
    zh: '准备好探索中国了吗？',
    en: 'Ready to explore China?',
    ja: '中国を旅する準備はできましたか？',
    ko: '중국 여행을 떠날 준비가 되셨나요?',
    fr: 'Prêt à explorer la Chine ?',
    de: 'Bereit, China zu entdecken?',
    es: '¿Listo para explorar China?',
    ru: 'Готовы открыть Китай?',
    ar: 'هل أنت مستعد لاستكشاف الصين؟',
    pt: 'Pronto para explorar a China?',
    it: 'Pronto a esplorare la Cina?',
    th: 'พร้อมออกไปสำรวจจีนหรือยัง?',
    vi: 'Sẵn sàng khám phá Trung Quốc?',
    id: 'Siap menjelajahi Tiongkok?',
    ms: 'Sedia meneroka China?',
    tr: "Çin'i keşfetmeye hazır mısınız?",
    nl: 'Klaar om China te ontdekken?'
  },
  faq_cta_desc: {
    zh: '让 AI 助手结合 100 条策展路线，帮你排出一趟合适的行程。',
    en: 'Plan your perfect trip with our AI assistant and 100 curated routes.',
    ja: 'AIアシスタントと100の厳選ルートで、ぴったりの旅程を計画しましょう。',
    ko: 'AI 도우미와 100개의 엄선된 루트로 완벽한 일정을 계획하세요.',
    fr: 'Planifiez votre voyage idéal avec notre assistant IA et 100 itinéraires sélectionnés.',
    de: 'Planen Sie Ihre perfekte Reise mit unserem KI-Assistenten und 100 kuratierten Routen.',
    es: 'Planifica tu viaje perfecto con nuestro asistente de IA y 100 rutas seleccionadas.',
    ru: 'Спланируйте идеальную поездку с нашим ИИ-помощником и 100 отобранными маршрутами.',
    ar: 'خطط لرحلتك المثالية مع مساعد الذكاء الاصطناعي و100 مسار مختار.',
    pt: 'Planeje a viagem perfeita com nosso assistente de IA e 100 rotas selecionadas.',
    it: 'Pianifica il viaggio perfetto con il nostro assistente IA e 100 itinerari selezionati.',
    th: 'วางแผนทริปที่ใช่ด้วยผู้ช่วย AI และ 100 เส้นทางคัดสรร',
    vi: 'Lên kế hoạch hoàn hảo với trợ lý AI và 100 lộ trình tuyển chọn.',
    id: 'Rencanakan perjalanan sempurna dengan asisten AI dan 100 rute pilihan.',
    ms: 'Rancang perjalanan sempurna dengan pembantu AI dan 100 laluan pilihan.',
    tr: 'Yapay zekâ asistanımız ve 100 seçkin rota ile kusursuz seyahatinizi planlayın.',
    nl: 'Plan je perfecte reis met onze AI-assistent en 100 geselecteerde routes.'
  },
  faq_cta_btn: {
    zh: '让 AI 帮我规划',
    en: 'Ask AI for a plan',
    ja: 'AIに相談する',
    ko: 'AI에게 일정 짜기',
    fr: "Demander à l'IA",
    de: 'KI fragen',
    es: 'Pedir un plan a la IA',
    ru: 'Спросить ИИ',
    ar: 'اطلب خطة من الذكاء الاصطناعي',
    pt: 'Pedir um plano à IA',
    it: "Chiedi un piano all'IA",
    th: 'ให้ AI ช่วยวางแผน',
    vi: 'Nhờ AI lên kế hoạch',
    id: 'Minta rencana ke AI',
    ms: 'Minta AI rancang',
    tr: "AI'dan plan iste",
    nl: 'Vraag de AI om een plan'
  }
};

const LOCALES = ['en', 'zh', 'ja', 'ko', 'fr', 'de', 'es', 'ru', 'ar', 'pt', 'it', 'th', 'vi', 'id', 'ms', 'tr', 'nl'];
const KEYS = Object.keys(T);

for (const loc of LOCALES) {
  const file = path.join(ROOT, 'messages', `${loc}.json`);
  const json = JSON.parse(fs.readFileSync(file, 'utf8'));
  let n = 0;
  for (const k of KEYS) {
    const v = T[k][loc] ?? T[k].en;
    if (json[k] !== v) {
      json[k] = v;
      n++;
    }
  }
  fs.writeFileSync(file, JSON.stringify(json, null, 2) + '\n');
  console.log(`  ${loc}: +${n}`);
}
console.log(`[faq-cta] ${KEYS.length} 个 key × ${LOCALES.length} 语种完成`);
