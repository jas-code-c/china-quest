#!/usr/bin/env node
// scripts/check-coffee.mjs —— 咖啡馆维度数据自检（离线，纯本地）
// 校验：数据结构完整性 / 坐标范围 / 高德 URL 规则 / i18n 17 语齐全 / 不污染打卡分母
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const require = createRequire(import.meta.url);
const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = join(__dirname, '..');

const coffee = require(join(ROOT, 'data/coffee-shops.js'));
const routes = require(join(ROOT, 'data/routes.js'));
const cities = require(join(ROOT, 'data/cities.js'));

const LOCALES = ['en', 'zh', 'ja', 'ko', 'fr', 'de', 'es', 'ru', 'ar', 'pt', 'it', 'th', 'vi', 'id', 'ms', 'tr', 'nl'];
const CITY_IDS = new Set(cities.CITIES.map((c) => c.cityId));
const errors = [];

// 1. COFFEE_SHOPS 结构 + 坐标范围 + cityId 合法
const cityIds = Object.keys(coffee.COFFEE_SHOPS);
if (cityIds.length < 15) errors.push(`热门城市数不足: ${cityIds.length}`);
const seenKeys = new Set();
for (const cityId of cityIds) {
  if (!CITY_IDS.has(cityId)) errors.push(`未知 cityId: ${cityId}`);
  const list = coffee.COFFEE_SHOPS[cityId];
  if (!Array.isArray(list) || list.length < 1) errors.push(`${cityId} 无咖啡馆`);
  for (const s of list) {
    for (const f of ['key', 'nameZh', 'nameEn', 'descZh', 'descEn', 'lng', 'lat']) {
      if (s[f] === undefined || s[f] === null || s[f] === '') errors.push(`${cityId}.${s.key} 缺字段 ${f}`);
    }
    if (seenKeys.has(s.key)) errors.push(`重复 key: ${s.key}`);
    seenKeys.add(s.key);
    if (!Number.isFinite(s.lat) || s.lat < 18 || s.lat > 54) errors.push(`${s.key} 纬度越界: ${s.lat}`);
    if (!Number.isFinite(s.lng) || s.lng < 73 || s.lng > 135) errors.push(`${s.key} 经度越界: ${s.lng}`);
  }
}

// 2. 高德 URL 规则：position=经度,纬度 / name URL 编码 / src=chinaquest
const sample = coffee.coffeeShopsOf('shanghai', 'en')[0];
const u = new URL(sample.amapUrl);
if (u.hostname !== 'uri.amap.com' || u.pathname !== '/marker') errors.push(`高德 host/path 错: ${sample.amapUrl}`);
const pos = u.searchParams.get('position');
if (!pos || !/^\d+(\.\d+)?,\d+(\.\d+)?$/.test(pos)) errors.push(`position 格式错: ${pos}`);
else {
  const [lng, lat] = pos.split(',').map(Number);
  if (lng !== sample.lng || lat !== sample.lat) errors.push(`经纬度顺序错: 期望 ${sample.lng},${sample.lat} 实得 ${pos}`);
}
if (decodeURIComponent(u.searchParams.get('name') || '') !== sample.nameZh) errors.push('name 解码后不等于中文名');
if (u.searchParams.get('src') !== 'chinaquest') errors.push('src 不是 chinaquest');
if (sample.amapUrl.includes(sample.nameZh)) errors.push('name 未做 URL 编码');

// 3. i18n 17 语齐全 + 非中日语种无 CJK 汉字
const CJK = /[\u4e00-\u9fff]/;
for (const loc of LOCALES) {
  const obj = JSON.parse(readFileSync(join(ROOT, 'messages', `${loc}.json`), 'utf8'));
  for (const key of ['type_coffee', 'view_on_amap', 'coffee_answer', 'coffee_icon_alt', 'guide_step1_tag3', 'hiw_m1_coffee']) {
    if (typeof obj[key] !== 'string' || !obj[key]) errors.push(`${loc}.${key} 缺失`);
    else if (loc !== 'zh' && loc !== 'ja' && CJK.test(obj[key])) errors.push(`${loc}.${key} 含中文汉字`);
  }
}

// 4. buildRoute 挂载且不污染打卡分母：同一城市 total 与未挂载时一致（groups 不含 coffee item）
for (const cityId of cityIds) {
  const r = routes.getRouteById(cityId, 'en');
  if (!r) { errors.push(`route 不存在: ${cityId}`); continue; }
  if (!Array.isArray(r.coffeeSpots)) errors.push(`${cityId} 未挂载 coffeeSpots`);
  if (r.groups.some((g) => g.type === 'coffee')) errors.push(`${cityId} 打卡分组混入 coffee（污染分母）`);
  if (r.total !== r.groups.reduce((n, g) => n + g.items.length, 0)) {
    errors.push(`${cityId} total 与分组条目数不一致: ${r.total}`);
  }
}

if (errors.length) {
  console.error('FAIL:\n' + errors.map((e) => '  - ' + e).join('\n'));
  process.exit(1);
}
console.log(`PASS: ${cityIds.length} 城 / ${seenKeys.size} 家咖啡馆 / ${LOCALES.length} 语 i18n / 高德 URL 规则 / 打卡分母隔离`);
