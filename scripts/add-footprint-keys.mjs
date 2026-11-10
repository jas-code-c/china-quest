// scripts/add-footprint-keys.mjs
// 「点亮中国地图」区块文案，17 语种。幂等。
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const LOCALES = ['en', 'zh', 'ja', 'ko', 'fr', 'de', 'es', 'ru', 'ar', 'pt', 'it', 'th', 'vi', 'id', 'ms', 'tr', 'nl'];

const K = {
  footprint_title: {
    en: 'My China Footprint', zh: '我的中国足迹', ja: '中国の足あと', ko: '나의 중국 발자취',
    fr: 'Mon empreinte en Chine', de: 'Meine China-Spur', es: 'Mi huella en China',
    ru: 'Мои маршруты по Китаю', ar: 'آثاري في الصين', pt: 'Minha pegada na China',
    it: 'La mia impronta in Cina', th: 'รอยเท้าจีนของฉัน', vi: 'Dấu chân Trung Quốc của tôi',
    id: 'Jejak Tiongkok saya', ms: 'Jejak China saya', tr: 'Çin İzim', nl: 'Mijn voetafdruk in China'
  },
  footprint_sub: {
    en: 'Provinces light up as you check in.',
    zh: '你在哪个省份打过卡，它就会亮起来。',
    ja: 'チェックインした省が点灯します。',
    ko: '체크인한 성(省)이 점등됩니다.',
    fr: 'Les provinces s’illuminent au fil de vos visites.',
    de: 'Provinzen leuchten auf, sobald du dort eincheckst.',
    es: 'Las provincias se iluminan al registrar visitas.',
    ru: 'Провинции подсвечиваются по мере отметок.',
    ar: 'تُضاء المقاطعات عند تسجيل زياراتك.',
    pt: 'As províncias acendem conforme você registra visitas.',
    it: 'Le province si illuminano quando registri una visita.',
    th: 'จังหวัดจะสว่างขึ้นเมื่อคุณเช็กอิน',
    vi: 'Các tỉnh sẽ sáng lên khi bạn check-in.',
    id: 'Provinsi menyala saat kamu check-in.',
    ms: 'Wilayah menyala apabila anda daftar masuk.',
    tr: 'Check-in yaptıkça iller yanar.',
    nl: 'Provincies lichten op zodra je incheckt.'
  },
  footprint_lit: {
    en: 'Lit up', zh: '已点亮', ja: '点灯済み', ko: '점등됨', fr: 'Allumée', de: 'Erleuchtet',
    es: 'Iluminada', ru: 'Освещено', ar: 'مضاءة', pt: 'Acesa', it: 'Illuminata',
    th: 'สว่างแล้ว', vi: 'Đã sáng', id: 'Menyala', ms: 'Menyala', tr: 'Yanıyor', nl: 'Verlicht'
  },
  footprint_unlit: {
    en: 'Not yet', zh: '未点亮', ja: '未点灯', ko: '미점등', fr: 'Éteinte', de: 'Noch nicht',
    es: 'Sin iluminar', ru: 'Не отмечено', ar: 'غير مضاءة', pt: 'Apagada', it: 'Spenta',
    th: 'ยังไม่สว่าง', vi: 'Chưa sáng', id: 'Belum', ms: 'Belum', tr: 'Henüz değil', nl: 'Nog niet'
  },
  footprint_empty: {
    en: 'Start checking in to light up your map!',
    zh: '开始打卡，点亮你的地图！',
    ja: 'チェックインして地図を点灯させましょう！',
    ko: '체크인하고 지도를 밝혀보세요!',
    fr: 'Commencez à valider des visites pour illuminer votre carte !',
    de: 'Checke ein, um deine Karte zum Leuchten zu bringen!',
    es: '¡Empieza a registrar visitas para iluminar tu mapa!',
    ru: 'Начните отмечаться, чтобы зажечь карту!',
    ar: 'ابدأ بتسجيل الزيارات لإضاءة خريطتك!',
    pt: 'Comece a registrar visitas para acender seu mapa!',
    it: 'Inizia a registrare visite per illuminare la mappa!',
    th: 'เริ่มเช็กอินเพื่อให้แผนที่สว่างขึ้น!',
    vi: 'Bắt đầu check-in để thắp sáng bản đồ!',
    id: 'Mulai check-in untuk menyalakan petamu!',
    ms: 'Mula daftar masuk untuk menyalakan peta anda!',
    tr: 'Haritanı yakmak için check-in yapmaya başla!',
    nl: 'Begin met inchecken om je kaart te verlichten!'
  },
  footprint_popup_lit: {
    en: '{n} cities lit in this province', zh: '该省份已点亮 {n} 个城市',
    ja: 'この省で {n} 都市点灯', ko: '이 성에서 {n}개 도시 점등',
    fr: '{n} villes allumées dans cette province', de: '{n} Städte in dieser Provinz erleuchtet',
    es: '{n} ciudades iluminadas en esta provincia', ru: 'Городов отмечено: {n}',
    ar: '{n} مدن مضاءة في هذه المقاطعة', pt: '{n} cidades acesas nesta província',
    it: '{n} città illuminate in questa provincia', th: 'เมืองที่สว่างในจังหวัดนี้ {n} แห่ง',
    vi: '{n} thành phố đã sáng ở tỉnh này', id: '{n} kota menyala di provinsi ini',
    ms: '{n} bandar menyala di wilayah ini', tr: 'Bu ilde {n} şehir yanıyor',
    nl: '{n} steden verlicht in deze provincie'
  },
  footprint_popup_unlit: {
    en: 'No cities checked in here yet', zh: '该省份还没有打卡城市',
    ja: 'この省にはまだチェックインがありません', ko: '이 성에는 아직 체크인이 없습니다',
    fr: 'Aucune ville validée ici pour l’instant', de: 'Noch keine Stadt hier eingecheckt',
    es: 'Aún no hay ciudades registradas aquí', ru: 'Здесь пока нет отметок',
    ar: 'لا مدن مسجلة هنا بعد', pt: 'Nenhuma cidade registrada aqui ainda',
    it: 'Nessuna città registrata qui', th: 'ยังไม่มีเมืองที่เช็กอินในจังหวัดนี้',
    vi: 'Chưa có thành phố nào check-in ở đây', id: 'Belum ada kota check-in di sini',
    ms: 'Belum ada bandar daftar masuk di sini', tr: 'Burada henüz check-in yok',
    nl: 'Hier zijn nog geen steden ingecheckt'
  },
  footprint_provinces: {
    en: '{lit} of {total} provinces lit', zh: '已点亮 {lit} / {total} 个省份',
    ja: '{total} 省中 {lit} 省点灯', ko: '{total}개 성 중 {lit}개 점등',
    fr: '{lit} provinces sur {total} allumées', de: '{lit} von {total} Provinzen erleuchtet',
    es: '{lit} de {total} provincias iluminadas', ru: 'Освещено {lit} из {total} регионов',
    ar: '{lit} من {total} مقاطعة مضاءة', pt: '{lit} de {total} províncias acesas',
    it: '{lit} di {total} province illuminate', th: 'สว่าง {lit} จาก {total} จังหวัด',
    vi: '{lit}/{total} tỉnh đã sáng', id: '{lit} dari {total} provinsi menyala',
    ms: '{lit} daripada {total} wilayah menyala', tr: '{total} ilin {lit} tanesi yanıyor',
    nl: '{lit} van {total} provincies verlicht'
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
for (const r of report) {
  console.log(r.loc.padEnd(5) + String(r.added).padStart(5) + String(r.total).padStart(9));
}
console.log('\n新增 key:', Object.keys(K).length, '× 17 语种');
