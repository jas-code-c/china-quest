// scripts/add-trip-rename-keys.mjs
// 行程重命名：3 个 key × 17 语种。幂等。
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');

const T = {
  trip_rename: {
    zh: '重命名行程', en: 'Rename trip', ja: '旅程の名前を変更', ko: '여행 이름 변경',
    fr: 'Renommer le voyage', de: 'Reise umbenennen', es: 'Renombrar viaje',
    ru: 'Переименовать поездку', ar: 'إعادة تسمية الرحلة', pt: 'Renomear viagem',
    it: 'Rinomina viaggio', th: 'เปลี่ยนชื่อทริป', vi: 'Đổi tên chuyến đi',
    id: 'Ganti nama perjalanan', ms: 'Namakan semula perjalanan',
    tr: 'Geziyi yeniden adlandır', nl: 'Reis hernoemen'
  },
  trip_name_placeholder: {
    zh: '输入行程名称', en: 'Enter trip name', ja: '旅程名を入力', ko: '여행 이름 입력',
    fr: 'Nom du voyage', de: 'Reisename eingeben', es: 'Nombre del viaje',
    ru: 'Название поездки', ar: 'أدخل اسم الرحلة', pt: 'Nome da viagem',
    it: 'Nome del viaggio', th: 'ใส่ชื่อทริป', vi: 'Nhập tên chuyến đi',
    id: 'Masukkan nama perjalanan', ms: 'Masukkan nama perjalanan',
    tr: 'Gezi adı girin', nl: 'Voer reisnaam in'
  },
  trip_save_name: {
    zh: '保存', en: 'Save', ja: '保存', ko: '저장', fr: 'Enregistrer', de: 'Speichern',
    es: 'Guardar', ru: 'Сохранить', ar: 'حفظ', pt: 'Salvar', it: 'Salva', th: 'บันทึก',
    vi: 'Lưu', id: 'Simpan', ms: 'Simpan', tr: 'Kaydet', nl: 'Opslaan'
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
console.log(`[trip-rename] ${KEYS.length} 个 key × ${LOCALES.length} 语种完成`);
