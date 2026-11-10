// 语言包「文字系统」体检：找出目标语种里混入的其他文字（拉丁 / 西里尔 / 汉字 / 阿拉伯…）
// 用法: node scripts/i18n-lint-script.mjs th [--work]
//   --work 只检查 .i18n-work/<loc>.*.tr*.txt（翻译中间产物，逐行编号）
//   默认检查 messages/<loc>.json
import fs from 'node:fs';
import path from 'node:path';

const loc = process.argv[2];
const workOnly = process.argv.includes('--work');

// 每个语种「允许」的文字范围；其余视为污染
const ALLOW = {
  en: /[A-Za-z\u00C0-\u024F]/,
  zh: /[\u4e00-\u9fff]/,
  ja: /[\u3040-\u30ff\u4e00-\u9fff]/,
  ko: /[\uac00-\ud7af\u4e00-\u9fff]/,
  ru: /[\u0400-\u04ff]/,
  ar: /[\u0600-\u06ff]/,
  th: /[\u0e00-\u0e7f]/,
  // 拉丁系
  fr: /[A-Za-z\u00C0-\u024F]/,
  de: /[A-Za-z\u00C0-\u024F]/,
  es: /[A-Za-z\u00C0-\u024F]/,
  pt: /[A-Za-z\u00C0-\u024F]/,
  it: /[A-Za-z\u00C0-\u024F]/,
  nl: /[A-Za-z\u00C0-\u024F]/,
  tr: /[A-Za-z\u00C0-\u024F\u011E\u011F\u0130\u0131\u015E\u015F]/,
  vi: /[A-Za-z\u00C0-\u024F\u0102\u0103\u0110\u0111\u01A0\u01A1\u01AF\u01B0]/,
  id: /[A-Za-z]/,
  ms: /[A-Za-z]/,
};

// 混入检测：西里尔 / 汉字 / 阿拉伯 / 泰文 / 假名 / 谚文（除非该语种本身允许）
const SUSPECT = [
  ['西里尔', /[\u0400-\u04ff]/],
  ['汉字', /[\u4e00-\u9fff]/],
  ['阿拉伯', /[\u0600-\u06ff]/],
  ['泰文', /[\u0e00-\u0e7f]/],
  ['日文假名', /[\u3040-\u30ff]/],
  ['谚文', /[\uac00-\ud7af]/],
];

const allow = ALLOW[loc];
if (!allow) {
  console.error('未知语种', loc);
  process.exit(1);
}

const hits = [];
function scan(label, text) {
  for (const [name, re] of SUSPECT) {
    if (re.source === allow.source) continue;
    if (re.test(text)) hits.push([label, name, text.slice(0, 70)]);
  }
  // 拉丁系语种里出现成串拉丁词是正常的；非拉丁语种里出现 >=3 个连续拉丁字母才可疑
  if (!allow.test('a')) {
    const m = text.match(/[A-Za-z]{3,}/g);
    if (m) hits.push([label, '拉丁词', m.slice(0, 4).join(',') + ' … ' + text.slice(0, 60)]);
  }
}

if (workOnly) {
  const dir = '.i18n-work';
  for (const f of fs.readdirSync(dir).filter((f) => f.startsWith(loc + '.') && /\.tr\d*\.txt$/.test(f))) {
    for (const line of fs.readFileSync(path.join(dir, f), 'utf8').split('\n')) {
      if (!line.trim()) continue;
      const i = line.indexOf('|');
      scan(f + '#' + line.slice(0, i), line.slice(i + 1));
    }
  }
} else {
  const m = JSON.parse(fs.readFileSync('messages/' + loc + '.json', 'utf8'));
  for (const [k, v] of Object.entries(m)) {
    if (typeof v === 'string' && /[A-Za-z\u0400-\u04ff]/.test(v)) scan(k, v);
  }
}

if (!hits.length) {
  console.log(`✓ ${loc} 无跨文字系统污染`);
} else {
  console.log(`! ${loc} 可疑 ${hits.length} 处：`);
  for (const h of hits.slice(0, 40)) console.log('  ', h[0], '|', h[1], '|', h[2]);
}
