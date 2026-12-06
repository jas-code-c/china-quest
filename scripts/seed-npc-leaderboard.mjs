// scripts/seed-npc-leaderboard.mjs
//
// 一次性注入 50 个冷启动 NPC 到匿名排行榜（替换旧 NPC，重复运行不会叠加）。
// 用法：
//   APP_URL=http://127.0.0.1:3000 npm run seed:npc
//   APP_URL=https://www.joinchinaquest.com npm run seed:npc

// 混合真实网友风格：30% 极简 / 20% 工整老派 / 30% 搞怪背包客 / 20% 数字地名
const SHORT = ['JJ', 'Tom', 'Lily', 'Mike', 'Sam', 'Chris', 'Amy', 'Ben', 'Zoe', 'Leo', 'Nina', 'Max', 'Ivy', 'Ryan', 'Kate'];
const CLASSIC = ['Alex_M', 'Sofia_G', 'David_H', 'Emma_W', 'Kenji_T', 'Olivia_R', 'Noah_K', 'Yuki_S', 'Mia_C', 'Ethan_W'];
const QUIRKY = [
  'WanderingSocks', 'LostInHutongs', 'PandaFueled', 'SpicyNoodleLover', 'DumplingDestroyer',
  'BackpackChaos', 'NoodleNavigator', 'SleepyExplorer', 'MaplessWanderer', 'ChiliAddict',
  'LostAndFound', 'TrainHopper', 'HostelGhost', 'SnackNomad', 'GreatWallGoblin'
];
const PLACE_NUMBER = [
  'Adventurer_42', 'Kai_the_Explorer', 'TokyoToBeijing', 'MiaOnTheMove', 'Seoul2Shanghai',
  'BorisInChina', 'Route66Dreamer', 'OsakaToXiAn', 'Nomad_77', 'ArcticToAsia'
];
// 交错风格，避免高分前 15 名全是极简名，看起来像真人社区大杂烩
const POOLS = [[...SHORT], [...CLASSIC], [...QUIRKY], [...PLACE_NUMBER]];
const NAMES = [];
while (NAMES.length < 50) {
  for (const pool of POOLS) {
    if (pool.length) NAMES.push(pool.shift());
  }
}

if (NAMES.length !== 50) throw new Error(`NPC 名单应为 50 个，实际 ${NAMES.length}`);

const slug = (name) => name.toLowerCase().replace(/[^a-z0-9]+/g, '_');
const DAY = 24 * 60 * 60 * 1000;
const now = Date.now();

const items = NAMES.map((name, i) => {
  const score = Math.round(1500 - (i * 1450) / (NAMES.length - 1));
  const ratio = score / 1500;
  return {
    uuid: `npc_${slug(name)}`,
    nickname: name,
    score,
    counts: {
      cities: Math.max(2, Math.round(ratio * 35)),
      attractions: Math.max(1, Math.round(ratio * 220)),
      food: Math.max(1, Math.round(ratio * 90)),
      culture: Math.max(1, Math.round(ratio * 130))
    },
    isNpc: true,
    isAnon: true,
    updatedAt: now - (1 + ((i * 7) % 30)) * DAY
  };
});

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
