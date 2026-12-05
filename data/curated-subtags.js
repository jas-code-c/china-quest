// data/curated-subtags.js —— 二级标签的编辑收敛（Web 端专用）
//
// 背景：`folk`（民俗/非遗）原本被打在 **87/100 座城市**上，`snack`(88)、`market`(56) 同理。
// 这种「几乎每城都有」的标签在筛选器里没有区分度：用户勾 `Culture › Folklore` 会看到 87 城，
// 看起来就像「父类没被剔除」——实际上是二级标签本身太泛。
// 筛选器读的是「强标签」，所以这里做一次收敛：泛标签只保留**以它为核心看点**的城市。
//
// 判定口径（folk）：以民俗 / 非遗 / 少数民族风情 / 古城生活为核心吸引力的城市保留；
// 一线现代都市（京沪深穗）与纯自然景区不再标注「民俗」。
//
// 只影响 Web 端筛选与展示；小程序端 `subTags` 是另一份数据，未改动。

/** 民俗（folk）保留名单：古城、非遗、少数民族聚居地（约 30 城） */
const FOLK_CORE = [
  // 山西 / 西北：古城与非遗
  'jinzhong', 'datong', 'taiyuan', 'kashi', 'turpan', 'yili', 'zhangye', 'yinchuan', 'lanzhou',
  // 闽粤 / 江南：宗族、南音、潮汕与越地民俗
  'quanzhou', 'chaozhou', 'foshan', 'shantou', 'shaoxing',
  // 中原古都的市井民俗
  'kaifeng', 'luoyang', 'jining', 'yanan',
  // 西南少数民族
  'dali', 'lijiang', 'xianggelila', 'xishuangbanna', 'guiyang', 'qiandongnan', 'tongren', 'anshun', 'baoshan',
  // 湘赣：凤凰、婺源一带
  'fenghuang', 'shangrao', 'chenzhou', 'yueyang',
  // 藏地 / 内蒙
  'lasa', 'shigatse', 'huhehaote',
  // 手工艺之城
  'jingdezhen'
];

const FOLK_SET = new Set(FOLK_CORE);

/**
 * 小吃 / 夜市（snack）保留名单。
 * 口径：有全国知名的小吃街、夜市或成体系的地方小吃（如回民街、簋街、户部巷、八市）。
 * 只是「也有小吃」的城市不再标注 —— 否则 88/100 城都命中，筛选等于没筛。
 */
const SNACK_CORE = [
  'bj', // 簋街 / 牛街
  'xian', // 回民街
  'chengdu', // 锦里 / 宽窄巷子
  'chongqing', // 洪崖洞 / 小面
  'changsha', // 坡子街
  'wuhan', // 户部巷
  'nanjing', // 夫子庙
  'suzhou',
  'yangzhou',
  'hangzhou',
  'guangzhou',
  'chaozhou',
  'shantou',
  'xiamen', // 八市 / 中山路
  'quanzhou',
  'fuzhou',
  'kaifeng', // 鼓楼夜市
  'luoyang',
  'jinan',
  'qingdao',
  'tianjin',
  'shanghai',
  'kunming',
  'guiyang',
  'haerbin',
  'shenyang',
  'sanya',
  'haikou',
  'guilin',
  'fenghuang',
  'dali',
  'lijiang',
  'kashi'
];

/**
 * 市集 / 夜市街区（market）保留名单。
 * 口径：有标志性市集 —— 花市、巴扎、海鲜市场、古城集市这类「特意去逛」的场所。
 */
const MARKET_CORE = [
  'bj', // 潘家园
  'shanghai',
  'guangzhou',
  'kunming', // 斗南花市
  'dali', // 三月街
  'kashi', // 大巴扎
  'xishuangbanna', // 告庄夜市
  'lijiang',
  'chaozhou',
  'shantou',
  'xiamen',
  'quanzhou',
  'fuzhou',
  'suzhou',
  'hangzhou',
  'nanjing',
  'kaifeng',
  'jinan',
  'qingdao',
  'tianjin',
  'sanya', // 第一市场
  'haikou',
  'guilin',
  'beihai',
  'xian'
];

const SNACK_SET = new Set(SNACK_CORE);
const MARKET_SET = new Set(MARKET_CORE);

/**
 * 泛标签 → 允许保留的城市集合。
 * 目前只收敛 folk；以后发现同类「几乎全城都有」的标签，在这里加一行即可。
 */
const CURATED = {
  folk: FOLK_SET,
  snack: SNACK_SET,
  market: MARKET_SET
};

/**
 * 过滤二级标签：泛标签若不属于该城的核心看点，就从筛选标签集中剔除。
 * @param {string} cityId
 * @param {string[]} subs
 * @returns {string[]}
 */
function curateSubTags(cityId, subs) {
  if (!Array.isArray(subs) || subs.length === 0) return subs || [];
  return subs.filter(function (code) {
    const allow = CURATED[code];
    return !allow || allow.has(cityId);
  });
}

module.exports = { FOLK_CORE, SNACK_CORE, MARKET_CORE, curateSubTags, CURATED };
