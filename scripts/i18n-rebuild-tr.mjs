// 从 messages/<loc>.json 重建长释义译文工作文件（稳定编号 → 现有译文）
import fs from 'node:fs';
const loc = process.argv[2] || 'it';
const en = JSON.parse(fs.readFileSync('messages/en.json', 'utf8'));
const cur = JSON.parse(fs.readFileSync('messages/' + loc + '.json', 'utf8'));
const src = JSON.parse(fs.readFileSync('.i18n-work/' + loc + '.desc.src.json', 'utf8'));
const out = [];
for (const e of src) {
  const v = cur[e.keys[0]];
  if (v && v !== e.en) out.push(e.i + '|' + v);
}
fs.writeFileSync('.i18n-work/' + loc + '.desc.tr.txt', out.join('\n') + '\n');
const first = out.length ? out[0].split('|')[0] : '-';
const last = out.length ? out[out.length - 1].split('|')[0] : '-';
console.log('重建 ' + loc + '.desc.tr.txt: ' + out.length + ' 条, 编号 ' + first + '-' + last);
