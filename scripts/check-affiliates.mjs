#!/usr/bin/env node
// scripts/check-affiliates.mjs —— 航班/高铁联盟链接自检（离线，纯本地）
// 校验多机场城市级代码、周边机场、无机场城市枢纽、未知城市降级、高铁双站。
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import ts from 'typescript';
import { createRequire } from 'node:module';
import Module from 'node:module';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const require = createRequire(import.meta.url);
const src = fs.readFileSync(path.join(ROOT, 'lib/affiliates.ts'), 'utf8');
const js = ts.transpileModule(src, {
  compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 }
}).outputText;

const m = new Module('affiliates', null);
m.filename = path.join(ROOT, 'package.json');
m.paths = Module._nodeModulePaths(ROOT);
const origRequire = m.require.bind(m);
m.require = (id) => {
  if (id.includes('trip-city-ids')) return require(path.join(ROOT, 'data/trip-city-ids.js'));
  if (id.includes('city-travel-info')) return require(path.join(ROOT, 'data/city-travel-info.js'));
  return origRequire(id);
};
m._compile(js, m.filename);
const { getFlightUrl, getTrainUrl } = m.exports;

const errors = [];
const check = (label, got, want) => {
  if (got !== want) errors.push(`${label}\n    期望 ${want}\n    实得 ${got}`);
};

// 1. 多机场城市用 IATA 城市码（覆盖全部机场），不是单一机场码
check('北京城市级', getFlightUrl('Beijing'), 'https://www.trip.com/flights/to-beijing/airfares-bjs');
check('上海城市级', getFlightUrl('Shanghai'), 'https://www.trip.com/flights/to-shanghai/airfares-sha');
check('成都城市级', getFlightUrl('Chengdu'), 'https://www.trip.com/flights/to-chengdu/airfares-ctu');

// 2. 近邻城市只用本城主码（Trip.com 不支持 acity 多机场逗号，周边由其原生模块推荐）
check('大理主码', getFlightUrl('Dali'), 'https://www.trip.com/flights?acity=DLU');
check('丽江主码', getFlightUrl('Lijiang'), 'https://www.trip.com/flights?acity=LJG');

// 3. 无机场城市落到最近枢纽单码
check('苏州→上海枢纽', getFlightUrl('Suzhou'), 'https://www.trip.com/flights?acity=SHA');

// 4. 普通城市城市码
check('昆明', getFlightUrl('Kunming'), 'https://www.trip.com/flights?acity=KMG');
check('潍坊', getFlightUrl('Weifang'), 'https://www.trip.com/flights?acity=WEF');
check('宜宾', getFlightUrl('Yibin'), 'https://www.trip.com/flights?acity=YBP');

// 5. 未知城市优雅降级到航班首页（绝不 404 / 不臆造参数）
check('未知城市降级', getFlightUrl('NotARealCityXYZ'), 'https://www.trip.com/flights/');
check('空值降级', getFlightUrl(''), 'https://www.trip.com/flights/');

// 6. 高铁：到达站 + 可选出发站，英文/拼音
check('高铁到达站', getTrainUrl("Xi'an"),
  "https://www.trip.com/trains/china/list?arrivalStation=Xi'an&displayArrivalStation=Xi'an");
check('高铁城际双站', getTrainUrl("Xi'an", 'Beijing'),
  "https://www.trip.com/trains/china/list?arrivalStation=Xi'an&displayArrivalStation=Xi'an&departureStation=Beijing&displayDepartureStation=Beijing");

// 7. 所有航班链接必须以有效 https trip.com URL 开头（无相对/畸形）
for (const c of ['Beijing','Shanghai','Chengdu','Dali','Lijiang','Kunming','Weifang','Yibin','NotARealCityXYZ']) {
  const u = getFlightUrl(c);
  if (!/^https:\/\/www\.trip\.com\/flights/.test(u)) errors.push(`${c} 链接畸形: ${u}`);
}

if (errors.length) {
  console.error('FAIL:\n  ' + errors.join('\n  '));
  process.exit(1);
}
console.log('PASS: 多机场城市级代码 / 近邻城市单主码 / 无机场枢纽单码 / 未知城市降级 / 高铁双站 / URL合法性(无逗号多机场)');
