// scripts/seed-npc-leaderboard.mjs
//
// 一次性注入 50 个冷启动 NPC 到匿名排行榜（替换旧 NPC，重复运行不会叠加）。
// 安全红线：绝不生成 EXCLUDED_NAMES 里的名字（真实用户的昵称/系统代号）。
// 用法：
//   APP_URL=http://127.0.0.1:3000 npm run seed:npc
//   APP_URL=https://www.joinchinaquest.com npm run seed:npc

// ⚠️ 真实用户 / 朋友账号，禁止作为 NPC 名字生成
const EXCLUDED_NAMES = new Set(['Traveler_3296', 'JJ']);
// JJ 是真实用户的名字，NPC 命名池里永远不能有它
// 过度拼凑的地名风也彻底移除
const FORBIDDEN_PATTERNS = [/TokyoToBeijing/, /Seoul2Shanghai/, /To.*(Beijing|Shanghai)/];

// 极真实的网友风格：常见英文名 30% / 系统代号 20% / 极简拼音 20% / 短搞怪 20% / 常规数字 10%
const COMMON = [
  'David', 'Alice', 'Emily_R', 'Jason', 'Sam',
  'Olivia', 'Ethan', 'Sophia', 'Lucas', 'Mia_R',
  'Noah', 'Emma_W', 'Leo_P', 'Ava', 'Daniel'
];
const SYSTEM = [
  'Traveler_1024', 'Traveler_8820', 'Traveler_7411', 'Traveler_2048', 'Traveler_5173',
  'Traveler_6606', 'Traveler_7788', 'Traveler_1357', 'Guest_7391', 'Guest_2046'
];
const SHORT_PINYIN = ['CC', 'Tom', 'Wei', 'Lin', 'Kai', 'Amy', 'Ben', 'Zoe', 'Max', 'Ivy'];
const QUIRKY = [
  'LostInHutongs', 'PandaFueled', 'SpicyNoodle', 'WanderingSocks', 'SleepyExplorer',
  'NoodleNavigator', 'BackpackChaos', 'ChiliAddict', 'SnackNomad', 'HostelGhost'
];
const NUMBER = ['Alex_99', 'Wanderlust_23', 'Emma_07', 'Leo_42', 'Nina_88'];

// 五类交错，前 10 名就能看到普通社区那种杂乱但自然的风格
const POOLS = [
  [...COMMON],
  [...SYSTEM],
  [...SHORT_PINYIN],
  [...QUIRKY],
  [...NUMBER]
];
const NAMES = [];
while (NAMES.length < 50) {
  for (const pool of POOLS) {
    if (pool.length) NAMES.push(pool.shift());
  }
}

const filtered = NAMES.filter((n) => !EXCLUDED_NAMES.has(n));
if (filtered.length !== 50) throw new Error(`NPC 名单应为 50 个，实际 ${filtered.length}`);
if (new Set(filtered).size !== 50) throw new Error('NPC 名单出现重复名字');
if (filtered.includes('Traveler_3296')) throw new Error('安全红线：禁止生成 Traveler_3296');
if (filtered.some((n) => FORBIDDEN_PATTERNS.some((re) => re.test(n)))) {
  throw new Error('命名风格红线：禁止生成地名拼接风昵称');
}

// 偏科原型：每个 NPC 按序分配一种，切换榜单时前列会明显换人
const ARCHETYPES = [
  { name: 'balanced', w: { cities: 0.32, attractions: 0.24, food: 0.18, culture: 0.26 } },
  { name: 'foodie', w: { cities: 0.08, attractions: 0.08, food: 0.72, culture: 0.12 } },
  { name: 'culture', w: { cities: 0.10, attractions: 0.08, food: 0.14, culture: 0.68 } },
  { name: 'cities', w: { cities: 0.62, attractions: 0.16, food: 0.10, culture: 0.12 } },
  { name: 'attractions', w: { cities: 0.12, attractions: 0.62, food: 0.12, culture: 0.14 } }
];

/** 生成满足 总分 = cities*3 + attractions + food*1.5 + culture*2 的偏科维度 */
function countsFor(score, i) {
  const w = ARCHETYPES[i % ARCHETYPES.length].w;
  // food 保持偶数，保证总分是整数
  let food = Math.max(2, Math.round((score * w.food) / 1.5 / 2) * 2);
  let remaining = score - food * 1.5;
  const norm = w.cities + w.attractions + w.culture;
  let cities = Math.max(0, Math.floor((remaining * w.cities) / (3 * norm)));
  let culture = Math.max(0, Math.floor((remaining * w.culture) / (2 * norm)));
  let attractions = Math.round(remaining - cities * 3 - culture * 2);
  while (attractions < 0 && cities > 0) {
    cities -= 1;
    attractions += 3;
  }
  while (attractions < 0 && culture > 0) {
    culture -= 1;
    attractions += 2;
  }
  return { cities, attractions, food, culture };
}

const slug = (name) => name.toLowerCase().replace(/[^a-z0-9]+/g, '_');
const DAY = 24 * 60 * 60 * 1000;
const now = Date.now();

// 不规则分数阶梯：587 → 542 → … → 15，避免 600 整分与等差递减的机器感
const rawGaps = Array.from({ length: 48 }, (_, i) => 4 + ((i * 13) % 19) + (i % 7 === 0 ? 11 : 0));
const targetGapSum = 542 - 15;
const rawGapSum = rawGaps.reduce((a, b) => a + b, 0);
const gaps = rawGaps.map((g) => Math.max(1, Math.round((g * targetGapSum) / rawGapSum)));
gaps[gaps.length - 1] += targetGapSum - gaps.reduce((a, b) => a + b, 0);
const SCORES = [587];
let cursor = 587;
for (const gap of [45, ...gaps]) {
  cursor -= gap;
  SCORES.push(cursor);
}
if (SCORES.length !== 50 || SCORES[1] !== 542 || SCORES[SCORES.length - 1] !== 15) {
  throw new Error('NPC 分数阶梯生成异常');
}

const items = filtered.map((name, i) => {
  const score = SCORES[i];
  return {
    uuid: `npc_${slug(name)}`,
    nickname: name,
    score,
    counts: countsFor(score, i),
    isNpc: true,
    isAnon: true,
    updatedAt: now - (1 + ((i * 7) % 30)) * DAY
  };
});

// 自检：维度分必须严格等于总分，避免排行榜各维度算分对不上
for (const it of items) {
  const c = it.counts;
  const derived = c.cities * 3 + c.attractions + c.food * 1.5 + c.culture * 2;
  if (derived !== it.score) {
    throw new Error(`${it.nickname} 维度分不等于总分：${derived} != ${it.score}`);
  }
}

const appUrl = (process.env.APP_URL || 'http://127.0.0.1:3000').replace(/\/$/, '');
const res = await fetch(`${appUrl}/api/leaderboard/seed-npc`, {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ items, replace: true })
});
const out = await res.json().catch(() => ({}));
if (!res.ok || !out.ok) {
  console.error('NPC 注入失败：', out);
  process.exit(1);
}
console.log(`NPC 注入完成：本次新增 ${out.inserted}，当前共 ${out.total} 个。`);
