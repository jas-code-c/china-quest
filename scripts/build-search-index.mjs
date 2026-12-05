// scripts/build-search-index.mjs —— 生成 public/search-index.json（全局 POI/城市搜索索引）
//
// 数据源：data/routes.js 的 getItemIndex() + utils/i18n.js 的中英词库。
// 拼音在构建期用 pinyin-pro 从中文名生成，运行时零成本；Fuse.js 在浏览器端加载索引做模糊匹配。
// 只收录可规划路线（排除 route_2~6 旧样板），索引体积控制在 ~300KB。

import { createRequire } from 'node:module';
import { writeFileSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { pinyin } from 'pinyin-pro';

const require = createRequire(import.meta.url);
const routes = require('../data/routes.js');
const i18n = require('../utils/i18n.js');

const py = (zh) => {
  // 只保留汉字再转拼音：名称里的「（紫禁城）」等括号会被 pinyin-pro 原样吐出，
  // 混进索引后既占体积又会干扰 Fuse 的模糊匹配。
  const hanOnly = String(zh || '').replace(/[^\u4e00-\u9fa5]/g, '');
  const arr = pinyin(hanOnly, { toneType: 'none', type: 'array' });
  return arr.join(' ');
};

const plannable = new Set(routes.getPlannableRoutes().map((r) => r.id));
const itemIndex = routes.getItemIndex();
const entries = [];
const seen = new Set();

for (const [key, meta] of Object.entries(itemIndex)) {
  if (!plannable.has(meta.routeId) || seen.has(key)) continue;
  seen.add(key);

  const zhRoute = routes.getRouteById(meta.routeId, 'zh', []);
  const enRoute = routes.getRouteById(meta.routeId, 'en', []);
  if (!zhRoute || !enRoute) continue;

  const zh = String(i18n.t('zh', key) || '');
  const en = String(i18n.t('en', key) || '');
  if (!zh || zh === key) continue;

  entries.push({
    kind: 'poi',
    id: key,
    cityId: zhRoute.cityId || meta.routeId,
    cz: zhRoute.city || '',
    ce: enRoute.city || '',
    cp: py(zhRoute.city || ''),
    zh,
    en,
    py: py(zh),
    // 无空格拼音：用户手输 "gugong" 而不是 "gu gong" 时也要命中
    pyc: py(zh).replace(/\s+/g, ''),
    type: meta.type || '',
    group: meta.group || '',
    day: meta.day || 1
  });
}

const cityIds = Array.from(
  new Set(routes.getPlannableRoutes().map((r) => r.cityId || r.id))
);
for (const cityId of cityIds) {
  const routeId = routes.getPlannableRoutes().find((r) => (r.cityId || r.id) === cityId)?.id;
  if (!routeId) continue;
  const zhRoute = routes.getRouteById(routeId, 'zh', []);
  const enRoute = routes.getRouteById(routeId, 'en', []);
  if (!zhRoute || !enRoute) continue;
  const zh = zhRoute.city || '';
  const en = enRoute.city || '';
  entries.push({
    kind: 'city',
    id: cityId,
    cityId,
    cz: zh,
    ce: en,
    cp: py(zh),
    zh: zhRoute.name || zh,
    en: enRoute.name || en,
    py: py(zhRoute.name || zh),
    pyc: py(zhRoute.name || zh).replace(/\s+/g, ''),
    type: 'city',
    group: '',
    day: 0
  });
}

mkdirSync(join(process.cwd(), 'public'), { recursive: true });
const out = join(process.cwd(), 'public', 'search-index.json');
writeFileSync(out, JSON.stringify({ generatedAt: new Date().toISOString(), entries }));
console.log(`[search-index] ${entries.length} entries (${entries.filter((e) => e.kind === 'poi').length} POI / ${entries.filter((e) => e.kind === 'city').length} cities) -> public/search-index.json`);
