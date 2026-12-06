// cloudfunctions/leaderboardAnon/index.js
//
// 匿名排行榜后端（只存分数，不存任何打卡明细）
// action=report   { uuid, score }          → 同 uuid 只保留最高分
// action=percentile { score }              → { percentile, rank, total, score }
// action=claim    { uuid, userId }         → Math.max(匿名分, 账号历史最高分)，删除匿名记录
// action=leaderboard                       → 公开榜单（NPC + 真人），只回名字/分数/四维
// action=seedNpc   { items: [...] }         → 一次性注入冷启动 NPC 数据（幂等）
//
// 集合：web_anonymous_scores { uuid, score, claimed, is_npc, nickname, counts, updatedAt }
//       web_profiles        { openid, best_score, ... }（复用昵称集合，新增 best_score 字段）

const cloudbase = require('@cloudbase/node-sdk');
const app = cloudbase.init({ env: cloudbase.SYMBOL_CURRENT_ENV });
const db = app.database();
const ANON = 'web_anonymous_scores';
const PROFILES = 'web_profiles';
const CHECKINS = 'web_checkins';

function payloadOf(event) {
  let p = event || {};
  if (typeof p.body === 'string') {
    try { p = JSON.parse(p.body); } catch (_) { p = {}; }
  }
  return p || {};
}

async function allDocs(collection) {
  // CloudBase 单次 get 实际可能只回 20 条，必须分页拉全，否则 50 个 NPC 只露出 17 个。
  const rows = [];
  const PAGE = 100;
  for (let page = 0; page < 20; page += 1) {
    const res = await db.collection(collection).skip(page * PAGE).limit(PAGE).get();
    const batch = res.data || [];
    rows.push(...batch);
    if (batch.length < PAGE) break;
  }
  return rows;
}

function profileId(p) {
  return String(p.openid || p._openid || '');
}

/** 从 web_checkins 现算真人分数，避免 profile 没有 best_score 时被当成 0 分 */
function countsFromCheckins(openid, checkinRows) {
  const cities = new Set();
  const counts = { cities: 0, attractions: 0, food: 0, culture: 0 };
  for (const r of checkinRows) {
    if (String(r._openid || '') !== openid) continue;
    const key = String(r.item_key || '');
    const m = key.match(/^route_([^_]+)_/);
    if (m) cities.add(m[1]);
    const type = String(r.item_type || '');
    if (Object.prototype.hasOwnProperty.call(counts, type)) counts[type] += 1;
  }
  counts.cities = cities.size;
  return counts;
}

function scoreOfCounts(c) {
  return c.cities * 3 + c.attractions + c.food * 1.5 + c.culture * 2;
}

function profileScore(p, checkinRows) {
  const explicit = Number(p.best_score) || 0;
  if (explicit > 0) return explicit;
  return scoreOfCounts(countsFromCheckins(profileId(p), checkinRows));
}

function allScores(anonRows, profileRows, checkinRows) {
  return [
    ...anonRows.filter((r) => !r.claimed).map((r) => Number(r.score) || 0).filter((x) => x > 0),
    ...profileRows.map((p) => profileScore(p, checkinRows)).filter((x) => x > 0)
  ];
}

async function loadAll() {
  return Promise.all([allDocs(ANON), allDocs(PROFILES), allDocs(CHECKINS)]);
}

function rankInfo(score, anonRows, profileRows, checkinRows) {
  const scores = allScores(anonRows, profileRows, checkinRows);
  if (!scores.length) scores.push(0);
  const total = scores.length;
  const better = scores.filter((x) => x > score).length;
  const rank = better + 1;
  // Top X% = ceil(R/T*100)；击败 Y% = floor((T-R)/T*100)
  // 48/54 → Top 89% / 击败 11%。第 1 名强制 Top 1%，末名击败 0%。
  const percentile =
    rank <= 1 ? 1 : Math.max(1, Math.min(99, Math.ceil((rank / total) * 100)));
  const beat =
    rank >= total ? 0 : Math.max(0, Math.min(99, Math.floor(((total - rank) / total) * 100)));
  return { ok: true, percentile, beat, rank, total, score };
}

