// lib/anon-score-store.ts —— 匿名分数池（服务端）
//
// 生产：配置 CLOUDBASE_ANON_FN_URL（CloudBase HTTP 触发地址）后走云函数，
//       只存 uuid + bestScore + claimed，不存打卡明细。
// 本地未配置：用进程内 Map 兜底，方便开发与截图验证；重启即清空。

export interface AnonRankInfo {
  /** Top X%：ceil(rank / total * 100) */
  percentile: number;
  /** 击败 Y%：floor((total - rank) / total * 100) */
  beat: number;
  rank: number;
  total: number;
  score: number;
}

export interface PublicLeaderRow {
  uuid: string;
  openid: string;
  nickname: string;
  score: number;
  counts: { cities: number; attractions: number; food: number; culture: number };
  isNpc: boolean;
  isAnon: boolean;
  updatedAt: number;
}

interface AnonDoc {
  score: number;
  claimed: boolean;
  updatedAt: number;
  nickname?: string;
  counts?: PublicLeaderRow['counts'];
  is_npc?: boolean;
}

interface Store {
  anon: Map<string, AnonDoc>;
  users: Map<string, { score: number; updatedAt: number; nickname?: string; counts?: PublicLeaderRow['counts'] }>;
}

const g = globalThis as unknown as { __ttAnonScoreStore?: Store };
const store: Store =
  g.__ttAnonScoreStore ||
  (g.__ttAnonScoreStore = { anon: new Map(), users: new Map() });

const FN_URL = (process.env.CLOUDBASE_ANON_FN_URL || '').trim();

async function cloud(action: string, payload: Record<string, unknown>): Promise<any | null> {
  if (!FN_URL) return null;
  try {
    const res = await fetch(FN_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action, ...payload }),
      cache: 'no-store'
    });
    if (!res.ok) return null;
    return await res.json();
  } catch {
    return null;
  }
}

function rankInfo(score: number): AnonRankInfo {
  const scores = [...store.anon.values()]
    .filter((x) => !x.claimed && x.score > 0)
    .map((x) => x.score);
  scores.push(...[...store.users.values()].map((x) => x.score).filter((x) => x > 0));
  if (!scores.length) scores.push(0);
  const total = scores.length;
  const better = scores.filter((x) => x > score).length;
  const rank = better + 1;
  // Top X% = ceil(R/T*100)；击败 Y% = floor((T-R)/T*100)
  // 48/54 → Top 89% / 击败 11%。第 1 名强制 Top 1%，末名强制击败 0%。
  const percentile =
    rank <= 1 ? 1 : Math.max(1, Math.min(99, Math.ceil((rank / total) * 100)));
  const beat =
    rank >= total ? 0 : Math.max(0, Math.min(99, Math.floor(((total - rank) / total) * 100)));
  return { percentile, beat, rank, total, score };
}

export async function reportAnonymousScore(uuid: string, score: number): Promise<AnonRankInfo | null> {
  if (!uuid || !Number.isFinite(score) || score < 0) return null;
  const remote = await cloud('report', { uuid, score });
  if (remote) return remote as AnonRankInfo;
  const prev = store.anon.get(uuid);
  store.anon.set(uuid, {
    score: Math.max(prev?.score || 0, score),
    claimed: false,
    updatedAt: Date.now()
  });
  return rankInfo(score);
}

export async function getAnonymousRank(score: number): Promise<AnonRankInfo | null> {
  if (!Number.isFinite(score) || score < 0) return null;
  const remote = await cloud('percentile', { score });
  if (remote) return remote as AnonRankInfo;
  return rankInfo(score);
}

export async function claimAnonymousRank(
  uuid: string,
  userId: string
): Promise<AnonRankInfo | null> {
  if (!uuid || !userId) return null;
  const remote = await cloud('claim', { uuid, userId });
  if (remote) return remote as AnonRankInfo;
  const anon = store.anon.get(uuid);
  const prevUser = store.users.get(userId);
  const merged = Math.max(anon?.score || 0, prevUser?.score || 0);
  store.users.set(userId, { score: merged, updatedAt: Date.now() });
  if (anon) store.anon.set(uuid, { ...anon, claimed: true, updatedAt: Date.now() });
  return rankInfo(merged);
}

/** 公开榜单：未登录也能读到，只返回名字/分数/四维，不含邮箱等敏感信息 */
export async function fetchPublicLeaderboard(): Promise<{
  ok: boolean;
  rows: PublicLeaderRow[];
  total: number;
} | null> {
  const remote = await cloud('leaderboard', {});
  if (remote) return remote as { ok: boolean; rows: PublicLeaderRow[]; total: number };
  const rows: PublicLeaderRow[] = [];
  for (const [uuid, a] of store.anon) {
    if (a.claimed || a.score <= 0) continue;
    rows.push({
      uuid,
      openid: uuid,
      nickname: a.nickname || 'Anonymous Traveler',
      score: a.score,
      counts: a.counts || { cities: 0, attractions: 0, food: 0, culture: 0 },
      isNpc: !!a.is_npc,
      isAnon: true,
      updatedAt: a.updatedAt
    });
  }
  for (const [openid, u] of store.users) {
    if (u.score <= 0) continue;
    rows.push({
      uuid: '',
      openid,
      nickname: u.nickname || 'Traveler',
      score: u.score,
      counts: u.counts || { cities: 0, attractions: 0, food: 0, culture: 0 },
      isNpc: false,
      isAnon: false,
      updatedAt: u.updatedAt
    });
  }
  rows.sort((a, b) => b.score - a.score || b.updatedAt - a.updatedAt);
  return { ok: true, rows: rows.slice(0, 100), total: rows.length };
}

/** 一次性注入冷启动 NPC（幂等） */
export async function seedNpcRows(
  items: PublicLeaderRow[],
  replace = false
): Promise<{
  ok: boolean;
  inserted: number;
  total: number;
} | null> {
  const remote = await cloud('seedNpc', { items, replace });
  if (remote) return remote as { ok: boolean; inserted: number; total: number };
  if (replace) {
    for (const [key, doc] of store.anon) {
      if (doc.is_npc) store.anon.delete(key);
    }
  }
  let inserted = 0;
  for (const it of items) {
    if (store.anon.has(it.uuid)) continue;
    store.anon.set(it.uuid, {
      score: it.score,
      claimed: false,
      updatedAt: it.updatedAt,
      nickname: it.nickname,
      counts: it.counts,
      is_npc: true
    });
    inserted += 1;
  }
  const total = [...store.anon.values()].filter((x) => x.is_npc).length;
  return { ok: true, inserted, total };
}
