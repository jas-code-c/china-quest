// scripts/add-comment-nickname-keys.mjs
// 留言昵称：1 个 key × 17 语种。幂等。
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');

const T = {
  comments_posting_as: {
    zh: '以 {name} 发布', en: 'Posting as {name}', ja: '{name} として投稿', ko: '{name}(으)로 게시',
    fr: 'Publier en tant que {name}', de: 'Posten als {name}', es: 'Publicando como {name}',
    ru: 'Публикация как {name}', ar: 'النشر باسم {name}', pt: 'Publicando como {name}',
    it: 'Pubblicazione come {name}', th: 'โพสต์ในชื่อ {name}', vi: 'Đăng với tên {name}',
    id: 'Posting sebagai {name}', ms: 'Menyiarkan sebagai {name}',
    tr: '{name} olarak paylaşılıyor', nl: 'Plaatsen als {name}'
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
console.log(`[comment-nickname] ${KEYS.length} 个 key × ${LOCALES.length} 语种完成`);
