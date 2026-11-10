// scripts/emit-city-images.mjs
// 读取 /tmp/final-city-images.json（cityId → url），生成 lib/city-images.ts。
import fs from 'node:fs';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const routes = require('../data/routes.js');

const MAP = JSON.parse(fs.readFileSync('/tmp/final-city-images.json', 'utf8'));
const allIds = routes.getAllRoutes('en', []).map((r) => r.cityId);
const missing = allIds.filter((id) => !MAP[id]);

const lines = allIds.map((id) => `  ${JSON.stringify(id)}: ${JSON.stringify(MAP[id])}`).join(',\n');

const file = `// lib/city-images.ts —— 城市专属地标封面
//
// 数据来源：Wikimedia Commons / Wikipedia（api.wikimedia.org 词条首图），
// 均已逐张肉眼核验并校验可访问（1280px 或 1920px 缩略图）。
// 图片加载失败时，CityCover 的 onError 会自动退回区域渐变，不会红屏/破图。
//
// 维护：新增城市 → 往 CITY_IMAGES 加一条（key 用 data 里的 cityId）。

export const CITY_IMAGES: Record<string, string> = {
${lines}
};

// 区域 → 两套深色渐变（[起点, 终点]），与小程序 --region-* 呼应
const REGION_GRADIENTS: Record<string, Array<[string, string]>> = {
  huabei: [
    ['#1f4a63', '#3c7fa3'],
    ['#26405a', '#4d6f8e']
  ],
  dongbei: [
    ['#233246', '#54789a'],
    ['#1d3b4d', '#5b7c99']
  ],
  huadong: [
    ['#123c5c', '#2B5B84'],
    ['#173f5f', '#356f9a']
  ],
  huazhong: [
    ['#17434a', '#2f7d88'],
    ['#1a4a4f', '#3b8a86']
  ],
  huanan: [
    ['#0f3f39', '#2F8F83'],
    ['#12463d', '#3aa08c']
  ],
  xinan: [
    ['#173a30', '#3E8E6E'],
    ['#1b4234', '#4b9a72']
  ],
  xibei: [
    ['#4a3517', '#9C7A3C'],
    ['#5a3f1c', '#b08a46']
  ]
};

function stableIndex(s: string, mod: number): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return (h >>> 0) % mod;
}

export function gradientOf(cityId: string, region?: string): string {
  const pal = REGION_GRADIENTS[region || 'huadong'] || REGION_GRADIENTS.huadong;
  const [a, b] = pal[stableIndex(cityId, pal.length)];
  return \`linear-gradient(135deg, \${a} 0%, \${b} 100%)\`;
}

export function imageOf(cityId: string): string | undefined {
  return CITY_IMAGES[cityId];
}

export interface Cover {
  photo?: string;
  gradient: string;
}

export function coverOf(route: { cityId: string; region?: string }): Cover {
  return {
    photo: imageOf(route.cityId),
    gradient: gradientOf(route.cityId, route.region)
  };
}
`;

fs.writeFileSync('lib/city-images.ts', file, 'utf8');
console.log('wrote lib/city-images.ts  total=' + allIds.length + '  mapped=' + (allIds.length - missing.length));
if (missing.length) console.log('MISSING: ' + missing.join(', '));
