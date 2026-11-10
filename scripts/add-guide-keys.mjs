// scripts/add-guide-keys.mjs
// 新手引导弹窗：9 个 key × 17 语种。幂等。
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');

const T = {
  guide_title: {
    zh: '三步开启你的中国之旅',
    en: 'Start your China trip in 3 steps',
    ja: '3ステップで中国旅行を始めよう',
    ko: '3단계로 중국 여행 시작하기',
    fr: 'Votre voyage en Chine en 3 étapes',
    de: 'In 3 Schritten durch China',
    es: 'Tu viaje por China en 3 pasos',
    ru: 'Ваше путешествие по Китаю в 3 шага',
    ar: 'رحلتك إلى الصين في ثلاث خطوات',
    pt: 'Sua viagem pela China em 3 passos',
    it: 'Il tuo viaggio in Cina in 3 passi',
    th: 'เริ่มทริปจีนใน 3 ขั้นตอน',
    vi: 'Bắt đầu chuyến đi Trung Quốc trong 3 bước',
    id: 'Mulai perjalanan China dalam 3 langkah',
    ms: 'Mulakan perjalanan China dalam 3 langkah',
    tr: 'Çin gezine 3 adımda başla',
    nl: 'Start je China-reis in 3 stappen'
  },
  guide_step1_title: {
    zh: '挑选目的地与偏好',
    en: 'Pick destinations & tastes',
    ja: '行き先と好みを選ぶ',
    ko: '목적지와 취향 고르기',
    fr: 'Choisissez destinations et envies',
    de: 'Ziele und Vorlieben wählen',
    es: 'Elige destinos y gustos',
    ru: 'Выберите города и интересы',
    ar: 'اختر المدن والأذواق',
    pt: 'Escolha destinos e gostos',
    it: 'Scegli destinazioni e gusti',
    th: 'เลือกเมืองและความสนใจ',
    vi: 'Chọn điểm đến và sở thích',
    id: 'Pilih destinasi & minat',
    ms: 'Pilih destinasi & minat',
    tr: 'Şehirleri ve ilgi alanlarını seç',
    nl: 'Kies bestemmingen en smaak'
  },
  guide_step1_desc: {
    zh: '按城市与兴趣筛选，找到真正想去的地方。',
    en: 'Filter by city and interest to find the places worth the trip.',
    ja: '都市と興味で絞り込み、本当に行きたい場所を見つけましょう。',
    ko: '도시와 관심사로 걸러 진짜 가고 싶은 곳을 찾으세요.',
    fr: 'Filtrez par ville et envie pour trouver les lieux qui valent le détour.',
    de: 'Nach Stadt und Interesse filtern und lohnende Orte finden.',
    es: 'Filtra por ciudad e interés y encuentra lugares que valen la pena.',
    ru: 'Фильтруйте по городам и интересам, чтобы найти стоящие места.',
    ar: 'رشّح حسب المدينة والاهتمام لتجد الأماكن التي تستحق الزيارة.',
    pt: 'Filtre por cidade e interesse e encontre lugares que valem a pena.',
    it: 'Filtra per città e interesse e trova i luoghi che meritano.',
    th: 'กรองตามเมืองและความสนใจ เพื่อเจอที่ที่ควรไปจริง ๆ',
    vi: 'Lọc theo thành phố và sở thích để tìm nơi thật sự đáng đi.',
    id: 'Saring menurut kota dan minat untuk menemukan tempat yang layak.',
    ms: 'Tapis mengikut bandar dan minat untuk tempat yang berbaloi.',
    tr: 'Şehir ve ilgi alanına göre filtrele, görülmeye değer yerleri bul.',
    nl: 'Filter op stad en interesse en vind de plekken die de reis waard zijn.'
  },
  guide_step2_title: {
    zh: '让 AI 帮你排行程',
    en: 'Let AI plan it',
    ja: 'AI に旅程を組んでもらう',
    ko: 'AI에게 일정 맡기기',
    fr: 'Laissez l’IA planifier',
    de: 'Die KI planen lassen',
    es: 'Deja que la IA lo planifique',
    ru: 'Пусть ИИ составит маршрут',
    ar: 'دع الذكاء الاصطناعي يخطط',
    pt: 'Deixe a IA planejar',
    it: 'Lascia pianificare all’IA',
    th: 'ให้ AI วางแผนให้',
    vi: 'Để AI lên lịch',
    id: 'Biarkan AI menyusun',
    ms: 'Biar AI merancang',
    tr: 'Planı AI’ya bırak',
    nl: 'Laat AI het plannen'
  },
  guide_step2_desc: {
    zh: '说一句「想去几天」，生成跨城行程，交通与时序自动排好。',
    en: 'Say how many days you have and get a multi-city plan with transport and timing sorted.',
    ja: '日数を伝えるだけで、都市をまたぐ旅程と交通・時間割を自動で作成。',
    ko: '며칠인지 말하면 도시 간 일정과 교통·시간까지 자동으로 짜줘요.',
    fr: 'Dites combien de jours : itinéraire multi-villes, transports et horaires organisés.',
    de: 'Sag, wie viele Tage – Route über mehrere Städte inkl. Transport und Zeiten.',
    es: 'Di cuántos días tienes y obtén un plan por varias ciudades con transporte y horarios.',
    ru: 'Скажите, сколько дней — получите маршрут по городам с транспортом и таймингом.',
    ar: 'أخبره بعدد الأيام لتحصل على برنامج بين المدن مع التنقل والتوقيت.',
    pt: 'Diga quantos dias e receba um roteiro entre cidades com transporte e horários.',
    it: 'Di’ quanti giorni e ottieni un itinerario multi-città con trasporti e orari.',
    th: 'บอกจำนวนวัน รับแผนข้ามเมืองพร้อมการเดินทางและเวลา',
    vi: 'Cho biết số ngày, nhận lịch trình nhiều thành phố kèm di chuyển và thời gian.',
    id: 'Sebutkan berapa hari, dapatkan itinerary lintas kota plus transportasi dan waktu.',
    ms: 'Beritahu berapa hari, dapatkan itinerari merentas bandar dengan pengangkutan dan masa.',
    tr: 'Kaç gün olduğunu söyle; şehirler arası rota, ulaşım ve saatler hazır.',
    nl: 'Zeg hoeveel dagen je hebt en krijg een route langs meerdere steden met vervoer en tijden.'
  },
  guide_step3_title: {
    zh: '打卡点亮地图',
    en: 'Check in and light the map',
    ja: 'チェックインで地図を点灯',
    ko: '체크인으로 지도 밝히기',
    fr: 'Pointez et illuminez la carte',
    de: 'Einchecken und Karte erleuchten',
    es: 'Haz check-in e ilumina el mapa',
    ru: 'Отмечайтесь и зажигайте карту',
    ar: 'سجّل حضورك وأضئ الخريطة',
    pt: 'Faça check-in e ilumine o mapa',
    it: 'Fai check-in e illumina la mappa',
    th: 'เช็คอินแล้วเปิดแผนที่',
    vi: 'Check-in và thắp sáng bản đồ',
    id: 'Check-in dan terangi peta',
    ms: 'Daftar masuk dan terangi peta',
    tr: 'Check-in yap ve haritayı yak',
    nl: 'Check in en verlicht de kaart'
  },
  guide_step3_desc: {
    zh: '记录每一处足迹，点亮省份地图，和旅行者一起上排行榜。',
    en: 'Log every stop, light up provinces, and climb the traveller leaderboard.',
    ja: '足あとを記録して省を点灯し、旅行者ランキングに参加しましょう。',
    ko: '발자취를 기록해 성(省)을 밝히고 여행자 랭킹에 올라가세요.',
    fr: 'Enregistrez chaque étape, illuminez les provinces et grimpez au classement.',
    de: 'Jeden Stopp festhalten, Provinzen erleuchten und im Ranking aufsteigen.',
    es: 'Registra cada parada, ilumina provincias y sube en la clasificación.',
    ru: 'Записывайте остановки, зажигайте провинции и поднимайтесь в рейтинге.',
    ar: 'وثّق كل محطة، وأضئ المقاطعات، وتقدّم في ترتيب المسافرين.',
    pt: 'Registre cada parada, ilumine províncias e suba no ranking.',
    it: 'Registra ogni tappa, illumina le province e scala la classifica.',
    th: 'บันทึกทุกจุดแวะ เปิดแผนที่จังหวัด และไต่อันดับนักเดินทาง',
    vi: 'Ghi lại từng điểm dừng, thắp sáng các tỉnh và leo bảng xếp hạng.',
    id: 'Catat setiap perhentian, terangi provinsi, dan naik papan peringkat.',
    ms: 'Rekod setiap perhentian, terangi wilayah dan naik carta pendahulu.',
    tr: 'Her durağı kaydet, illeri aydınlat ve gezgin sıralamasına yüksel.',
    nl: 'Leg elke stop vast, verlicht provincies en klim op de ranglijst.'
  },
  guide_start: {
    zh: '开始探索', en: 'Start Exploring', ja: '探索を始める', ko: '탐험 시작',
    fr: 'Commencer l’exploration', de: 'Loslegen', es: 'Empezar a explorar',
    ru: 'Начать путешествие', ar: 'ابدأ الاستكشاف', pt: 'Começar a explorar',
    it: 'Inizia a esplorare', th: 'เริ่มสำรวจ', vi: 'Bắt đầu khám phá',
    id: 'Mulai jelajah', ms: 'Mula teroka', tr: 'Keşfetmeye başla',
    nl: 'Begin met ontdekken'
  },
  guide_close: {
    zh: '关闭', en: 'Close', ja: '閉じる', ko: '닫기', fr: 'Fermer', de: 'Schließen',
    es: 'Cerrar', ru: 'Закрыть', ar: 'إغلاق', pt: 'Fechar', it: 'Chiudi', th: 'ปิด',
    vi: 'Đóng', id: 'Tutup', ms: 'Tutup', tr: 'Kapat', nl: 'Sluiten'
  },
  guide_help: {
    zh: '使用说明', en: 'How it works', ja: '使い方', ko: '사용 안내',
    fr: 'Mode d’emploi', de: 'Anleitung', es: 'Cómo funciona',
    ru: 'Как это работает', ar: 'طريقة الاستخدام', pt: 'Como funciona',
    it: 'Come funziona', th: 'วิธีใช้งาน', vi: 'Cách dùng',
    id: 'Cara pakai', ms: 'Cara guna', tr: 'Nasıl çalışır', nl: 'Uitleg'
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
console.log(`[guide] ${KEYS.length} 个 key × ${LOCALES.length} 语种完成`);
