// scripts/upgrade-guide-content.mjs
// 引导弹窗内容升级：3 个描述改写 + 8 个卖点 Tag × 17 语种。幂等。
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');

const T = {
  guide_step1_desc: {
    zh: '按城市、地域和兴趣筛选，找到真正想去的地方。',
    en: 'Filter by city, region and interest to find the places worth the trip.',
    ja: '都市・地域・興味で絞り込み、本当に行きたい場所を見つけましょう。',
    ko: '도시·지역·관심사로 걸러 진짜 가고 싶은 곳을 찾으세요.',
    fr: 'Filtrez par ville, région et envie pour trouver les lieux qui valent le détour.',
    de: 'Nach Stadt, Region und Interesse filtern und lohnende Orte finden.',
    es: 'Filtra por ciudad, región e interés y encuentra los lugares que valen la pena.',
    ru: 'Фильтруйте по городу, региону и интересам, чтобы найти стоящие места.',
    ar: 'رشّح حسب المدينة والمنطقة والاهتمام لتجد الأماكن التي تستحق الزيارة.',
    pt: 'Filtre por cidade, região e interesse e encontre os lugares que valem a pena.',
    it: 'Filtra per città, regione e interesse e trova i luoghi che meritano.',
    th: 'กรองตามเมือง ภูมิภาค และความสนใจ เพื่อเจอที่ที่ควรไปจริง ๆ',
    vi: 'Lọc theo thành phố, vùng và sở thích để tìm nơi thật sự đáng đi.',
    id: 'Saring menurut kota, wilayah, dan minat untuk menemukan tempat yang layak.',
    ms: 'Tapis mengikut bandar, wilayah dan minat untuk tempat yang berbaloi.',
    tr: 'Şehir, bölge ve ilgiye göre filtrele, görmeye değer yerleri bul.',
    nl: 'Filter op stad, regio en interesse en vind de plekken die de reis waard zijn.'
  },
  guide_step2_desc: {
    zh: '告诉 AI 你想去几天，一键生成含交通和餐饮的跨城行程。',
    en: 'Tell AI how many days you have and get a multi-city plan with transport and meals.',
    ja: '日数を伝えるだけで、交通と食事込みの都市横断プランを一発作成。',
    ko: '며칠인지 알려주면 교통과 식사까지 포함한 도시 간 일정을 한 번에 만들어요.',
    fr: 'Dites à l’IA combien de jours vous avez : itinéraire multi-villes avec transports et repas.',
    de: 'Sag der KI, wie viele Tage du hast – Route über mehrere Städte inkl. Transport und Essen.',
    es: 'Dile a la IA cuántos días tienes y recibe un plan por varias ciudades con transporte y comidas.',
    ru: 'Скажите ИИ, сколько у вас дней — получите маршрут по городам с транспортом и едой.',
    ar: 'أخبر الذكاء الاصطناعي بعدد الأيام لتحصل على برنامج بين المدن يشمل التنقل والطعام.',
    pt: 'Diga à IA quantos dias você tem e receba um roteiro entre cidades com transporte e refeições.',
    it: 'Di’ all’IA quanti giorni hai e ottieni un itinerario multi-città con trasporti e pasti.',
    th: 'บอก AI ว่ามีกี่วัน รับแผนข้ามเมืองพร้อมการเดินทางและมื้ออาหาร',
    vi: 'Cho AI biết bạn có mấy ngày, nhận lịch trình nhiều thành phố kèm di chuyển và ăn uống.',
    id: 'Beri tahu AI berapa hari Anda punya, dapatkan rencana lintas kota dengan transportasi dan makan.',
    ms: 'Beritahu AI berapa hari anda ada, dapatkan rancangan merentas bandar dengan pengangkutan dan makanan.',
    tr: 'AI’ya kaç günün olduğunu söyle; ulaşım ve yemek dahil şehirler arası plan al.',
    nl: 'Vertel AI hoeveel dagen je hebt en krijg een route langs meerdere steden met vervoer en eten.'
  },
  guide_step3_desc: {
    zh: '打卡点亮中国地图，登上排行榜。还能把行程分享给朋友，留下你的旅行建议。',
    en: 'Check in to light up the China map and climb the leaderboard — then share the trip and leave tips for other travellers.',
    ja: 'チェックインで中国地図を点灯し、ランキングへ。旅程を友だちに共有して、旅のヒントも残せます。',
    ko: '체크인으로 중국 지도를 밝히고 랭킹에 오르세요. 여행을 친구와 공유하고 팁도 남길 수 있어요.',
    fr: 'Pointez vos étapes pour illuminer la carte de Chine et grimper au classement — puis partagez le voyage et laissez vos conseils.',
    de: 'Einchecken, die China-Karte erleuchten und im Ranking aufsteigen – Reise teilen und Tipps hinterlassen.',
    es: 'Haz check-in para iluminar el mapa de China y subir en la clasificación; comparte el viaje y deja consejos.',
    ru: 'Отмечайтесь, зажигайте карту Китая и поднимайтесь в рейтинге; делитесь маршрутом и оставляйте советы.',
    ar: 'سجّل حضورك لتضيء خريطة الصين وتتقدّم في الترتيب، وشارك الرحلة واترك نصائحك.',
    pt: 'Faça check-in para iluminar o mapa da China e subir no ranking; compartilhe o roteiro e deixe dicas.',
    it: 'Fai check-in per illuminare la mappa della Cina e salire in classifica; condividi il viaggio e lascia consigli.',
    th: 'เช็คอินเพื่อเปิดแผนที่จีนและไต่อันดับ แชร์ทริปให้เพื่อนและฝากคำแนะนำ',
    vi: 'Check-in để thắp sáng bản đồ Trung Quốc và leo bảng xếp hạng; chia sẻ chuyến đi và để lại gợi ý.',
    id: 'Check-in untuk menerangi peta Tiongkok dan naik peringkat; bagikan perjalanan dan tinggalkan tips.',
    ms: 'Daftar masuk untuk menerangi peta China dan naik carta; kongsi perjalanan dan tinggalkan tip.',
    tr: 'Check-in yaparak Çin haritasını yak ve sıralamada yüksel; geziyi paylaş, ipuçları bırak.',
    nl: 'Check in om de kaart van China te verlichten en te klimmen op de ranglijst; deel de reis en laat tips achter.'
  },

  guide_step1_tag1: {
    zh: '100+ 精选路线', en: '100+ curated routes', ja: '100+ 厳選ルート', ko: '100+ 큐레이션 루트',
    fr: '100+ itinéraires', de: '100+ Routen', es: '100+ rutas', ru: '100+ маршрутов',
    ar: '+100 مسار', pt: '100+ rotas', it: '100+ itinerari', th: '100+ เส้นทาง',
    vi: '100+ lộ trình', id: '100+ rute', ms: '100+ laluan',
    tr: '100+ rota', nl: '100+ routes'
  },
  guide_step1_tag2: {
    zh: '实时天气', en: 'Live weather', ja: 'リアルタイム天気', ko: '실시간 날씨',
    fr: 'Météo en direct', de: 'Live-Wetter', es: 'Clima en vivo', ru: 'Погода онлайн',
    ar: 'طقس مباشر', pt: 'Clima ao vivo', it: 'Meteo live', th: 'สภาพอากาศสด',
    vi: 'Thời tiết trực tiếp', id: 'Cuaca langsung', ms: 'Cuaca langsung',
    tr: 'Canlı hava', nl: 'Live weer'
  },
  guide_step2_tag1: {
    zh: '全能 AI', en: 'All-round AI', ja: 'オールラウンドAI', ko: '만능 AI',
    fr: 'IA complète', de: 'Allround-KI', es: 'IA integral', ru: 'Универсальный ИИ',
    ar: 'ذكاء شامل', pt: 'IA completa', it: 'IA completa', th: 'AI ครบครัน',
    vi: 'AI toàn năng', id: 'AI serba bisa', ms: 'AI serba boleh',
    tr: 'Çok yönlü AI', nl: 'Allround AI'
  },
  guide_step2_tag2: {
    zh: '跨城规划', en: 'Multi-city planning', ja: '都市横断プラン', ko: '도시 간 계획',
    fr: 'Multi-villes', de: 'Städteübergreifend', es: 'Multi-ciudad', ru: 'Между городами',
    ar: 'تخطيط بين المدن', pt: 'Multi-cidade', it: 'Multi-città', th: 'วางแผนข้ามเมือง',
    vi: 'Liên thành phố', id: 'Lintas kota', ms: 'Merentas bandar',
    tr: 'Şehirler arası', nl: 'Meerdere steden'
  },
  guide_step2_tag3: {
    zh: '高度自定义', en: 'Fully editable', ja: '自由に編集', ko: '자유 편집',
    fr: 'Modifiable', de: 'Frei anpassbar', es: 'Editable', ru: 'Гибкая настройка',
    ar: 'قابل للتعديل', pt: 'Editável', it: 'Modificabile', th: 'แก้ไขได้',
    vi: 'Tùy chỉnh', id: 'Bisa diedit', ms: 'Boleh diedit',
    tr: 'Düzenlenebilir', nl: 'Aanpasbaar'
  },
  guide_step3_tag1: {
    zh: '点亮地图', en: 'Light the map', ja: '地図を点灯', ko: '지도 밝히기',
    fr: 'Carte illuminée', de: 'Karte erleuchten', es: 'Ilumina el mapa', ru: 'Зажги карту',
    ar: 'أضئ الخريطة', pt: 'Ilumine o mapa', it: 'Illumina la mappa', th: 'เปิดแผนที่',
    vi: 'Thắp sáng bản đồ', id: 'Terangi peta', ms: 'Terangi peta',
    tr: 'Haritayı yak', nl: 'Kaart verlichten'
  },
  guide_step3_tag2: {
    zh: '全球排行榜', en: 'Global leaderboard', ja: '世界ランキング', ko: '글로벌 랭킹',
    fr: 'Classement mondial', de: 'Weltrangliste', es: 'Ranking global', ru: 'Мировой рейтинг',
    ar: 'ترتيب عالمي', pt: 'Ranking global', it: 'Classifica globale', th: 'อันดับโลก',
    vi: 'BXH toàn cầu', id: 'Peringkat global', ms: 'Carta global',
    tr: 'Küresel sıralama', nl: 'Wereldranglijst'
  },
  guide_step3_tag3: {
    zh: '分享与留言', en: 'Share & tips', ja: '共有とコメント', ko: '공유와 댓글',
    fr: 'Partage & conseils', de: 'Teilen & Tipps', es: 'Compartir y consejos', ru: 'Поделиться и советы',
    ar: 'مشاركة وتعليقات', pt: 'Compartilhar e dicas', it: 'Condividi e consigli', th: 'แชร์และคอมเมนต์',
    vi: 'Chia sẻ & góp ý', id: 'Bagikan & tips', ms: 'Kongsi & tip',
    tr: 'Paylaş & ipucu', nl: 'Delen & tips'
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
console.log(`[guide-content] ${KEYS.length} 个 key × ${LOCALES.length} 语种完成`);
