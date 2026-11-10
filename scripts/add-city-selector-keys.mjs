// scripts/add-city-selector-keys.mjs
// 城市选择器：8 个 key × 17 语种。地域标签复用既有 region_*（本就 17 语种齐全）。
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');

const T = {
  mytrip_select_city: {
    zh: '选择城市', en: 'Choose a city', ja: '都市を選択', ko: '도시 선택', fr: 'Choisir une ville',
    de: 'Stadt wählen', es: 'Elegir una ciudad', ru: 'Выбрать город', ar: 'اختر مدينة',
    pt: 'Escolher uma cidade', it: 'Scegli una città', th: 'เลือกเมือง', vi: 'Chọn thành phố',
    id: 'Pilih kota', ms: 'Pilih bandar', tr: 'Şehir seç', nl: 'Kies een stad'
  },
  mytrip_search_city: {
    zh: '搜索城市（中文 / English / 拼音）', en: 'Search city (Chinese / English / pinyin)',
    ja: '都市を検索（中文 / English / ピンイン）', ko: '도시 검색 (중문 / 영문 / 병음)',
    fr: 'Rechercher (chinois / anglais / pinyin)', de: 'Stadt suchen (Chinesisch / Englisch / Pinyin)',
    es: 'Buscar ciudad (chino / inglés / pinyin)', ru: 'Поиск города (китайский / английский / пиньинь)',
    ar: 'ابحث عن مدينة (صيني / إنجليزي / بينيين)', pt: 'Buscar cidade (chinês / inglês / pinyin)',
    it: 'Cerca città (cinese / inglese / pinyin)', th: 'ค้นหาเมือง (จีน / อังกฤษ / พินอิน)',
    vi: 'Tìm thành phố (tiếng Trung / Anh / bính âm)', id: 'Cari kota (Tionghoa / Inggris / pinyin)',
    ms: 'Cari bandar (Cina / Inggeris / pinyin)', tr: 'Şehir ara (Çince / İngilizce / pinyin)',
    nl: 'Zoek stad (Chinees / Engels / pinyin)'
  },
  mytrip_hot_cities: {
    zh: '热门城市', en: 'Popular cities', ja: '人気の都市', ko: '인기 도시', fr: 'Villes populaires',
    de: 'Beliebte Städte', es: 'Ciudades populares', ru: 'Популярные города', ar: 'المدن الشائعة',
    pt: 'Cidades populares', it: 'Città popolari', th: 'เมืองยอดนิยม', vi: 'Thành phố phổ biến',
    id: 'Kota populer', ms: 'Bandar popular', tr: 'Popüler şehirler', nl: 'Populaire steden'
  },
  mytrip_by_region: {
    zh: '按地域分组', en: 'By region', ja: '地域別', ko: '지역별', fr: 'Par région', de: 'Nach Region',
    es: 'Por región', ru: 'По регионам', ar: 'حسب المنطقة', pt: 'Por região', it: 'Per regione',
    th: 'แบ่งตามภูมิภาค', vi: 'Theo khu vực', id: 'Berdasarkan wilayah', ms: 'Mengikut wilayah',
    tr: 'Bölgeye göre', nl: 'Per regio'
  },
  mytrip_no_city: {
    zh: '没有匹配的城市', en: 'No matching city', ja: '該当する都市がありません', ko: '일치하는 도시 없음',
    fr: 'Aucune ville correspondante', de: 'Keine passende Stadt', es: 'No hay ciudades coincidentes',
    ru: 'Города не найдены', ar: 'لا توجد مدينة مطابقة', pt: 'Nenhuma cidade encontrada',
    it: 'Nessuna città trovata', th: 'ไม่พบเมืองที่ตรงกัน', vi: 'Không có thành phố phù hợp',
    id: 'Tidak ada kota yang cocok', ms: 'Tiada bandar sepadan', tr: 'Eşleşen şehir yok',
    nl: 'Geen overeenkomende stad'
  },
  mytrip_add_city: {
    zh: '添加城市', en: 'Add city', ja: '都市を追加', ko: '도시 추가', fr: 'Ajouter une ville',
    de: 'Stadt hinzufügen', es: 'Añadir ciudad', ru: 'Добавить город', ar: 'إضافة مدينة',
    pt: 'Adicionar cidade', it: 'Aggiungi città', th: 'เพิ่มเมือง', vi: 'Thêm thành phố',
    id: 'Tambah kota', ms: 'Tambah bandar', tr: 'Şehir ekle', nl: 'Stad toevoegen'
  },
  mytrip_city_added: {
    zh: '已添加', en: 'Added', ja: '追加済み', ko: '추가됨', fr: 'Ajoutée', de: 'Hinzugefügt',
    es: 'Añadida', ru: 'Добавлено', ar: 'تمت الإضافة', pt: 'Adicionada', it: 'Aggiunta',
    th: 'เพิ่มแล้ว', vi: 'Đã thêm', id: 'Ditambahkan', ms: 'Ditambah', tr: 'Eklendi', nl: 'Toegevoegd'
  },
  mytrip_city_tabs: {
    zh: '口袋城市', en: 'Pocket cities', ja: '候補の都市', ko: '후보 도시', fr: 'Villes du sac',
    de: 'Städte in der Auswahl', es: 'Ciudades disponibles', ru: 'Города в списке',
    ar: 'مدن القائمة', pt: 'Cidades disponíveis', it: 'Città disponibili', th: 'เมืองในรายการ',
    vi: 'Thành phố trong danh sách', id: 'Kota tersedia', ms: 'Bandar tersedia',
    tr: 'Listedeki şehirler', nl: 'Steden in de lijst'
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
console.log(`[city-selector] ${KEYS.length} 个 key × ${LOCALES.length} 语种完成`);
