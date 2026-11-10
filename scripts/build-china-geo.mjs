// scripts/build-china-geo.mjs
// 把 DataV.GeoAtlas 的全国省级边界（582KB / 25240 点）精简为项目可用的轻量版。
//
// 处理：
//   1) 只保留 adcode + name + geometry（丢掉 center/centroid/childrenNum/acroutes 等冗余字段）
//   2) Douglas-Peucker 抽稀（容差 0.015°，约 1.5km；中国全域在 ~1000px 宽下 1px ≈ 0.06°，肉眼无损）
//   3) 坐标保留 2 位小数（0.01° ≈ 1.1km，仍远高于显示精度）
//   4) 保留「九段线」(adcode 100000_JD) —— 领土完整性要求，不可删
//
// 用法：node scripts/build-china-geo.mjs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const SRC = process.argv[2] || '/tmp/tr/china.json';
const OUT = path.join(ROOT, 'data', 'china-provinces.json');

const TOLERANCE = 0.025; // 抽稀容差（度）
// 小岛过滤：面积小于该值（平方度）且不是本省最大面的，直接丢弃
// 澳门总面积约 0.03 平方度，所以阈值不能高于它
const MIN_ISLAND_AREA = 0.012;

/** 点到线段距离的平方 */
function segDistSq(p, a, b) {
  let x = a[0];
  let y = a[1];
  let dx = b[0] - x;
  let dy = b[1] - y;
  if (dx !== 0 || dy !== 0) {
    const t = ((p[0] - x) * dx + (p[1] - y) * dy) / (dx * dx + dy * dy);
    if (t > 1) {
      x = b[0];
      y = b[1];
    } else if (t > 0) {
      x += dx * t;
      y += dy * t;
    }
  }
  dx = p[0] - x;
  dy = p[1] - y;
  return dx * dx + dy * dy;
}

/** Douglas-Peucker（迭代实现，避免深递归爆栈） */
function simplify(points, tolerance) {
  if (points.length <= 4) return points;
  const sqTol = tolerance * tolerance;
  const keep = new Uint8Array(points.length);
  keep[0] = 1;
  keep[points.length - 1] = 1;

  const stack = [[0, points.length - 1]];
  while (stack.length) {
    const [first, last] = stack.pop();
    let maxDist = 0;
    let index = -1;
    for (let i = first + 1; i < last; i++) {
      const d = segDistSq(points[i], points[first], points[last]);
      if (d > maxDist) {
        maxDist = d;
        index = i;
      }
    }
    if (maxDist > sqTol && index !== -1) {
      keep[index] = 1;
      stack.push([first, index], [index, last]);
    }
  }

  const out = [];
  for (let i = 0; i < points.length; i++) if (keep[i]) out.push(points[i]);
  return out;
}

const round2 = (v) => Math.round(v * 100) / 100;

function processRing(ring) {
  const simplified = simplify(ring, TOLERANCE);
  const rounded = simplified.map((p) => [round2(p[0]), round2(p[1])]);
  // 去重相邻重复点
  const dedup = [];
  for (const p of rounded) {
    const prev = dedup[dedup.length - 1];
    if (!prev || prev[0] !== p[0] || prev[1] !== p[1]) dedup.push(p);
  }
  // 保证闭合（首尾相同）
  if (dedup.length >= 3) {
    const first = dedup[0];
    const last = dedup[dedup.length - 1];
    if (first[0] !== last[0] || first[1] !== last[1]) dedup.push([first[0], first[1]]);
  }
  return dedup;
}


/** 多边形环面积（shoelace，单位平方度，仅用于相对比较） */
function ringArea(ring) {
  let a = 0;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    a += (ring[j][0] + ring[i][0]) * (ring[j][1] - ring[i][1]);
  }
  return Math.abs(a / 2);
}

/** 过滤掉过小的岛屿面（保留每省最大的那块） */
function filterSmallPolys(polys) {
  if (polys.length <= 1) return polys;
  const scored = polys
    .map((poly) => ({ poly, area: ringArea(poly[0]) }))
    .sort((a, b) => b.area - a.area);
  const kept = scored.filter((s, i) => i === 0 || s.area >= MIN_ISLAND_AREA);
  return kept.map((s) => s.poly);
}

function processGeometry(geom) {
  if (!geom) return null;
  if (geom.type === 'Polygon') {
    const rings = geom.coordinates.map(processRing).filter((r) => r.length >= 4);
    return rings.length ? { type: 'Polygon', coordinates: rings } : null;
  }
  if (geom.type === 'MultiPolygon') {
    const polys = filterSmallPolys(
      geom.coordinates
        .map((poly) => poly.map(processRing).filter((r) => r.length >= 4))
        .filter((poly) => poly.length > 0)
    );
    return polys.length ? { type: 'MultiPolygon', coordinates: polys } : null;
  }
  return null;
}

const src = JSON.parse(fs.readFileSync(SRC, 'utf8'));
const features = [];

let beforePts = 0;
let afterPts = 0;
const count = (c) => (typeof c[0] === 'number' ? 1 : c.reduce((a, b) => a + count(b), 0));

for (const f of src.features) {
  const adcode = String(f.properties.adcode ?? '');
  const name = String(f.properties.name ?? '');
  const isNineDash = adcode === '100000_JD' || (!name && adcode.endsWith('_JD'));
  // 跳过无名称且非九段线的空要素
  if (!name && !isNineDash) continue;

  beforePts += count(f.geometry.coordinates);
  const geom = processGeometry(f.geometry);
  if (!geom) continue;
  afterPts += count(geom.coordinates);

  features.push({
    type: 'Feature',
    properties: {
      adcode,
      name,
      // 九段线单独标记，渲染时只描边不填充、不可点击
      nineDash: isNineDash || undefined
    },
    geometry: geom
  });
}

const out = { type: 'FeatureCollection', features };
const json = JSON.stringify(out);
fs.writeFileSync(OUT, json, 'utf8');

const provinces = features.filter((f) => !f.properties.nineDash);
console.log('省级行政区:', provinces.length, '（含港澳台）');
console.log('九段线要素:', features.length - provinces.length);
console.log('坐标点:', beforePts, '→', afterPts, `（减少 ${Math.round((1 - afterPts / beforePts) * 100)}%）`);
console.log('文件:', OUT);
console.log('体积:', (json.length / 1024).toFixed(1), 'KB');
