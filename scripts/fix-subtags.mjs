// scripts/fix-subtags.mjs
// 二级标签（tags.sub）地理常识纠错 —— 一次性修正 + 可复用的规则校验
//
// 背景：批量生成时部分城市的 sub 标签与真实地理/气候不符
//   （如 阿勒泰 被标 rainforest、阳朔 被标 coast、张家界 被标 karst）。
//
// 用法：
//   node scripts/fix-subtags.mjs          仅打印将要做的修改（dry-run）
//   node scripts/fix-subtags.mjs --write  真正写入
//
// 注意：后 40 城的 sub 标签定义在 scripts/gen-extra-cities.mjs 的 CITIES 元组里，
// 改完必须重跑 `node scripts/gen-extra-cities.mjs` 才会落到 data/cities-extra.js。

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const WRITE = process.argv.includes('--write');

/**
 * 城市 → { remove, add }
 * 依据：真实气候带 / 地貌类型 / 是否临海。
 */
const FIXES = {
  // ── 东北：有冰雪，但没有「雪山」 ──
  changchun: { remove: ['snow'], add: [], note: '温带季风，冬季冰雪而非雪山；冰雪体验用 cultural/museum 承载' },
  haerbin: { remove: ['snow'], add: [], note: '冰雪大世界属冰雪艺术，非雪山' },

  // ── 华东：喀斯特误标 ──
  wuyishan: { remove: ['karst'], add: [], note: '武夷山是丹霞地貌，非喀斯特' },

  // ── 华中：内陆却标海滨；地貌误标 ──
  zhangjiajie: { remove: ['karst'], add: [], note: '石英砂岩峰林地貌，非喀斯特' },
  yichang: { remove: ['coast'], add: [], note: '长江沿岸内陆城市，无海岸线' },
  shennongjia: { remove: ['rainforest', 'snow'], add: [], note: '北亚热带常绿落叶阔叶混交林；神农顶 3106m 不构成雪山' },
  chenzhou: { remove: ['coast'], add: [], note: '湘南内陆（东江湖），无海岸线' },
  yueyang: { remove: ['coast'], add: [], note: '洞庭湖畔内陆，湖泊不等于海滨' },

  // ── 华南：喀斯特区但误标海滨 ──
  yangshuo: { remove: ['coast'], add: [], note: '漓江内陆，喀斯特峰林区，无海岸线' },
  shaoguan: { remove: ['karst'], add: [], note: '丹霞山是丹霞地貌的命名地，非喀斯特' },

  // ── 西北：雨林/喀斯特误标 ──
  zhangye: { remove: ['karst'], add: [], note: '七彩丹霞属丹霞地貌，非喀斯特' },
  altay: { remove: ['rainforest'], add: [], note: '温带大陆性气候，高山草原+针叶林；用户反馈的原始问题' },
  tengchong: { remove: ['rainforest'], add: [], note: '亚热带高原季风，常绿阔叶林；非热带雨林' },

  // ── 补齐合理缺失 ──
  guiyang: { remove: [], add: ['karst'], note: '贵州高原喀斯特核心区，此前漏标' },
  shigatse: { remove: [], add: ['snow'], note: '珠穆朗玛峰所在地区，此前漏标雪山' }
};

/** 改 routes.js（原始 60 城）：在 id 块内替换 sub: [...] */
function fixRoutesJs(src) {
  let out = src;
  const changed = [];

  for (const [id, fix] of Object.entries(FIXES)) {
    // 定位 `id: '<id>',` 起始的块
    const startRe = new RegExp(`\\n    id: '${id}',`);
    const m = startRe.exec(out);
    if (!m) continue;

    const start = m.index;
    const nextIdx = out.indexOf("\n    id: '", start + 1);
    const end = nextIdx === -1 ? out.length : nextIdx;
    let block = out.slice(start, end);

    const subRe = /sub: \[([^\]]*)\]/;
    const sm = subRe.exec(block);
    if (!sm) continue;

    const before = sm[1]
      .split(',')
      .map((s) => s.trim().replace(/^['"]|['"]$/g, ''))
      .filter(Boolean);

    const after = applyFix(before, fix);
    if (sameArr(before, after)) continue;

    block = block.replace(subRe, `sub: [${after.map((s) => `'${s}'`).join(', ')}]`);
    out = out.slice(0, start) + block + out.slice(end);
    changed.push({ id, scope: 'routes.js', before, after });
  }
  return { out, changed };
}

/** 改 gen-extra-cities.mjs（后 40 城）：替换元组里的 sub 数组 */
function fixGenScript(src) {
  let out = src;
  const changed = [];

  for (const [id, fix] of Object.entries(FIXES)) {
    // 元组形如：['id', '中文', 'EN', 'region', 'level', ['main'], ['sub...'],  ← sub 在行尾
    // 用贪婪前缀 + 行尾锚点，确保匹配到「最后一组」数组；
    // 注意：分隔符 `, ` 必须留在捕获组内，否则重建行时会丢逗号
    const lineRe = new RegExp(`^(\\s*\\['${id}',[^\\n]*, )\\[([^\\]]*)\\](,?)$`, 'm');
    const m = lineRe.exec(out);
    if (!m) continue;

    const before = m[2]
      .split(',')
      .map((s) => s.trim().replace(/^['"]|['"]$/g, ''))
      .filter(Boolean);

    const after = applyFix(before, fix);
    if (sameArr(before, after)) continue;

    const line = `${m[1]}[${after.map((s) => `'${s}'`).join(', ')}]${m[3]}`;
    out = out.slice(0, m.index) + line + out.slice(m.index + m[0].length);
    changed.push({ id, scope: 'gen-extra-cities.mjs', before, after });
  }
  return { out, changed };
}

function applyFix(tags, fix) {
  let r = tags.filter((t) => !(fix.remove || []).includes(t));
  for (const t of fix.add || []) if (!r.includes(t)) r.push(t);
  return r;
}
function sameArr(a, b) {
  return a.length === b.length && a.every((v, i) => v === b[i]);
}

// ── 执行 ──
const routesPath = path.join(ROOT, 'data/routes.js');
const genPath = path.join(ROOT, 'scripts/gen-extra-cities.mjs');

const r1 = fixRoutesJs(fs.readFileSync(routesPath, 'utf8'));
const r2 = fixGenScript(fs.readFileSync(genPath, 'utf8'));

const all = [...r1.changed, ...r2.changed];
if (!all.length) {
  console.log('没有需要修改的标签（可能已修过）。');
} else {
  console.log(`共 ${all.length} 处修改：\n`);
  for (const c of all) {
    const removed = c.before.filter((t) => !c.after.includes(t));
    const added = c.after.filter((t) => !c.before.includes(t));
    const note = FIXES[c.id]?.note || '';
    console.log(`  ${c.id}  [${c.scope}]`);
    if (removed.length) console.log(`    - 删除: ${removed.join(', ')}`);
    if (added.length) console.log(`    + 新增: ${added.join(', ')}`);
    console.log(`    理由: ${note}`);
  }
}

if (WRITE) {
  if (r1.changed.length) fs.writeFileSync(routesPath, r1.out);
  if (r2.changed.length) fs.writeFileSync(genPath, r2.out);
  console.log('\n已写入。后 40 城需再跑：node scripts/gen-extra-cities.mjs');
} else {
  console.log('\n（dry-run，未写入。加 --write 执行）');
}
