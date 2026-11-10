// scripts/i18n-merge.mjs —— 把 .i18n-work/<locale>.json 的译文合并进 messages/<locale>.json
//
// 合并时按 **en.json 的 key 顺序** 重排（原来 17 份文件的顺序就不完全一致，
// 统一后 diff 可读、也方便以后机器比对）。locale 里有而 en 里没有的 key 会被丢弃并打印，
// 本次审计过：17 份文件都没有多余 key。
import fs from 'node:fs';
import path from 'node:path';

const MSG = path.join(process.cwd(), 'messages');
const WORK = path.join(process.cwd(), '.i18n-work');
const read = (f) => JSON.parse(fs.readFileSync(path.join(MSG, f), 'utf8'));
const en = read('en.json');
const order = Object.keys(en);

const files = fs.readdirSync(WORK).filter((f) => f.endsWith('.json'));
let totalApplied = 0;

for (const f of files) {
  const loc = f.replace('.json', '');
  const patch = JSON.parse(fs.readFileSync(path.join(WORK, f), 'utf8'));
  const cur = read(`${loc}.json`);

  const out = {};
  let applied = 0;
  for (const k of order) {
    const v = k in patch ? patch[k] : cur[k];
    if (v === undefined) continue;
    out[k] = v;
    if (k in patch && patch[k] !== cur[k]) applied++;
  }
  const dropped = Object.keys(cur).filter((k) => !(k in en));

  const tmp = path.join(MSG, `${loc}.json.tmp`);
  fs.writeFileSync(tmp, JSON.stringify(out, null, 2) + '\n');
  JSON.parse(fs.readFileSync(tmp, 'utf8'));
  fs.renameSync(tmp, path.join(MSG, `${loc}.json`));

  totalApplied += applied;
  const missing = order.filter((k) => !(k in out));
  console.log(
    `${loc.padEnd(3)} 写入 ${String(applied).padStart(4)} 条 | 仍缺 ${missing.length} | 多余 key ${dropped.length}` +
      (dropped.length ? ' → ' + dropped.slice(0, 4).join(',') : '')
  );
}
console.log('合计写入', totalApplied, '条');
