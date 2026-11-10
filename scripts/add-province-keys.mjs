// scripts/add-province-keys.mjs
// 为「探索地域」筛选补齐 34 个省级行政区的 17 语种名称 + 「重置」按钮文案。
//
// 翻译策略：
//   · zh：中文短名（北京 / 内蒙古 / 新疆…）
//   · ja：直接用汉字短名（日语可用汉字书写中国地名）
//   · 其余 15 语种：英文名（国际通用，也是外国游客最熟悉的写法）
// 幂等：已存在则覆盖。
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const require = createRequire(import.meta.url);
const provinceData = require(path.join(ROOT, 'data', 'provinces.js'));

const LOCALES = ['en', 'zh', 'ja', 'ko', 'fr', 'de', 'es', 'ru', 'ar', 'pt', 'it', 'th', 'vi', 'id', 'ms', 'tr', 'nl'];

const CLEAR_ALL = {
  en: 'Clear all', zh: '重置全部', ja: 'すべてクリア', ko: '모두 지우기',
  fr: 'Tout effacer', de: 'Alles zurücksetzen', es: 'Borrar todo', ru: 'Сбросить всё',
  ar: 'مسح الكل', pt: 'Limpar tudo', it: 'Cancella tutto', th: 'ล้างทั้งหมด',
  vi: 'Xóa tất cả', id: 'Hapus semua', ms: 'Kosongkan semua', tr: 'Tümünü temizle', nl: 'Alles wissen'
};

const report = [];
for (const loc of LOCALES) {
  const file = path.join(ROOT, 'messages', `${loc}.json`);
  const obj = JSON.parse(fs.readFileSync(file, 'utf8'));
  let added = 0;

  for (const p of provinceData.PROVINCES) {
    const key = `prov_${p.code}`;
    const val = loc === 'zh' || loc === 'ja' ? p.zh : p.en;
    if (obj[key] === undefined) added++;
    obj[key] = val;
  }

  if (obj.clear_all === undefined) added++;
  obj.clear_all = CLEAR_ALL[loc];

  fs.writeFileSync(file, JSON.stringify(obj, null, 2) + '\n', 'utf8');
  report.push({ loc, added, total: Object.keys(obj).length });
}

console.log('语种  新增  总key数');
for (const r of report) {
  console.log(r.loc.padEnd(5) + String(r.added).padStart(5) + String(r.total).padStart(9));
}
console.log('\n省份 key 数:', provinceData.PROVINCES.length, '× 17 语种 + clear_all');
