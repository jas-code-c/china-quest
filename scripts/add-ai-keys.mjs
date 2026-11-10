// scripts/add-ai-keys.mjs
// 为 AI 行程规划助手注入 19 个文案 key × 17 语种。幂等：已存在则覆盖为最新值。
// 用法：node scripts/add-ai-keys.mjs

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');

const T = {
  ai_title: {
    zh: '智能行程规划', en: 'AI Trip Planner', ja: 'AI旅程プランナー', ko: 'AI 여행 플래너',
    fr: 'Planificateur de voyage IA', de: 'KI-Reiseplaner', es: 'Planificador de viaje con IA',
    ru: 'ИИ-планировщик поездок', ar: 'مخطط الرحلات بالذكاء الاصطناعي', pt: 'Planejador de viagem com IA',
    it: 'Pianificatore di viaggio IA', th: 'ตัววางแผนทริป AI', vi: 'Trợ lý lập kế hoạch AI',
    id: 'Perencana Perjalanan AI', ms: 'Perancang Perjalanan AI', tr: 'AI Seyahat Planlayıcısı', nl: 'AI-reisplanner'
  },
  ai_subtitle: {
    zh: '基于 100 条策展路线', en: 'Grounded in 100 curated routes', ja: '100 の厳選ルートに基づく',
    ko: '100개의 엄선된 루트 기반', fr: 'Basé sur 100 itinéraires sélectionnés', de: 'Basiert auf 100 kuratierten Routen',
    es: 'Basado en 100 rutas seleccionadas', ru: 'На основе 100 отобранных маршрутов',
    ar: 'مبني على 100 مسار مختار', pt: 'Baseado em 100 rotas selecionadas', it: 'Basato su 100 itinerari selezionati',
    th: 'อ้างอิงจาก 100 เส้นทางคัดสรร', vi: 'Dựa trên 100 lộ trình tuyển chọn', id: 'Berdasarkan 100 rute pilihan',
    ms: 'Berdasarkan 100 laluan pilihan', tr: '100 seçkin rotaya dayanır', nl: 'Gebaseerd op 100 geselecteerde routes'
  },
  ai_fab: {
    zh: '问 AI', en: 'Ask AI', ja: 'AIに聞く', ko: 'AI에게 묻기', fr: "Demander à l'IA", de: 'KI fragen',
    es: 'Preguntar a la IA', ru: 'Спросить ИИ', ar: 'اسأل الذكاء الاصطناعي', pt: 'Perguntar à IA',
    it: "Chiedi all'IA", th: 'ถาม AI', vi: 'Hỏi AI', id: 'Tanya AI', ms: 'Tanya AI', tr: "AI'a Sor", nl: 'Vraag de AI'
  },
  ai_placeholder: {
    zh: '说说你想怎么玩…', en: 'Ask anything about your trip…', ja: '旅の希望を教えてください…',
    ko: '여행 계획을 알려주세요…', fr: 'Dites-moi ce que vous voulez faire…', de: 'Sag mir, was du vorhast…',
    es: 'Cuéntame qué quieres hacer…', ru: 'Расскажите, что хотите увидеть…', ar: 'أخبرني بما تريد فعله…',
    pt: 'Diga o que você quer fazer…', it: 'Dimmi cosa vuoi fare…', th: 'บอกฉันว่าคุณอยากไปไหน…',
    vi: 'Cho tôi biết bạn muốn gì…', id: 'Ceritakan rencanamu…', ms: 'Beritahu saya apa yang anda mahu…',
    tr: 'Ne yapmak istediğini anlat…', nl: 'Vertel wat je wilt doen…'
  },
  ai_send: {
    zh: '发送', en: 'Send', ja: '送信', ko: '보내기', fr: 'Envoyer', de: 'Senden', es: 'Enviar', ru: 'Отправить',
    ar: 'إرسال', pt: 'Enviar', it: 'Invia', th: 'ส่ง', vi: 'Gửi', id: 'Kirim', ms: 'Hantar', tr: 'Gönder', nl: 'Versturen'
  },
  ai_stop: {
    zh: '停止', en: 'Stop', ja: '停止', ko: '중지', fr: 'Arrêter', de: 'Stopp', es: 'Detener', ru: 'Стоп',
    ar: 'إيقاف', pt: 'Parar', it: 'Interrompi', th: 'หยุด', vi: 'Dừng', id: 'Hentikan', ms: 'Henti', tr: 'Durdur', nl: 'Stoppen'
  },
  ai_clear: {
    zh: '清空', en: 'Clear', ja: 'クリア', ko: '지우기', fr: 'Effacer', de: 'Leeren', es: 'Borrar', ru: 'Очистить',
    ar: 'مسح', pt: 'Limpar', it: 'Cancella', th: 'ล้าง', vi: 'Xoá', id: 'Hapus', ms: 'Kosongkan', tr: 'Temizle', nl: 'Wissen'
  },
  ai_thinking: {
    zh: '正在规划…', en: 'Planning…', ja: 'プランを考えています…', ko: '일정을 짜는 중…', fr: 'Planification…',
    de: 'Plane…', es: 'Planificando…', ru: 'Составляю план…', ar: 'جارٍ التخطيط…', pt: 'Planejando…',
    it: 'Sto pianificando…', th: 'กำลังวางแผน…', vi: 'Đang lên kế hoạch…', id: 'Sedang menyusun…',
    ms: 'Sedang merancang…', tr: 'Planlanıyor…', nl: 'Bezig met plannen…'
  },
  ai_error_title: {
    zh: '出错了', en: 'Something went wrong', ja: 'エラーが発生しました', ko: '오류가 발생했습니다',
    fr: 'Une erreur est survenue', de: 'Etwas ist schiefgelaufen', es: 'Algo salió mal',
    ru: 'Что-то пошло не так', ar: 'حدث خطأ ما', pt: 'Algo deu errado', it: 'Si è verificato un errore',
    th: 'เกิดข้อผิดพลาด', vi: 'Đã xảy ra lỗi', id: 'Terjadi kesalahan', ms: 'Ralat berlaku',
    tr: 'Bir hata oluştu', nl: 'Er ging iets mis'
  },
  ai_error_retry: {
    zh: '重试', en: 'Retry', ja: '再試行', ko: '다시 시도', fr: 'Réessayer', de: 'Erneut versuchen',
    es: 'Reintentar', ru: 'Повторить', ar: 'إعادة المحاولة', pt: 'Tentar novamente', it: 'Riprova',
    th: 'ลองอีกครั้ง', vi: 'Thử lại', id: 'Coba lagi', ms: 'Cuba lagi', tr: 'Tekrar dene', nl: 'Opnieuw proberen'
  },
  ai_empty: {
    zh: '问我任何关于中国旅行的问题', en: 'Ask me anything about travelling in China',
    ja: '中国旅行について何でも聞いてください', ko: '중국 여행에 대해 무엇이든 물어보세요',
    fr: 'Posez-moi vos questions sur la Chine', de: 'Frag mich alles über China-Reisen',
    es: 'Pregúntame lo que quieras sobre China', ru: 'Спросите меня о путешествии по Китаю',
    ar: 'اسألني أي شيء عن السفر في الصين', pt: 'Pergunte-me qualquer coisa sobre a China',
    it: 'Chiedimi qualsiasi cosa sulla Cina', th: 'ถามได้ทุกเรื่องเกี่ยวกับเที่ยวจีน',
    vi: 'Hỏi tôi bất cứ điều gì về du lịch Trung Quốc', id: 'Tanyakan apa saja tentang bepergian ke Tiongkok',
    ms: 'Tanya apa sahaja tentang melancong ke China', tr: 'Çin seyahati hakkında her şeyi sor',
    nl: 'Vraag me alles over reizen in China'
  },
  ai_sug_1: {
    zh: '给我一条 3 天的北京行程', en: 'Plan 3 days in Beijing', ja: '北京3日間のモデルコースを',
    ko: '베이징 3일 일정 짜줘', fr: 'Programme de 3 jours à Pékin', de: '3 Tage Peking planen',
    es: 'Plan de 3 días en Pekín', ru: 'Маршрут на 3 дня по Пекину', ar: 'خطة 3 أيام في بكين',
    pt: 'Roteiro de 3 dias em Pequim', it: 'Itinerario di 3 giorni a Pechino', th: 'ขอแผนเที่ยวปักกิ่ง 3 วัน',
    vi: 'Lên lịch 3 ngày ở Bắc Kinh', id: 'Rencana 3 hari di Beijing', ms: 'Rancang 3 hari di Beijing',
    tr: "Pekin'de 3 günlük plan", nl: 'Plan 3 dagen Peking'
  },
  ai_sug_2: {
    zh: '第一次来中国，该去哪座城市？', en: 'First time in China — which city?',
    ja: '初めての中国、どの都市へ？', ko: '중국 첫 여행, 어느 도시?', fr: 'Première fois en Chine : quelle ville ?',
    de: 'Erstes Mal China – welche Stadt?', es: 'Primera vez en China, ¿qué ciudad?',
    ru: 'Впервые в Китае — какой город?', ar: 'أول مرة في الصين، أي مدينة؟', pt: 'Primeira vez na China: qual cidade?',
    it: 'Prima volta in Cina: quale città?', th: 'มาประเทศจีนครั้งแรก ไปเมืองไหนดี',
    vi: 'Lần đầu đến Trung Quốc, đi thành phố nào?', id: 'Pertama kali ke Tiongkok, kota mana?',
    ms: 'Kali pertama ke China, bandar mana?', tr: "Çin'e ilk kez: hangi şehir?", nl: 'Voor het eerst in China: welke stad?'
  },
  ai_sug_3: {
    zh: '推荐适合 11 月的目的地', en: 'Where to go in November?', ja: '11月におすすめの目的地は？',
    ko: '11월에 갈 만한 곳은?', fr: 'Où partir en novembre ?', de: 'Wohin im November?',
    es: '¿Adónde ir en noviembre?', ru: 'Куда поехать в ноябре?', ar: 'أين أذهب في نوفمبر؟',
    pt: 'Para onde ir em novembro?', it: 'Dove andare a novembre?', th: 'พฤศจิกายนไปไหนดี',
    vi: 'Tháng 11 nên đi đâu?', id: 'Ke mana sebaiknya bulan November?', ms: 'Ke mana pada November?',
    tr: 'Kasımda nereye gidilir?', nl: 'Waar naartoe in november?'
  },
  ai_demo: {
    zh: '演示模式', en: 'Demo mode', ja: 'デモモード', ko: '데모 모드', fr: 'Mode démo', de: 'Demo-Modus',
    es: 'Modo demo', ru: 'Демо-режим', ar: 'الوضع التجريبي', pt: 'Modo demo', it: 'Modalità demo',
    th: 'โหมดตัวอย่าง', vi: 'Chế độ demo', id: 'Mode demo', ms: 'Mod demo', tr: 'Demo modu', nl: 'Demomodus'
  },
  ai_interrupted: {
    zh: '生成已中断', en: 'Generation interrupted', ja: '生成が中断されました', ko: '생성이 중단되었습니다',
    fr: 'Génération interrompue', de: 'Generierung unterbrochen', es: 'Generación interrumpida',
    ru: 'Генерация прервана', ar: 'تم مقاطعة التوليد', pt: 'Geração interrompida', it: 'Generazione interrotta',
    th: 'การสร้างถูกขัดจังหวะ', vi: 'Quá trình tạo bị gián đoạn', id: 'Pembuatan terhenti',
    ms: 'Penjanaan terganggu', tr: 'Üretim kesildi', nl: 'Generatie onderbroken'
  },
  ai_aborted: {
    zh: '已停止生成', en: 'Stopped', ja: '生成を停止しました', ko: '생성을 중지했습니다', fr: 'Génération arrêtée',
    de: 'Generierung gestoppt', es: 'Generación detenida', ru: 'Генерация остановлена', ar: 'تم إيقاف التوليد',
    pt: 'Geração parada', it: 'Generazione fermata', th: 'หยุดสร้างแล้ว', vi: 'Đã dừng tạo',
    id: 'Pembuatan dihentikan', ms: 'Penjanaan dihentikan', tr: 'Üretim durduruldu', nl: 'Generatie gestopt'
  },
  ai_context: {
    zh: '已载入当前路线', en: 'Current route loaded', ja: '現在のルートを読み込み済み', ko: '현재 루트를 불러옴',
    fr: 'Itinéraire actuel chargé', de: 'Aktuelle Route geladen', es: 'Ruta actual cargada',
    ru: 'Текущий маршрут загружен', ar: 'تم تحميل المسار الحالي', pt: 'Rota atual carregada',
    it: 'Itinerario attuale caricato', th: 'โหลดเส้นทางปัจจุบันแล้ว', vi: 'Đã tải lộ trình hiện tại',
    id: 'Rute saat ini dimuat', ms: 'Laluan semasa dimuatkan', tr: 'Mevcut rota yüklendi', nl: 'Huidige route geladen'
  },
  ai_disclaimer: {
    zh: 'AI 可能出错，请以实际信息为准', en: 'AI can be wrong — verify important details',
    ja: 'AIは誤ることがあります。重要事項は確認を。', ko: 'AI는 틀릴 수 있습니다. 중요한 정보는 확인하세요.',
    fr: "L'IA peut se tromper — vérifiez les infos importantes.", de: 'KI kann irren – wichtige Angaben prüfen.',
    es: 'La IA puede equivocarse: verifica lo importante.', ru: 'ИИ может ошибаться — проверяйте важное.',
    ar: 'قد يخطئ الذكاء الاصطناعي — تحقق من المعلومات المهمة.', pt: 'A IA pode errar — confirme o que é importante.',
    it: "L'IA può sbagliare: verifica le info importanti.", th: 'AI อาจผิดพลาด โปรดตรวจสอบข้อมูลสำคัญ',
    vi: 'AI có thể sai — hãy kiểm chứng thông tin quan trọng.', id: 'AI bisa salah — verifikasi info penting.',
    ms: 'AI boleh tersilap — sahkan maklumat penting.', tr: 'AI hata yapabilir — önemli bilgileri doğrula.',
    nl: 'AI kan fouten maken — controleer belangrijke info.'
  }
};

const LOCALES = ['en', 'zh', 'ja', 'ko', 'fr', 'de', 'es', 'ru', 'ar', 'pt', 'it', 'th', 'vi', 'id', 'ms', 'tr', 'nl'];

let report = [];
for (const loc of LOCALES) {
  const file = path.join(ROOT, 'messages', `${loc}.json`);
  const json = JSON.parse(fs.readFileSync(file, 'utf8'));
  let added = 0;
  for (const [key, dict] of Object.entries(T)) {
    const val = dict[loc] ?? dict.en;
    if (json[key] !== val) {
      json[key] = val;
      added++;
    }
  }
  fs.writeFileSync(file, JSON.stringify(json, null, 2) + '\n');
  report.push(`${loc}: +${added} (total ${Object.keys(json).length})`);
}

console.log('[ai-keys] 完成');
report.forEach((r) => console.log('  ' + r));
