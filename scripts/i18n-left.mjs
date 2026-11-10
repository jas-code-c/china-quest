// 列出某语种「仍是英文」的短条目（排除 route_2~6 旧样板），格式 idx|zh|en
// 用法: node scripts/i18n-left.mjs id [--from 1 --to 60]
import fs from 'node:fs';

const loc = process.argv[2];
const arg = (n, d) => {
  const i = process.argv.indexOf('--' + n);
  return i >= 0 && process.argv[i + 1] ? Number(process.argv[i + 1]) : d;
};
const from = arg('from', 1);
const to = arg('to', 9999);

const en = JSON.parse(fs.readFileSync('messages/en.json', 'utf8'));
const zh = JSON.parse(fs.readFileSync('messages/zh.json', 'utf8'));
const cur = JSON.parse(fs.readFileSync('messages/' + loc + '.json', 'utf8'));
const src = JSON.parse(fs.readFileSync('.i18n-work/' + loc + '.short.src.json', 'utf8'));

const legacy = (k) => /^route_[2-6]_/.test(k);
const left = src.filter((x) => {
  const ks = x.keys.filter((k) => !legacy(k));
  if (!ks.length) return false;
  return ks.some((k) => cur[k] === en[k]) && String(x.en).trim().split(/\s+/).length > 1;
});

console.log(`# ${loc}: 仍为英文 ${left.length} 条（排除旧样板），本段 ${from}..${to}`);
for (const x of left) {
  if (x.i < from || x.i > to) continue;
  const k = x.keys.find((kk) => !legacy(kk)) || x.keys[0];
  console.log(`${x.i}|${zh[k] || ''}|${x.en}`);
}
