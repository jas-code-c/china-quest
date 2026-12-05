// cloudfunctions/getUserLevels/index.js
//
// 给评论区算「作者等级」用：管理员权限读 web_checkins，聚合出每个 openid 的综合分。
//
// 入参：{ openids: string[] }（去重后最多 50 个）
// 出参：{ ok: true, scores: { [openid]: totalScore } }
//   —— 只回分数，**绝不回 item_key / item_type / route_id / created_at 等原始打卡明细**。
//   没有任何打卡记录的作者不会出现在 scores 里（前端据此不显示徽章）。
//
// 聚合口径与 getLeaderboard 完全一致：
//   · 同一用户内按 item_key 去重（重复打卡同一条只算一次）
//   · 只统计 attractions / food / culture（tech、shopping 不计分）
//   · 城市按 route_id，空则解析 item_key（route_<cityId>_<attr|food|cul|shop|tech>_<n>），去重
//   · 综合分 = 城市×3 + 景点×1 + 美食×1.5 + 文化×2
//
// 性能：进程内 5 分钟缓存（同一实例内命中就不查库）。评论列表一次最多几十人，
// 且热路径会重复请求同一批作者，缓存收益很明显。云函数实例回收后缓存自然失效，无所谓。
// 懒加载 + 懒初始化：模块被 require（比如本地单测）时完全不会碰 SDK，
// 只有真正查询时才 require。云端由 package.json 自动装依赖。
let _db = null;
function getDb() {
  if (_db) return _db;
  const cloudbase = require('@cloudbase/node-sdk');
  const app = cloudbase.init({ env: cloudbase.SYMBOL_CURRENT_ENV });
  _db = app.database();
  return _db;
}

const CHECKIN_COLL = 'web_checkins';
const WEIGHT = { cities: 3, attractions: 1, food: 1.5, culture: 2 };

const MAX_OPENIDS = 50;
const IN_CHUNK = 10; // 云数据库 in 的长度限制，10 个一批最稳
const PAGE = 100; // 每页拉取条数
const MAX_PAGES = 50; // 单批安全上限（最多 5000 条）

const TTL = 5 * 60 * 1000;
/** openid → { score: number|null, ts }；null 表示「确实没有打卡」 */
const scoreCache = new Map();

function cacheGet(openid) {
  const hit = scoreCache.get(openid);
  if (hit && Date.now() - hit.ts < TTL) return hit;
  return null;
}

function cacheSet(openid, score) {
  scoreCache.set(openid, { score, ts: Date.now() });
}

/** 从 item_key 兜底解析城市 id（route_<cityId>_<attr|food|cul|shop|tech>_<n>） */
function cityFromKey(itemKey) {
  const m = String(itemKey || '').match(/^route_(.+?)_(attr|food|cul|shop|tech)_\d+$/);
  return m ? m[1] : null;
}

function emptyAcc() {
  return { keys: new Set(), cities: new Set(), attractions: 0, food: 0, culture: 0 };
}

/**
 * 纯聚合：把打卡明细行折叠成 { openid: 综合分 }。
 * 不碰数据库，单独导出是为了能脱离云环境做单元校验。
 */
function aggregateRows(rows) {
  const acc = new Map();
  (rows || []).forEach(function (r) {
    const openid = r && r._openid ? String(r._openid) : '';
    const key = r && r.item_key ? String(r.item_key) : '';
    if (!openid || !key) return;

    let u = acc.get(openid);
    if (!u) {
      u = emptyAcc();
      acc.set(openid, u);
    }
    if (u.keys.has(key)) return; // 同一条只算一次
    u.keys.add(key);

    const type = r.item_type ? String(r.item_type) : '';
    if (type === 'attractions') u.attractions += 1;
    else if (type === 'food') u.food += 1;
    else if (type === 'culture') u.culture += 1;

    const cid = r.route_id ? String(r.route_id) : cityFromKey(key);
    if (cid) u.cities.add(cid);
  });

  const out = {};
  acc.forEach(function (u, openid) {
    out[openid] = scoreOf(u);
  });
  return out;
}

function scoreOf(acc) {
  return (
    Math.round(
      (acc.cities.size * WEIGHT.cities +
        acc.attractions * WEIGHT.attractions +
        acc.food * WEIGHT.food +
        acc.culture * WEIGHT.culture) *
        10
    ) / 10
  );
}

/** 分页把某批 openid 的打卡拉完（只拉需要的字段交给我们聚合） */
async function fetchCheckins(ids) {
  const db = getDb();
  const rows = [];
  for (let page = 0; page < MAX_PAGES; page++) {
    const res = await db
      .collection(CHECKIN_COLL)
      .where({ _openid: db.command.in(ids) })
      .skip(page * PAGE)
      .limit(PAGE)
      .get();
    const batch = res && res.data ? res.data : [];
    rows.push.apply(rows, batch);
    if (batch.length < PAGE) break;
  }
  return rows;
}

exports.main = async function (event) {
  const input = event && Array.isArray(event.openids) ? event.openids : [];
  const openids = Array.from(
    new Set(input.filter(function (x) { return typeof x === 'string' && x.trim().length > 0; }))
  ).slice(0, MAX_OPENIDS);

  const scores = {};
  if (!openids.length) return { ok: true, scores: scores };

  // 先吃掉缓存
  const todo = [];
  openids.forEach(function (id) {
    const hit = cacheGet(id);
    if (!hit) {
      todo.push(id);
      return;
    }
    if (hit.score !== null) scores[id] = hit.score;
  });

  if (!todo.length) return { ok: true, scores: scores };

  let computed = {};
  try {
    const allRows = [];
    for (let i = 0; i < todo.length; i += IN_CHUNK) {
      const chunk = todo.slice(i, i + IN_CHUNK);
      const rows = await fetchCheckins(chunk);
      rows.forEach(function (r) { allRows.push(r); });
    }
    computed = aggregateRows(allRows);
  } catch (err) {
    // 查询失败：已命中的缓存照常返回，其余这一次就不显示徽章
    console.error('[getUserLevels] 读取 web_checkins 失败：', err && err.message);
    return { ok: false, scores: scores, error: 'query_failed' };
  }

  todo.forEach(function (id) {
    const score = Object.prototype.hasOwnProperty.call(computed, id) ? computed[id] : null;
    cacheSet(id, score);
    if (score !== null) scores[id] = score;
  });

  return { ok: true, scores: scores };
};

exports.aggregateRows = aggregateRows;
