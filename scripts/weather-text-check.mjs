// scripts/weather-text-check.mjs —— 天气文案映射自检
// 1) 7 态各自映射到正确 key
// 2) 这 7 个 key 在 17 个 messages/*.json 里都存在且非空
// 3) 陌生 type 降级用接口原文（英文兜底）
// 用法：node scripts/weather-text-check.mjs
import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const out = mkdtempSync(join(tmpdir(), 'wt-check-'));

execFileSync(
  'npx',
  ['tsc', 'lib/weather-text.ts', '--outDir', out, '--module', 'commonjs', '--target', 'es2020', '--skipLibCheck'],
  { stdio: 'inherit' }
);

const { weatherLabelKey, weatherTextOf, WEATHER_TYPES } = require(join(out, 'weather-text.js'));

const EXPECT = {
  clear: 'weather_clear',
  cloudy: 'weather_cloudy',
  overcast: 'weather_overcast',
  rain: 'weather_rain',
  thunderstorm: 'weather_thunderstorm',
  snow: 'weather_snow',
  fog: 'weather_fog'
};

let fail = 0;
const bad = (msg) => {
  fail++;
  console.log('✗', msg);
};

// 1) 映射表
if (WEATHER_TYPES.length !== 7) bad(`7 态数量 = ${WEATHER_TYPES.length}`);
for (const [type, key] of Object.entries(EXPECT)) {
  const got = weatherLabelKey(type);
  if (got !== key) bad(`${type} → ${got}（应为 ${key}）`);
}

// 2) 17 个语言包都齐
const LOCALES = ['zh', 'en', 'ja', 'ko', 'fr', 'de', 'es', 'ru', 'ar', 'pt', 'it', 'th', 'vi', 'id', 'ms', 'tr', 'nl'];
for (const l of LOCALES) {
  const m = JSON.parse(readFileSync(`messages/${l}.json`, 'utf8'));
  for (const key of Object.values(EXPECT)) {
    if (!m[key] || !String(m[key]).trim()) bad(`${l}.json 缺 ${key}`);
  }
}

// 3) 兜底：陌生 type / 缺字段 → 原文
const echo = (k) => `<${k}>`;
if (weatherTextOf('clear', 'Sunny', echo) !== '<weather_clear>') bad('clear 未走语言包');
if (weatherTextOf('haze', 'Haze', echo) !== 'Haze') bad('陌生 type 未降级为 text');
if (weatherTextOf(undefined, 'Clear', echo) !== 'Clear') bad('缺 type 未降级为 text');
if (weatherTextOf('rain', undefined, echo) !== '<weather_rain>') bad('命中 7 态时不应依赖 text');

console.log(fail === 0 ? '✓ 天气文案映射全部通过（7 态 × 17 语种 + 兜底）' : `✗ ${fail} 项失败`);
process.exit(fail === 0 ? 0 : 1);