exports.main = async (event = {}) => {
  const p = payloadOf(event);
  const action = String(p.action || '').trim();

  try {
    if (action === 'report') {
      const uuid = String(p.uuid || '').trim();
      const score = Number(p.score);
      if (!uuid || uuid.length > 80 || !Number.isFinite(score) || score < 0) {
        return { ok: false, error: 'invalid payload' };
      }
      const hit = await db.collection(ANON).where({ uuid }).limit(1).get();
      const prev = (hit.data || [])[0];
      if (prev) {
        if (score > (Number(prev.score) || 0)) {
          await db.collection(ANON).doc(prev._id).update({ score, claimed: false, updatedAt: Date.now() });
        }
      } else {
        await db.collection(ANON).add({ uuid, score, claimed: false, updatedAt: Date.now() });
      }
      const [anonRows, profileRows, checkinRows] = await loadAll();
      return rankInfo(score, anonRows, profileRows, checkinRows);
    }

    if (action === 'percentile') {
      const score = Number(p.score);
      if (!Number.isFinite(score) || score < 0) return { ok: false, error: 'invalid score' };
      const [anonRows, profileRows, checkinRows] = await loadAll();
      return rankInfo(score, anonRows, profileRows, checkinRows);
    }

    if (action === 'claim') {
      const uuid = String(p.uuid || '').trim();
      const userId = String(p.userId || '').trim();
      if (!uuid || !userId) return { ok: false, error: 'invalid payload' };
      const [anonHit, profileHit] = await Promise.all([
        db.collection(ANON).where({ uuid }).limit(1).get(),
        db.collection(PROFILES).where({ openid: userId }).limit(1).get()
      ]);
      const anon = (anonHit.data || [])[0];
      const profile = (profileHit.data || [])[0];
      const merged = Math.max(Number(anon?.score) || 0, Number(profile?.best_score) || 0);
      if (profile) {
        await db.collection(PROFILES).doc(profile._id).update({ best_score: merged, updatedAt: Date.now() });
      } else {
        await db.collection(PROFILES).add({ openid: userId, best_score: merged, updatedAt: Date.now() });
      }
      // 匿名记录完成任务：删除，避免榜单出现同一人两条
      if (anon?._id) await db.collection(ANON).doc(anon._id).remove();
      const [anonRows, profileRows, checkinRows] = await loadAll();
      return rankInfo(merged, anonRows, profileRows, checkinRows);
    }

    if (action === 'leaderboard') {
      const [anonRows, profileRows, checkinRows] = await loadAll();
      const rows = [];
      for (const r of anonRows.filter((x) => !x.claimed && (Number(x.score) || 0) > 0)) {
        rows.push({
          uuid: String(r.uuid || ''),
          openid: String(r.uuid || ''),
          nickname: String(r.nickname || 'Anonymous Traveler'),
          score: Number(r.score) || 0,
          counts: r.counts || { cities: 0, attractions: 0, food: 0, culture: 0 },
          isNpc: !!r.is_npc,
          isAnon: true,
          updatedAt: Number(r.updatedAt) || 0
        });
      }
      for (const p of profileRows) {
        const score = profileScore(p, checkinRows);
        if (score <= 0) continue; // 0 分用户不上榜
        rows.push({
          uuid: '',
          openid: profileId(p),
          nickname: String(p.nickname || 'Traveler'),
          score,
          counts: countsFromCheckins(profileId(p), checkinRows),
          isNpc: false,
          isAnon: false,
          updatedAt: Number(p.updatedAt) || 0
        });
      }
      rows.sort((a, b) => b.score - a.score || b.updatedAt - a.updatedAt);
      return { ok: true, rows: rows.slice(0, 100), total: rows.length };
    }

    if (action === 'seedNpc') {
      const items = Array.isArray(p.items) ? p.items.slice(0, 100) : [];
      if (!items.length) return { ok: false, error: 'invalid payload' };
      let existing = await allDocs(ANON);
      // replace=true：先清空旧 NPC，避免改名后新旧两套一起留在榜上
      if (p.replace) {
        await Promise.all(
          existing.filter((r) => r.is_npc && r._id).map((row) => db.collection(ANON).doc(row._id).remove())
        );
        existing = await allDocs(ANON);
      }
      const npcCount = existing.filter((r) => r.is_npc).length;
      if (npcCount >= items.length) return { ok: true, inserted: 0, total: npcCount };
      let inserted = 0;
      const newItems = items.filter((it) => it && it.uuid && !existing.some((r) => r.uuid === it.uuid));
      await Promise.all(
        newItems.map((it) =>
          db.collection(ANON).add({
            uuid: String(it.uuid),
            score: Number(it.score) || 0,
            nickname: String(it.nickname || 'Anonymous Traveler'),
            counts: it.counts || { cities: 0, attractions: 0, food: 0, culture: 0 },
            is_npc: true,
            claimed: false,
            updatedAt: Number(it.updatedAt) || Date.now()
          })
        )
      );
      inserted = newItems.length;
      return { ok: true, inserted, total: npcCount + inserted };
    }

    return { ok: false, error: 'unknown action' };
  } catch (err) {
    console.error('[leaderboardAnon]', err);
    return { ok: false, error: 'internal error' };
  }
};
