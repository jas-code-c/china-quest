// scripts/check-itinerary-density.mjs —— 每日行程密度体检（防注水）
// 铁律：每一天至少 2 个「景点/文化/科技体验」+ 1 个美食；绝不允许只有吃饭没游览。
// 可选参数：城市 id 列表，只查这些城；不传则查全部 110 城。
//   node scripts/check-itinerary-density.mjs                 # 全量
//   node scripts/check-itinerary-density.mjs qiannan macau   # 指定
// 退出码：有注水天 = 1，全通过 = 0（可用于 CI）。

import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const { RAW_ROUTES } = require('../data/routes.js');
const zh = require('../messages/zh.json');

const VIEW = new Set(['attractions', 'culture', 'tech']);
const SLOT = ['morning', 'noon', 'afternoon', 'evening'];
const SLOT_ZH = { morning: '上午', noon: '中午', afternoon: '下午', evening: '晚上' };

const filter = process.argv.slice(2).filter(Boolean);
const ids = filter.length ? filter : [...new Set(RAW_ROUTES.filter((r) => Array.isArray(r.items)).map((r) => r.id))];
const missing = ids.filter((id) => !RAW_ROUTES.some((r) => r.id === id));
if (missing.length) { console.error('未知城市:', missing.join(',')); process.exit(2); }

let badDays = 0;
let badCities = 0;
for (const id of ids) {
  const r = RAW_ROUTES.find((x) => x.id === id);
  const city = zh[`route_${id}_city`] || id;
  let cityBad = false;
  console.log(`\n=== ${city} (${id}) · ${r.days} 天 ===`);
  for (let d = 1; d <= r.days; d++) {
    const its = r.items.filter((it) => it.day === d).sort((a, b) => SLOT.indexOf(a.slot) - SLOT.indexOf(b.slot));
    const view = its.filter((it) => VIEW.has(it.type));
    const food = its.filter((it) => it.type === 'food');
    const shop = its.filter((it) => it.type === 'shopping');
    const bad = view.length < 2 || food.length < 1;
    if (bad) { cityBad = true; badDays++; }
    const detail = its.map((it) => `${SLOT_ZH[it.slot]}:${zh[it.key] || it.key}`).join(' / ');
    console.log(`  D${d} ${bad ? '❌' : '✅'} 景点/文化=${view.length} 美食=${food.length} 购物=${shop.length} | ${detail}`);
  }
  if (cityBad) badCities++;
}
console.log(`\n──────── 体检结果 ────────`);
console.log(`检查 ${ids.length} 城 · 注水天 ${badDays} · 有问题城市 ${badCities}`);
if (badDays === 0) console.log('✅ 全部通过：每天 ≥2 景点/文化 + ≥1 美食');
else console.log('❌ 存在注水天，请修正 ITINERARY_OVERRIDE 或补充真实景点条目');
process.exit(badDays === 0 ? 0 : 1);
