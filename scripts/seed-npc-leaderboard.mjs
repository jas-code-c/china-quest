// scripts/seed-npc-leaderboard.mjs
//
// 一次性注入 50 个冷启动 NPC 到匿名排行榜（幂等，重复运行不会重复插入）。
// 用法：
//   APP_URL=http://127.0.0.1:3000 npm run seed:npc
//   APP_URL=https://www.joinchinaquest.com npm run seed:npc

const NAMES = [
  'Alex_M', 'Sofia_G', 'Kenji_T', 'Emma_L', 'Lucas_B',
  'Olivia_R', 'Noah_K', 'Yuki_S', 'Mia_C', 'Ethan_W',
  'Ava_P', 'Leo_H', 'Isabella_D', 'Mason_F', 'Haruto_N',
  'Chloe_V', 'James_P', 'Amelia_S', 'Liam_O', 'Sakura_K',
  'Benjamin_J', 'Charlotte_M', 'Daniel_L', 'Grace_Y', 'Henry_A',
  'Zoe_F', 'Samuel_I', 'Lily_N', 'Jack_D', 'Nora_E',
  'Ryan_C', 'Hana_T', 'Owen_B', 'Ella_V', 'Brandon_R',
  'Aiko_M', 'Caleb_W', 'Scarlett_H', 'Nathan_G', 'Ren_K',
  'Victoria_A', 'Aaron_S', 'Julia_P', 'Taylor_L', 'Mika_Y',
  'Jeffrey_B', 'Sophie_J', 'Kevin_M', 'Anna_Z', 'Dylan_F'
];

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
  body: JSON.stringify({ items })
});
const out = await res.json().catch(() => ({}));
if (!res.ok || !out.ok) {
  console.error('NPC 注入失败：', out);
  process.exit(1);
}
console.log(`NPC 注入完成：本次新增 ${out.inserted}，当前共 ${out.total} 个。`);
