// scripts/add-route-copy-keys.mjs
// 官方路线一键添加到我的行程：4 个 key × 17 语种。幂等。
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');

const T = {
  route_add_to_trip: {
    zh: '添加到我的行程', en: 'Add to My Trip', ja: 'マイトリップに追加', ko: '내 여행에 추가',
    fr: 'Ajouter à mon voyage', de: 'Zu meiner Reise hinzufügen', es: 'Añadir a mi viaje',
    ru: 'Добавить в мою поездку', ar: 'أضف إلى رحلتي', pt: 'Adicionar à minha viagem',
    it: 'Aggiungi al mio viaggio', th: 'เพิ่มในทริปของฉัน', vi: 'Thêm vào chuyến đi',
    id: 'Tambahkan ke perjalanan saya', ms: 'Tambah ke perjalanan saya',
    tr: 'Gezime ekle', nl: 'Toevoegen aan mijn reis'
  },
  route_added_toast: {
    zh: '已添加，去编辑', en: 'Added — open to edit', ja: '追加しました（編集へ）',
    ko: '추가됨 — 편집하기', fr: 'Ajouté — modifier', de: 'Hinzugefügt — bearbeiten',
    es: 'Añadido — editar', ru: 'Добавлено — изменить', ar: 'تمت الإضافة — عدّل',
    pt: 'Adicionado — editar', it: 'Aggiunto — modifica', th: 'เพิ่มแล้ว — แก้ไข',
    vi: 'Đã thêm — chỉnh sửa', id: 'Ditambahkan — edit', ms: 'Ditambah — sunting',
    tr: 'Eklendi — düzenle', nl: 'Toegevoegd — bewerken'
  },
  route_duplicate_warning: {
    zh: '你已添加过该路线，是否继续生成一份副本？',
    en: 'You already added this route. Create another copy?',
    ja: 'このルートは既に追加されています。もう一度コピーを作成しますか？',
    ko: '이미 추가한 루트입니다. 사본을 하나 더 만들까요?',
    fr: 'Vous avez déjà ajouté cet itinéraire. Créer une autre copie ?',
    de: 'Diese Route wurde bereits hinzugefügt. Weitere Kopie erstellen?',
    es: 'Ya añadiste esta ruta. ¿Crear otra copia?',
    ru: 'Этот маршрут уже добавлен. Создать ещё одну копию?',
    ar: 'لقد أضفت هذا المسار من قبل. هل تريد إنشاء نسخة أخرى؟',
    pt: 'Você já adicionou esta rota. Criar outra cópia?',
    it: 'Hai già aggiunto questo itinerario. Creare un’altra copia?',
    th: 'คุณเพิ่มเส้นทางนี้แล้ว ต้องการสร้างสำเนาอีกหรือไม่',
    vi: 'Bạn đã thêm lộ trình này. Tạo thêm một bản sao?',
    id: 'Anda sudah menambahkan rute ini. Buat salinan lain?',
    ms: 'Anda sudah menambah laluan ini. Buat satu lagi salinan?',
    tr: 'Bu rotayı zaten eklediniz. Bir kopya daha oluşturulsun mu?',
    nl: 'Je hebt deze route al toegevoegd. Nog een kopie maken?'
  },
  route_duplicate_confirm: {
    zh: '继续生成', en: 'Create anyway', ja: '作成する', ko: '그래도 만들기',
    fr: 'Créer quand même', de: 'Trotzdem erstellen', es: 'Crear igualmente',
    ru: 'Всё равно создать', ar: 'أنشئ على أي حال', pt: 'Criar mesmo assim',
    it: 'Crea comunque', th: 'สร้างต่อไป', vi: 'Vẫn tạo', id: 'Tetap buat',
    ms: 'Tetap buat', tr: 'Yine de oluştur', nl: 'Toch maken'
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
console.log(`[route-copy] ${KEYS.length} 个 key × ${LOCALES.length} 语种完成`);
