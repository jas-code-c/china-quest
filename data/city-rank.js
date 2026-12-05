// data/city-rank.js —— 首页「Top rated」的编辑精选顺序（Web 端）
//
// 为什么需要它：
//   `lib/level.ts` 的综合分（城市×3 + 景点×1 + 美食×1.5 + 文化×2）本质是**用户成就分**，
//   对单座城市而言「城市数」恒为 1，于是排序完全等于「条目数」的线性组合：
//   深圳 18 条（计入 14 条）就是比北京 15 条（计入 13 条）高，按公式北京永远排不到第一。
//   也就是说，公式没错、权重也没丢，它只是**不携带「城市知名度」这个信息**。
//
//   所以「Top rated」改用一份显式的编辑榜（真·热度顺序），综合分仍按铁律计算、
//   继续用于卡片上的分数与等级体系。两者语义不同，不要互相替代。
//
// 维护：新增城市若要进榜，按你想呈现的热度插到对应位置即可；不在榜内的城市按综合分排在后面。

const CITY_RANK = [
  'bj', // 北京
  'xian', // 西安
  'shanghai', // 上海
  'chengdu', // 成都
  'hangzhou', // 杭州
  'guilin', // 桂林
  'suzhou', // 苏州
  'nanjing', // 南京
  'lijiang', // 丽江
  'dali', // 大理
  'sanya', // 三亚
  'xiamen', // 厦门
  'qingdao', // 青岛
  'chongqing', // 重庆
  'guangzhou', // 广州
  'shenzhen', // 深圳
  'zhangjiajie', // 张家界
  'dunhuang', // 敦煌
  'lasa', // 拉萨
  'jinzhong', // 晋中（原平遥）
  'haerbin', // 哈尔滨
  'kunming', // 昆明
  'wuhan', // 武汉
  'luoyang' // 洛阳
];

const INDEX = new Map(CITY_RANK.map((id, i) => [id, i]));

/** 榜内城市返回 0..N-1，榜外返回一个足够大的常数（保证永远排在榜内之后） */
function rankOf(cityId) {
  const i = INDEX.get(cityId);
  return i === undefined ? 999 : i;
}

module.exports = { CITY_RANK, rankOf };
