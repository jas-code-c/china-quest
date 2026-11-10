// scripts/add-ai-save-keys.mjs
// AI 保存失败重试提示：2 个 key × 17 语种。幂等。
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');

const T = {
  mytrip_save_empty: {
    zh: '没识别到可保存的地点，请重试', en: 'Nothing to save yet — please retry',
    ja: '保存できる地点が見つかりません。再試行してください', ko: '저장할 장소가 없습니다. 다시 시도하세요',
    fr: "Aucun lieu à enregistrer — réessayez", de: 'Keine Orte zum Speichern — bitte erneut versuchen',
    es: 'No hay lugares para guardar, inténtalo de nuevo', ru: 'Нечего сохранять — попробуйте ещё раз',
    ar: 'لا توجد أماكن للحفظ، أعد المحاولة', pt: 'Nada para salvar — tente novamente',
    it: 'Nessun luogo da salvare — riprova', th: 'ยังไม่มีสถานที่ให้บันทึก โปรดลองอีกครั้ง',
    vi: 'Chưa có địa điểm để lưu, hãy thử lại', id: 'Belum ada tempat untuk disimpan, coba lagi',
    ms: 'Tiada tempat untuk disimpan, cuba lagi', tr: 'Kaydedilecek yer yok — tekrar deneyin',
    nl: 'Nog niets om op te slaan — probeer opnieuw'
  },
  mytrip_save_retry: {
    zh: '重试', en: 'Retry', ja: '再試行', ko: '다시 시도', fr: 'Réessayer', de: 'Erneut versuchen',
    es: 'Reintentar', ru: 'Повторить', ar: 'إعادة المحاولة', pt: 'Tentar novamente', it: 'Riprova',
    th: 'ลองอีกครั้ง', vi: 'Thử lại', id: 'Coba lagi', ms: 'Cuba lagi', tr: 'Tekrar dene', nl: 'Opnieuw'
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
console.log(`[ai-save] ${KEYS.length} 个 key × ${LOCALES.length} 语种完成`);
