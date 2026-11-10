// cloudfunctions/getLeaderboard/index.js
//
// 全球排行榜聚合（管理员权限读全量，绕开「仅创建者可读写」的客户端限制）
//
// 入参：{ dimension?: 'overall' | 'cities' | 'attractions' | 'food' | 'culture' }
// 出参：{ ok, dimension, totalUsers, truncated, generatedAt, rows: [...] }
//   rows: [{ openid, nickname, counts:{cities,attractions,food,culture}, score, total }]
//
// 逻辑：
//   1) 分页拉取 web_checkins 全量（每页 100 条，循环到取完，带页数上限保护）
//   2) 按 _openid 分组；同一用户内按 item_key 去重（重复打卡同一条只算一次）
//   3) 四维统计 + 综合分 = 城市×3 + 景点×1 + 美食×1.5 + 文化×2（tech / shopping 不计分）
//   4) 读取 web_profiles 映射 nickname
//   5) 按 dimension 降序，分数相同按总打卡数二次排序，截取前 50
//
// 说明：不返回任何打卡明细，只回聚合后的统计结果，隐私安全。
const cloudbase = require('@cloudbase/node-sdk');

const app = cloudbase.init({ env: cloudbase.SYMBOL_CURRENT_ENV });
const db = app.database();

const CHECKIN_COLL = 'web_checkins';
const PROFILE_COLL = 'web_profiles';

const PAGE = 100; // 每次拉取条数
const MAX_PAGES = 200; // 安全上限（最多 2 万条），防止异常数据把函数跑超时
const TOP_N = 50;

const WEIGHT = { cities: 3, attractions: 1, food: 1.5, culture: 2 };
const VALID_DIMS = ['overall', 'cities', 'attractions', 'food', 'culture'];

/** 从 item_key 兜底解析城市 id（route_<cityId>_<attr|food|cul|shop|tech>_<n>） */
function cityFromKey(itemKey) {
  const m = String(itemKey || '').match(/^route_(.+?)_(attr|food|cul|shop|tech)_\d+$/);
  return m ? m[1] : null;
}

/** 分页拉全量；返回 { rows, truncated } */
async function fetchAll(collection) {
  const rows = [];
  let truncated = false;
  for (let page = 0; page < MAX_PAGES; page++) {
    const res = await db
      .collection(collection)
      .skip(page * PAGE)
      .limit(PAGE)
      .get();
    const batch = res.data || [];
    rows.push(...batch);
    if (batch.length < PAGE) return { rows, truncated: false };
    if (page === MAX_PAGES - 1) truncated = true;
  }
  return { rows, truncated };
}

/** 拉取昵称映射；集合不存在/查询失败时返回空 Map，不影响主流程 */
async function fetchNicknames() {
  const map = new Map();
  try {
    const { rows } = await fetchAll(PROFILE_COLL);
    rows.forEach((r) => {
      const openid = r && r._openid ? String(r._openid) : '';
      const nickname = r && typeof r.nickname === 'string' ? r.nickname.trim() : '';
      if (openid && nickname) map.set(openid, nickname);
    });
  } catch (err) {
    console.warn('[getLeaderboard] 读取 web_profiles 失败，昵称走默认值：', err && err.message);
  }
  return map;
}

/** 默认昵称：Traveler_<openid 后 4 位> */
function defaultNickname(openid) {
  const tail = String(openid || '').replace(/[^a-zA-Z0-9]/g, '').slice(-4) || '0000';
  return 'Traveler_' + tail;
}

exports.main = async (event) => {
  const started = Date.now();
  const dimension = VALID_DIMS.indexOf(event && event.dimension) >= 0 ? event.dimension : 'overall';

  try {
    const { rows, truncated } = await fetchAll(CHECKIN_COLL);
    if (!rows.length) {
      return {
        ok: true,
        dimension,
        totalUsers: 0,
        truncated: false,
        generatedAt: new Date().toISOString(),
        rows: []
      };
    }

    // 按 _openid 分组
    const byUser = new Map();
    rows.forEach((r) => {
      const openid = r && r._openid ? String(r._openid) : '';
      const key = r && r.item_key ? String(r.item_key) : '';
      if (!openid || !key) return;

      let u = byUser.get(openid);
      if (!u) {
        u = { keys: new Set(), counts: { cities: 0, attractions: 0, food: 0, culture: 0 }, cities: new Set() };
        byUser.set(openid, u);
      }
      if (u.keys.has(key)) return; // 同一用户重复打卡同一条，只算一次
      u.keys.add(key);

      const type = r.item_type ? String(r.item_type) : '';
      if (type === 'attractions' || type === 'food' || type === 'culture') {
        u.counts[type] += 1;
      }
      // 城市维度：优先 route_id，退化到解析 item_key
      const cid = r.route_id ? String(r.route_id) : cityFromKey(key);
      if (cid) u.cities.add(cid);
    });

    const nicknames = await fetchNicknames();

    const list = [];
    byUser.forEach((u, openid) => {
      u.counts.cities = u.cities.size;
      const score =
        Math.round(
          (u.counts.cities * WEIGHT.cities +
            u.counts.attractions * WEIGHT.attractions +
            u.counts.food * WEIGHT.food +
            u.counts.culture * WEIGHT.culture) *
            10
        ) / 10;
      list.push({
        openid,
        nickname: nicknames.get(openid) || defaultNickname(openid),
        counts: u.counts,
        score,
        total: u.keys.size
      });
    });

    // 排序：当前维度降序 → 总打卡数降序 → openid 字典序（保证稳定）
    const valueOf = (row) => (dimension === 'overall' ? row.score : row.counts[dimension]);
    list.sort(
      (a, b) => valueOf(b) - valueOf(a) || b.total - a.total || String(a.openid).localeCompare(String(b.openid))
    );

    const top = list.slice(0, TOP_N);

    console.log(
      '[getLeaderboard] dim=%s users=%d docs=%d top=%d cost=%dms truncated=%s',
      dimension,
      list.length,
      rows.length,
      top.length,
      Date.now() - started,
      truncated
    );

    return {
      ok: true,
      dimension,
      totalUsers: list.length,
      truncated,
      generatedAt: new Date().toISOString(),
      rows: top
    };
  } catch (err) {
    console.error('[getLeaderboard] 聚合失败：', err);
    return {
      ok: false,
      dimension,
      message: (err && err.message) || 'internal error',
      rows: []
    };
  }
};
