// scripts/cleanup-dead-guide-keys.mjs
// 清理废弃的 guide 文案：guide_step_1..8 + guide_btn（17 语种）。幂等。
//
// 全部通过 JSON.parse/stringify 重写，保证结构合法、无多余逗号；
// 删除后打印每个语种剩余 key 数，便于核对。
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');

const DEAD = [
  'guide_step_1',
  'guide_step_2',
  'guide_step_3',
  'guide_step_4',
  'guide_step_5',
  'guide_step_6',
  'guide_step_7',
  'guide_step_8',
  'guide_btn'
];

const LOCALES = ['en', 'zh', 'ja', 'ko', 'fr', 'de', 'es', 'ru', 'ar', 'pt', 'it', 'th', 'vi', 'id', 'ms', 'tr', 'nl'];

let removed = 0;
for (const loc of LOCALES) {
  const file = path.join(ROOT, 'messages', `${loc}.json`);
  const raw = fs.readFileSync(file, 'utf8');
  const json = JSON.parse(raw);

  const before = Object.keys(json).length;
  for (const k of DEAD) {
    if (k in json) {
      delete json[k];
      removed++;
    }
  }
  const after = Object.keys(json).length;

  // 二次校验：解析回来确认合法，且确实没有残留
  const text = JSON.stringify(json, null, 2) + '\n';
  const verify = JSON.parse(text);
  const leftover = DEAD.filter((k) => k in verify);
  if (leftover.length) throw new Error(`${loc}: 残留 ${leftover.join(',')}`);

  fs.writeFileSync(file, text);
  console.log(`${loc.padEnd(3)} ${before} → ${after} keys`);
}

console.log(`\n[cleanup] 共删除 ${removed} 条（${DEAD.length} key × ${LOCALES.length} 语种）`);
