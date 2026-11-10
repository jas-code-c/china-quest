// scripts/add-mytrip-custom-keys.mjs
// 自定义地点 / 交通节点：15 个 key × 17 语种。幂等。
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');

const T = {
  mytrip_add_custom: {
    zh: '添加自定义地点', en: 'Add custom place', ja: '自定义地点を追加', ko: '사용자 장소 추가',
    fr: 'Ajouter un lieu', de: 'Eigenen Ort hinzufügen', es: 'Añadir lugar personalizado',
    ru: 'Добавить своё место', ar: 'إضافة مكان مخصص', pt: 'Adicionar lugar personalizado',
    it: 'Aggiungi luogo personalizzato', th: 'เพิ่มสถานที่เอง', vi: 'Thêm địa điểm tùy chỉnh',
    id: 'Tambah tempat sendiri', ms: 'Tambah tempat sendiri', tr: 'Özel yer ekle', nl: 'Eigen plek toevoegen'
  },
  mytrip_add_transport: {
    zh: '添加交通', en: 'Add transport', ja: '交通を追加', ko: '교통 추가', fr: 'Ajouter un trajet',
    de: 'Transport hinzufügen', es: 'Añadir transporte', ru: 'Добавить транспорт', ar: 'إضافة تنقل',
    pt: 'Adicionar transporte', it: 'Aggiungi trasporto', th: 'เพิ่มการเดินทาง', vi: 'Thêm phương tiện',
    id: 'Tambah transportasi', ms: 'Tambah pengangkutan', tr: 'Ulaşım ekle', nl: 'Vervoer toevoegen'
  },
  mytrip_custom_placeholder: {
    zh: '输入地点名称（支持任意语言）', en: 'Place name (any language)', ja: '場所名（どの言語でも可）',
    ko: '장소 이름 (모든 언어 가능)', fr: 'Nom du lieu (toute langue)', de: 'Ortsname (beliebige Sprache)',
    es: 'Nombre del lugar (cualquier idioma)', ru: 'Название места (любой язык)', ar: 'اسم المكان (أي لغة)',
    pt: 'Nome do lugar (qualquer idioma)', it: 'Nome del luogo (qualsiasi lingua)', th: 'ชื่อสถานที่ (ภาษาใดก็ได้)',
    vi: 'Tên địa điểm (mọi ngôn ngữ)', id: 'Nama tempat (bahasa apa saja)', ms: 'Nama tempat (sebarang bahasa)',
    tr: 'Yer adı (herhangi bir dil)', nl: 'Naam van de plek (elke taal)'
  },
  mytrip_transport_note: {
    zh: '备注（可选），如「去西安」', en: 'Note (optional), e.g. "to Xi\'an"', ja: 'メモ（任意）例「西安へ」',
    ko: '메모 (선택), 예: 「시안으로」', fr: 'Note (facultatif)', de: 'Notiz (optional)',
    es: 'Nota (opcional)', ru: 'Заметка (необязательно)', ar: 'ملاحظة (اختياري)', pt: 'Nota (opcional)',
    it: 'Nota (facoltativa)', th: 'หมายเหตุ (ไม่บังคับ)', vi: 'Ghi chú (tùy chọn)',
    id: 'Catatan (opsional)', ms: 'Nota (pilihan)', tr: 'Not (isteğe bağlı)', nl: 'Notitie (optioneel)'
  },
  mytrip_vehicle: {
    zh: '交通方式', en: 'Transport', ja: '交通手段', ko: '교통수단', fr: 'Moyen de transport',
    de: 'Verkehrsmittel', es: 'Medio de transporte', ru: 'Вид транспорта', ar: 'وسيلة النقل',
    pt: 'Meio de transporte', it: 'Mezzo di trasporto', th: 'รูปแบบการเดินทาง', vi: 'Phương tiện',
    id: 'Jenis transportasi', ms: 'Jenis pengangkutan', tr: 'Ulaşım türü', nl: 'Vervoermiddel'
  },
  mytrip_vehicle_plane: {
    zh: '飞机', en: 'Plane', ja: '飛行機', ko: '비행기', fr: 'Avion', de: 'Flugzeug', es: 'Avión',
    ru: 'Самолёт', ar: 'طائرة', pt: 'Avião', it: 'Aereo', th: 'เครื่องบิน', vi: 'Máy bay',
    id: 'Pesawat', ms: 'Kapal terbang', tr: 'Uçak', nl: 'Vliegtuig'
  },
  mytrip_vehicle_train: {
    zh: '高铁', en: 'High-speed train', ja: '高速鉄道', ko: '고속열차', fr: 'Train à grande vitesse',
    de: 'Hochgeschwindigkeitszug', es: 'Tren de alta velocidad', ru: 'Скоростной поезд', ar: 'قطار سريع',
    pt: 'Trem de alta velocidade', it: 'Treno ad alta velocità', th: 'รถไฟความเร็วสูง',
    vi: 'Tàu cao tốc', id: 'Kereta cepat', ms: 'Kereta laju', tr: 'Yüksek hızlı tren', nl: 'Hogesnelheidstrein'
  },
  mytrip_vehicle_bus: {
    zh: '大巴', en: 'Bus', ja: 'バス', ko: '버스', fr: 'Bus', de: 'Bus', es: 'Autobús', ru: 'Автобус',
    ar: 'حافلة', pt: 'Ônibus', it: 'Autobus', th: 'รถบัส', vi: 'Xe buýt', id: 'Bus', ms: 'Bas',
    tr: 'Otobüs', nl: 'Bus'
  },
  mytrip_vehicle_taxi: {
    zh: '打车', en: 'Taxi', ja: 'タクシー', ko: '택시', fr: 'Taxi', de: 'Taxi', es: 'Taxi', ru: 'Такси',
    ar: 'سيارة أجرة', pt: 'Táxi', it: 'Taxi', th: 'แท็กซี่', vi: 'Taxi', id: 'Taksi', ms: 'Teksi',
    tr: 'Taksi', nl: 'Taxi'
  },
  mytrip_dialog_custom: {
    zh: '自定义地点', en: 'Custom place', ja: 'カスタム地点', ko: '사용자 장소', fr: 'Lieu personnalisé',
    de: 'Eigener Ort', es: 'Lugar personalizado', ru: 'Своё место', ar: 'مكان مخصص',
    pt: 'Lugar personalizado', it: 'Luogo personalizzato', th: 'สถานที่กำหนดเอง',
    vi: 'Địa điểm tùy chỉnh', id: 'Tempat khusus', ms: 'Tempat tersuai', tr: 'Özel yer', nl: 'Eigen plek'
  },
  mytrip_dialog_transport: {
    zh: '交通节点', en: 'Transport leg', ja: '交通ノード', ko: '교통 구간', fr: 'Étape de transport',
    de: 'Transportabschnitt', es: 'Trayecto', ru: 'Переезд', ar: 'مرحلة تنقل',
    pt: 'Trecho de transporte', it: 'Tratta di trasporto', th: 'ช่วงการเดินทาง',
    vi: 'Chặng di chuyển', id: 'Tahap perjalanan', ms: 'Peringkat perjalanan', tr: 'Ulaşım etabı',
    nl: 'Vervoersetappe'
  },
  mytrip_cancel: {
    zh: '取消', en: 'Cancel', ja: 'キャンセル', ko: '취소', fr: 'Annuler', de: 'Abbrechen', es: 'Cancelar',
    ru: 'Отмена', ar: 'إلغاء', pt: 'Cancelar', it: 'Annulla', th: 'ยกเลิก', vi: 'Hủy', id: 'Batal',
    ms: 'Batal', tr: 'İptal', nl: 'Annuleren'
  },
  mytrip_add: {
    zh: '添加', en: 'Add', ja: '追加', ko: '추가', fr: 'Ajouter', de: 'Hinzufügen', es: 'Añadir',
    ru: 'Добавить', ar: 'إضافة', pt: 'Adicionar', it: 'Aggiungi', th: 'เพิ่ม', vi: 'Thêm', id: 'Tambah',
    ms: 'Tambah', tr: 'Ekle', nl: 'Toevoegen'
  },
  mytrip_name_required: {
    zh: '请输入名称', en: 'Please enter a name', ja: '名前を入力してください', ko: '이름을 입력하세요',
    fr: 'Saisissez un nom', de: 'Bitte Namen eingeben', es: 'Introduce un nombre', ru: 'Введите название',
    ar: 'أدخل الاسم', pt: 'Digite um nome', it: 'Inserisci un nome', th: 'กรุณาใส่ชื่อ',
    vi: 'Nhập tên', id: 'Masukkan nama', ms: 'Masukkan nama', tr: 'Bir ad girin', nl: 'Voer een naam in'
  },
  mytrip_custom_group: {
    zh: '我添加的', en: 'My additions', ja: '追加した項目', ko: '내가 추가한 항목', fr: 'Mes ajouts',
    de: 'Meine Ergänzungen', es: 'Mis añadidos', ru: 'Мои добавления', ar: 'إضافاتي',
    pt: 'Minhas adições', it: 'Le mie aggiunte', th: 'รายการที่ฉันเพิ่ม', vi: 'Mục tôi thêm',
    id: 'Tambahan saya', ms: 'Tambahan saya', tr: 'Eklediklerim', nl: 'Mijn toevoegingen'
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
console.log(`[mytrip-custom] ${KEYS.length} 个 key × ${LOCALES.length} 语种完成`);
