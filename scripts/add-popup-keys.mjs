// scripts/add-popup-keys.mjs
// 省份弹窗改版新增文案，17 语种。幂等。
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const LOCALES = ['en', 'zh', 'ja', 'ko', 'fr', 'de', 'es', 'ru', 'ar', 'pt', 'it', 'th', 'vi', 'id', 'ms', 'tr', 'nl'];

const K = {
  footprint_pop_lit_sub: {
    en: '{lit} of {total} cities lit', zh: '已点亮 {lit} / {total} 个城市',
    ja: '{total} 都市中 {lit} 都市点灯', ko: '{total}개 도시 중 {lit}개 점등',
    fr: '{lit} villes sur {total} allumées', de: '{lit} von {total} Städten erleuchtet',
    es: '{lit} de {total} ciudades iluminadas', ru: 'Городов освещено: {lit} из {total}',
    ar: '{lit} من {total} مدينة مضاءة', pt: '{lit} de {total} cidades acesas',
    it: '{lit} di {total} città illuminate', th: 'เมืองสว่าง {lit} จาก {total}',
    vi: '{lit}/{total} thành phố đã sáng', id: '{lit} dari {total} kota menyala',
    ms: '{lit} daripada {total} bandar menyala', tr: '{total} şehirden {lit} tanesi yanıyor',
    nl: '{lit} van {total} steden verlicht'
  },
  footprint_pop_unexplored: {
    en: 'Unexplored', zh: '未探索', ja: '未探索', ko: '미탐험', fr: 'Inexplorée', de: 'Unerforscht',
    es: 'Sin explorar', ru: 'Не исследовано', ar: 'غير مستكشفة', pt: 'Inexplorada',
    it: 'Inesplorata', th: 'ยังไม่สำรวจ', vi: 'Chưa khám phá', id: 'Belum dijelajahi',
    ms: 'Belum diterokai', tr: 'Keşfedilmedi', nl: 'Onontdekt'
  },
  footprint_pop_empty: {
    en: 'No cities checked in here yet. Go explore!',
    zh: '该省份还没有打卡城市，去探索吧！',
    ja: 'この省にはまだチェックインがありません。探索してみましょう！',
    ko: '이 성에는 아직 체크인이 없습니다. 탐험해 보세요!',
    fr: 'Aucune ville validée ici. Partez à l’exploration !',
    de: 'Noch keine Stadt hier. Auf zur Entdeckung!',
    es: 'Aún no hay ciudades registradas. ¡Ve a explorar!',
    ru: 'Здесь пока нет отметок. Отправляйтесь исследовать!',
    ar: 'لا مدن مسجلة هنا بعد. اذهب للاستكشاف!',
    pt: 'Nenhuma cidade registrada aqui. Vá explorar!',
    it: 'Nessuna città registrata qui. Vai a esplorare!',
    th: 'ยังไม่มีเมืองที่เช็กอินที่นี่ ไปสำรวจกัน!',
    vi: 'Chưa có thành phố nào check-in ở đây. Hãy khám phá!',
    id: 'Belum ada kota check-in di sini. Ayo jelajahi!',
    ms: 'Belum ada bandar daftar masuk di sini. Jom teroka!',
    tr: 'Burada henüz check-in yok. Keşfetmeye başla!',
    nl: 'Hier nog geen steden ingecheckt. Ga op verkenning!'
  },
  footprint_pop_more: {
    en: '+{n} more cities', zh: '还有 {n} 个城市', ja: '他 {n} 都市', ko: '{n}개 도시 더',
    fr: '+{n} autres villes', de: '+{n} weitere Städte', es: '+{n} ciudades más',
    ru: 'Ещё городов: {n}', ar: '+{n} مدن أخرى', pt: '+{n} cidades', it: '+{n} altre città',
    th: 'อีก {n} เมือง', vi: '+{n} thành phố khác', id: '+{n} kota lagi', ms: '+{n} bandar lagi',
    tr: '+{n} şehir daha', nl: '+{n} meer steden'
  },
  footprint_pop_no_city: {
    en: 'No routes in this region yet.', zh: '该省份暂无路线。',
    ja: 'この地域にはまだルートがありません。', ko: '이 지역에는 아직 코스가 없습니다.',
    fr: 'Aucun itinéraire dans cette région.', de: 'Noch keine Routen in dieser Region.',
    es: 'Aún no hay rutas en esta región.', ru: 'В этом регионе пока нет маршрутов.',
    ar: 'لا مسارات في هذه المنطقة بعد.', pt: 'Ainda não há rotas nesta região.',
    it: 'Nessun itinerario in questa regione.', th: 'ยังไม่มีเส้นทางในพื้นที่นี้',
    vi: 'Chưa có lộ trình ở khu vực này.', id: 'Belum ada rute di wilayah ini.',
    ms: 'Belum ada laluan di wilayah ini.', tr: 'Bu bölgede henüz rota yok.',
    nl: 'Nog geen routes in deze regio.'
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
