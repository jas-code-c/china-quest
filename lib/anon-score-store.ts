// lib/anon-score-store.ts —— 匿名分数池（服务端）
//
// 生产：配置 CLOUDBASE_ANON_FN_URL（CloudBase HTTP 触发地址）后走云函数，
//       只存 uuid + bestScore + claimed，不存打卡明细。
// 本地未配置：用进程内 Map 兜底，方便开发与截图验证；重启即清空。

export interface AnonRankInfo {
  percentile: number;
  rank: number;
  total: number;
  score: number;
}

interface Store {
  anon: Map<string, { score: number; claimed: boolean; updatedAt: number }>;
  users: Map<string, { score: number; updatedAt: number }>;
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
  const scores = [...store.anon.values()].filter((x) => !x.claimed).map((x) => x.score);
  scores.push(...[...store.users.values()].map((x) => x.score));
  if (!scores.some((x) => x > 0)) scores.push(0);
  const total = scores.length;
  const better = scores.filter((x) => x > score).length;
  const ties = scores.filter((x) => x === score).length;
  const percentile = Math.max(1, Math.min(100, Math.ceil(((better + ties / 2) / total) * 100)));
  return { percentile, rank: better + 1, total, score };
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
