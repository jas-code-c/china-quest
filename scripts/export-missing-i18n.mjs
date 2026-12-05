import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '..');
const load = (l) => JSON.parse(fs.readFileSync(path.join(root, 'messages', l + '.json'), 'utf8'));
const en = load('en');
const zh = load('zh');
const ko = load('ko');

// route_<id>_city / _name / _desc / _<type>_<n>
const re = /^route_[a-z0-9]+(?:_city|_name|_desc|_(?:attr|food|cul|shop|tech)_\d+(?:_desc)?)$/;
const keys = Object.keys(en).filter((k) => re.test(k) && ko[k] === undefined);

const byCity = {};
for (const k of keys) {
  const c = k.match(/^route_([a-z0-9]+)_/)[1];
  (byCity[c] ||= []).push({ k, en: en[k], zh: zh[k] });
}
fs.writeFileSync(path.join(root, '../outputs/i18n-missing-445.json'), JSON.stringify(byCity, null, 1));

const sorted = Object.entries(byCity).sort((a, b) => b[1].length - a[1].length);
const A = sorted.filter(([, v]) => v.length >= 11);
const B = sorted.filter(([, v]) => v.length === 4);
const C = sorted.filter(([, v]) => v.length < 4);
console.log('城市数', Object.keys(byCity).length, '缺译key', keys.length);
console.log('A批(>=11)', A.length, '城', A.reduce((s, [, v]) => s + v.length, 0), 'key');
console.log('B批(=4)', B.length, '城', B.reduce((s, [, v]) => s + v.length, 0), 'key');
console.log('C批(<4)', C.length, '城', C.reduce((s, [, v]) => s + v.length, 0), 'key');
console.log('A城市:', A.map(([c, v]) => c + '(' + v.length + ')').join(' '));
