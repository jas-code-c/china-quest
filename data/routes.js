// data/routes.js —— 预置路线库
// 说明：路线与条目的所有文案均以「语言包 key」的形式存放，运行时按当前语言实时解析，
//      因此切换语言后路线名、景点名、美食名、文化体验名会同步变化。
//
// 两种路线数据结构（buildRoute 均兼容）：
//   A) 旧结构（route_2 ~ route_6）：attractions / foods / culture 三个 key 数组合并，无 day/slot/group。
//   B) 新结构（样板：北京 bj）：统一 items 数组，每个条目含
//        key    —— 该条目的语言包 key（如 route_bj_attr_1）
//        type   —— 打卡/统计维度：attractions / food / culture / shopping
//        group  —— 地理聚类（如 中轴线 / 西北线 / 北线 / 市中心），同一天的「景点」必须同 group
//        day    —— 第几天（从 1 开始）
//        slot   —— 时段：morning 上午 / noon 中午 / afternoon 下午 / evening 晚上（旧结构为 null）
//
// 行程分配规则（新规，样板北京已落地，批量生成时每个城市需预先标注 group）：
//   1. 每天至少 1 个景点（景点数少于天数时例外）；
//   2. 景点按地理聚类分组，同一天的景点必须来自同一 group；
//   3. 每日结构：上午景点 → 中午美食 → 下午景点或文化/购物 → 晚上美食或文化；
//   4. 购物点穿插在下午（afternoon），不单独占时段。
//   新结构支持「行程详情页」按天+时段展示；旧结构在详情页回退为分组展示。

const i18n = require('../utils/i18n.js')
// 省份映射：城市 id → 省份 code（首屏「探索地域」二级筛选用）
const provinceData = require('./provinces.js')
const curatedSubTags = require('./curated-subtags.js')
// 特色咖啡馆（独立维度，不进入打卡 items）：data/coffee-shops.js 为唯一真源
const coffeeShops = require('./coffee-shops.js')

// 偏好细分标签定义：主偏好 → 细分 code 列表。code 与语言包 sub_<code> 一一对应。
const MAIN_PREFS = [
  { code: 'history', key: 'pref_history', subs: [
    { code: 'gudu', key: 'sub_gudu' },
    { code: 'museum', key: 'sub_museum' },
    { code: 'relic', key: 'sub_relic' },
    { code: 'modern', key: 'sub_modern' }
  ] },
  { code: 'food', key: 'pref_food', subs: [
    { code: 'sichuan', key: 'sub_sichuan' },
    { code: 'cantonese', key: 'sub_cantonese' },
    { code: 'hotpot', key: 'sub_hotpot' },
    { code: 'snack', key: 'sub_snack' },
    { code: 'noodle', key: 'sub_noodle' },
    { code: 'nightmarket', key: 'sub_nightmarket' }
  ] },
  { code: 'culture', key: 'pref_culture', subs: [
    { code: 'ich', key: 'sub_ich' },
    { code: 'folk', key: 'sub_folk' },
    { code: 'opera', key: 'sub_opera' },
    { code: 'calligraphy', key: 'sub_calligraphy' },
    { code: 'tea', key: 'sub_tea' }
  ] },
  { code: 'nature', key: 'pref_nature', subs: [
    { code: 'coast', key: 'sub_coast' },
    { code: 'mountain', key: 'sub_mountain' },
    { code: 'desert', key: 'sub_desert' },
    { code: 'rainforest', key: 'sub_rainforest' },
    { code: 'karst', key: 'sub_karst' },
    { code: 'snow', key: 'sub_snow' }
  ] },
  { code: 'shopping', key: 'pref_shopping', subs: [
    { code: 'mall', key: 'sub_mall' },
    { code: 'dutyfree', key: 'sub_dutyfree' },
    { code: 'cultural', key: 'sub_cultural' },
    { code: 'market', key: 'sub_market' }
  ] },
  // 科技体验：外国游客最感兴趣的一类中国现代体验
  // （无人驾驶 / 无人机配送 / 机器人服务 / 高铁磁悬浮）
  { code: 'tech', key: 'pref_tech', subs: [
    { code: 'robot', key: 'sub_robot' },
    { code: 'drone', key: 'sub_drone' },
    { code: 'autodrive', key: 'sub_autodrive' },
    { code: 'highspeed', key: 'sub_highspeed' }
  ] }
]

// 区域分组顺序（自建行程城市选择用）：华北/东北/华东/华中/华南/西南/西北
// 名称走语言包 region_<code>；空区域照常展示，未来批量城市按 region 归属自动填充
const REGION_ORDER = ['huabei', 'dongbei', 'huadong', 'huazhong', 'huanan', 'xinan', 'xibei']

// 原始路线数据
// id        路线唯一标识，同时作为「城市」维度的去重依据
// cityKey   城市文案 key
// region    所属区域 code（REGION_ORDER 之一，城市分组折叠用）
// nameKey   路线名文案 key
// descKey   路线简介文案 key（详情页头部用，旧结构无）
// days      天数
// difficulty 难度文案 key（level_easy/medium/hard）
// tags      偏好标签：history / food / culture / nature / shopping
const BASE_ROUTES = [
  // ===== 样板路线：北京 · 皇城文化线（新结构，含 day/slot）=====
  {
    id: 'bj',
    // ⚠️ 必须显式带 cityId，且要与云函数 CITIES 的 cityId 完全一致（'bj' = 和风 LocationID 101010100），
    // 否则 buildRoute 拿不到 cityId → 首页/列表页天气区永远不显示。
    cityId: 'bj',
    cityKey: 'route_bj_city',
    region: 'huabei',
    nameKey: 'route_bj_name',
    descKey: 'route_bj_desc',
    days: 5,
    difficulty: 'level_medium',
    tags: ['history', 'culture'],
    subTags: ['gudu', 'museum', 'relic', 'modern', 'noodle', 'hotpot', 'snack', 'opera', 'folk', 'ich', 'mall', 'market'],
    items: [
      // —— Day 1 · 中轴线（天安门 + 故宫，同一天；烤鸭与京剧收尾）——
      { key: 'route_bj_attr_2', type: 'attractions', group: '中轴线', day: 1, slot: 'morning' },
      { key: 'route_bj_food_1', type: 'food', group: '市中心', day: 1, slot: 'noon' },
      { key: 'route_bj_attr_1', type: 'attractions', group: '中轴线', day: 1, slot: 'afternoon', descKey: 'route_bj_attr_1_desc' },
      { key: 'route_bj_cul_2', type: 'culture', group: '中轴线', day: 1, slot: 'evening' },
      // —— Day 2 · 中轴线（天坛）+ 胡同漫步 + 景泰蓝体验 ——
      { key: 'route_bj_attr_3', type: 'attractions', group: '中轴线', day: 2, slot: 'morning' },
      { key: 'route_bj_cul_1', type: 'culture', group: '市中心', day: 2, slot: 'noon' },
      { key: 'route_bj_cul_3', type: 'culture', group: '市中心', day: 2, slot: 'evening' },
      // —— Day 3 · 市中心（北海公园 + 前门大街购物）——
      { key: 'route_bj_attr_5', type: 'attractions', group: '市中心', day: 3, slot: 'morning' },
      { key: 'route_bj_food_2', type: 'food', group: '市中心', day: 3, slot: 'noon' },
      { key: 'route_bj_shop_1', type: 'shopping', group: '中轴线', day: 3, slot: 'afternoon' },
      // —— Day 4 · 西北线（颐和园 + 王府井购物）——
      { key: 'route_bj_attr_4', type: 'attractions', group: '西北线', day: 4, slot: 'morning' },
      { key: 'route_bj_food_3', type: 'food', group: '市中心', day: 4, slot: 'noon' },
      { key: 'route_bj_shop_2', type: 'shopping', group: '市中心', day: 4, slot: 'afternoon' },
      // —— Day 5 · 北线远郊（长城单独一天，路程远不再叠加市内项目）——
      { key: 'route_bj_attr_6', type: 'attractions', group: '北线', day: 5, slot: 'morning' },
      { key: 'route_bj_food_4', type: 'food', group: '北线', day: 5, slot: 'noon' }
    ]
  },

  // ===== 新 schema 样板三城（上海 / 成都 / 西安）：id=cityId=城市英文名小写 =====
  {
    id: 'shanghai',
    cityId: 'shanghai',
    cityKey: 'route_shanghai_city',
    region: 'huadong',
    nameKey: 'route_shanghai_name',
    descKey: 'route_shanghai_desc',
    days: 5,
    difficulty: 'level_easy',
    tags: { main: ['shopping', 'culture', 'tech'], sub: ['mall', 'market', 'cultural', 'modern', 'museum', 'ich', 'opera', 'highspeed'] },
    items: [
      // —— Day 1 · 外滩滨江 ——
      { key: 'route_shanghai_attr_1', type: 'attractions', group: '外滩滨江', day: 1, slot: 'morning' },
      { key: 'route_shanghai_food_1', type: 'food', group: '外滩滨江', day: 1, slot: 'noon' },
      { key: 'route_shanghai_shop_1', type: 'shopping', group: '外滩滨江', day: 1, slot: 'afternoon' },
      // —— Day 2 · 老城厢（豫园 + 旗袍体验 + 沪剧）——
      { key: 'route_shanghai_attr_2', type: 'attractions', group: '老城厢', day: 2, slot: 'morning' },
      { key: 'route_shanghai_food_2', type: 'food', group: '老城厢', day: 2, slot: 'noon' },
      { key: 'route_shanghai_cul_3', type: 'culture', group: '老城厢', day: 2, slot: 'afternoon' },
      { key: 'route_shanghai_cul_1', type: 'culture', group: '老城厢', day: 2, slot: 'evening' },
      // —— Day 3 · 徐汇 ——
      { key: 'route_shanghai_attr_3', type: 'attractions', group: '徐汇', day: 3, slot: 'morning' },
      { key: 'route_shanghai_food_3', type: 'food', group: '徐汇', day: 3, slot: 'noon' },
      { key: 'route_shanghai_shop_2', type: 'shopping', group: '徐汇', day: 3, slot: 'afternoon' },
      // —— Day 4 · 浦东 ——
      { key: 'route_shanghai_attr_4', type: 'attractions', group: '浦东', day: 4, slot: 'morning' },
      { key: 'route_shanghai_food_4', type: 'food', group: '浦东', day: 4, slot: 'noon' },
      { key: 'route_shanghai_cul_2', type: 'culture', group: '浦东', day: 4, slot: 'afternoon' },
      // 科技体验：磁悬浮（浦东机场 ↔ 龙阳路，430km/h），填 Day4 浦东的晚上空位
      { key: 'route_shanghai_tech_1', type: 'tech', group: '浦东', day: 4, slot: 'evening' },
      // —— Day 5 · 远郊（主题乐园单独一天，不再叠加市内项目）——
      { key: 'route_shanghai_attr_5', type: 'attractions', group: '远郊', day: 5, slot: 'morning' }
    ]
  },
  {
    id: 'chengdu',
    cityId: 'chengdu',
    cityKey: 'route_chengdu_city',
    region: 'xinan',
    nameKey: 'route_chengdu_name',
    descKey: 'route_chengdu_desc',
    days: 5,
    difficulty: 'level_easy',
    tags: { main: ['food', 'culture'], sub: ['hotpot', 'sichuan', 'snack', 'noodle', 'nightmarket', 'tea', 'ich', 'folk', 'opera'] },
    items: [
      // —— Day 1 · 城北 ——
      { key: 'route_chengdu_attr_1', type: 'attractions', group: '城北', day: 1, slot: 'morning' },
      { key: 'route_chengdu_food_1', type: 'food', group: '城北', day: 1, slot: 'noon', descKey: 'route_chengdu_food_1_desc' },
      { key: 'route_chengdu_cul_1', type: 'culture', group: '城北', day: 1, slot: 'evening' },
      // —— Day 2 · 城南（武侯祠 + 锦里 + 春熙路商圈）——
      { key: 'route_chengdu_attr_2', type: 'attractions', group: '城南', day: 2, slot: 'morning' },
      { key: 'route_chengdu_food_2', type: 'food', group: '城南', day: 2, slot: 'noon' },
      { key: 'route_chengdu_shop_1', type: 'shopping', group: '城南', day: 2, slot: 'afternoon' },
      { key: 'route_chengdu_shop_2', type: 'shopping', group: '城中', day: 3, slot: 'evening' },
      // —— Day 3 · 城中 ——
      { key: 'route_chengdu_attr_3', type: 'attractions', group: '城中', day: 3, slot: 'morning' },
      { key: 'route_chengdu_food_3', type: 'food', group: '城中', day: 3, slot: 'noon' },
      { key: 'route_chengdu_cul_2', type: 'culture', group: '城中', day: 3, slot: 'evening' },
      // —— Day 4 · 西北远郊 ——
      { key: 'route_chengdu_attr_4', type: 'attractions', group: '西北远郊', day: 4, slot: 'morning' },
      { key: 'route_chengdu_food_4', type: 'food', group: '西北远郊', day: 4, slot: 'noon' },
      { key: 'route_chengdu_cul_3', type: 'culture', group: '西北远郊', day: 4, slot: 'evening' },
      // —— Day 5 · 西郊（青城山）——
      { key: 'route_chengdu_attr_5', type: 'attractions', group: '西郊', day: 5, slot: 'morning' },
      { key: 'route_chengdu_food_5', type: 'food', group: '西郊', day: 5, slot: 'noon' }
    ]
  },
  {
    id: 'xian',
    cityId: 'xian',
    cityKey: 'route_xian_city',
    region: 'xibei',
    nameKey: 'route_xian_name',
    descKey: 'route_xian_desc',
    days: 5,
    difficulty: 'level_medium',
    tags: { main: ['history', 'culture'], sub: ['gudu', 'relic', 'museum', 'noodle', 'snack', 'folk', 'calligraphy', 'market'] },
    items: [
      // —— Day 1 · 城中（城墙）——
      { key: 'route_xian_attr_1', type: 'attractions', group: '城中', day: 1, slot: 'morning' },
      { key: 'route_xian_food_1', type: 'food', group: '城中', day: 1, slot: 'noon' },
      { key: 'route_xian_cul_1', type: 'culture', group: '城中', day: 1, slot: 'evening' },
      // —— Day 2 · 钟楼周边 ——
      { key: 'route_xian_attr_2', type: 'attractions', group: '钟楼周边', day: 2, slot: 'morning' },
      { key: 'route_xian_food_2', type: 'food', group: '钟楼周边', day: 2, slot: 'noon' },
      { key: 'route_xian_shop_1', type: 'shopping', group: '钟楼周边', day: 2, slot: 'afternoon' },
      // —— Day 3 · 临潼（兵马俑 + 华清宫，同 group 双景点同天）——
      { key: 'route_xian_attr_3', type: 'attractions', group: '临潼', day: 3, slot: 'morning', descKey: 'route_xian_attr_3_desc' },
      { key: 'route_xian_food_3', type: 'food', group: '临潼', day: 3, slot: 'noon' },
      { key: 'route_xian_attr_4', type: 'attractions', group: '临潼', day: 3, slot: 'afternoon' },
      // —— Day 4 · 城南 ——
      { key: 'route_xian_attr_5', type: 'attractions', group: '城南', day: 4, slot: 'morning' },
      { key: 'route_xian_food_4', type: 'food', group: '城南', day: 4, slot: 'noon' },
      { key: 'route_xian_shop_2', type: 'shopping', group: '城南', day: 4, slot: 'evening' },
      // —— Day 5 · 文化日（博物馆 + 书法）——
      { key: 'route_xian_attr_6', type: 'attractions', group: '城中', day: 5, slot: 'morning' },
      { key: 'route_xian_food_5', type: 'food', group: '城中', day: 5, slot: 'noon' },
      { key: 'route_xian_cul_2', type: 'culture', group: '城中', day: 5, slot: 'afternoon' }
    ]
  },

  // ===== 第三步批量：华北 5 城 =====
  {
    id: 'tianjin',
    cityId: 'tianjin',
    cityKey: 'route_tianjin_city',
    region: 'huabei',
    nameKey: 'route_tianjin_name',
    descKey: 'route_tianjin_desc',
    days: 4,
    difficulty: 'level_easy',
    tags: { main: ['culture', 'food'], sub: ['snack', 'folk', 'ich', 'modern', 'mall', 'market'] },
    items: [
      { key: 'route_tianjin_attr_1', type: 'attractions', group: '海河沿岸', day: 1, slot: 'morning' },
      { key: 'route_tianjin_food_1', type: 'food', group: '海河沿岸', day: 1, slot: 'noon' },
      { key: 'route_tianjin_cul_1', type: 'culture', group: '海河沿岸', day: 1, slot: 'evening' },
      { key: 'route_tianjin_attr_2', type: 'attractions', group: '老城厢', day: 2, slot: 'morning' },
      { key: 'route_tianjin_food_2', type: 'food', group: '老城厢', day: 2, slot: 'noon' },
      { key: 'route_tianjin_cul_2', type: 'culture', group: '老城厢', day: 2, slot: 'evening' },
      { key: 'route_tianjin_attr_3', type: 'attractions', group: '蓟州远郊', day: 3, slot: 'morning' },
      { key: 'route_tianjin_food_3', type: 'food', group: '蓟州远郊', day: 3, slot: 'noon' },
      { key: 'route_tianjin_cul_3', type: 'culture', group: '蓟州远郊', day: 3, slot: 'evening' },
      { key: 'route_tianjin_attr_4', type: 'attractions', group: '和平区', day: 4, slot: 'morning' },
      { key: 'route_tianjin_food_4', type: 'food', group: '和平区', day: 4, slot: 'noon' },
      { key: 'route_tianjin_attr_5', type: 'attractions', group: '和平区', day: 4, slot: 'afternoon' },
      { key: 'route_tianjin_shop_1', type: 'shopping', group: '和平区', day: 4, slot: 'evening' }
    ]
  },
  {
    id: 'chengde',
    cityId: 'chengde',
    cityKey: 'route_chengde_city',
    region: 'huabei',
    nameKey: 'route_chengde_name',
    descKey: 'route_chengde_desc',
    days: 4,
    difficulty: 'level_medium',
    tags: { main: ['history', 'nature'], sub: ['relic', 'mountain', 'folk', 'snack', 'cultural', 'market'] },
    items: [
      { key: 'route_chengde_attr_1', type: 'attractions', group: '山庄湖区', day: 1, slot: 'morning' },
      { key: 'route_chengde_food_1', type: 'food', group: '山庄湖区', day: 1, slot: 'noon' },
      { key: 'route_chengde_cul_1', type: 'culture', group: '山庄湖区', day: 1, slot: 'evening' },
      { key: 'route_chengde_attr_2', type: 'attractions', group: '外八庙', day: 2, slot: 'morning' },
      { key: 'route_chengde_food_2', type: 'food', group: '外八庙', day: 2, slot: 'noon' },
      { key: 'route_chengde_cul_2', type: 'culture', group: '外八庙', day: 2, slot: 'evening' },
      { key: 'route_chengde_attr_3', type: 'attractions', group: '滦平远郊', day: 3, slot: 'morning' },
      { key: 'route_chengde_food_3', type: 'food', group: '滦平远郊', day: 3, slot: 'noon' },
      { key: 'route_chengde_cul_3', type: 'culture', group: '滦平远郊', day: 3, slot: 'evening' },
      { key: 'route_chengde_attr_4', type: 'attractions', group: '市区东山', day: 4, slot: 'morning' },
      { key: 'route_chengde_food_4', type: 'food', group: '市区东山', day: 4, slot: 'noon' },
      { key: 'route_chengde_attr_5', type: 'attractions', group: '市区东山', day: 4, slot: 'afternoon' },
      { key: 'route_chengde_shop_1', type: 'shopping', group: '市区东山', day: 4, slot: 'evening' }
    ]
  },
  {
    id: 'shijiazhuang',
    cityId: 'shijiazhuang',
    cityKey: 'route_shijiazhuang_city',
    region: 'huabei',
    nameKey: 'route_shijiazhuang_name',
    descKey: 'route_shijiazhuang_desc',
    days: 4,
    difficulty: 'level_easy',
    tags: { main: ['history', 'nature'], sub: ['relic', 'mountain', 'folk', 'snack', 'noodle', 'mall'] },
    items: [
      { key: 'route_shijiazhuang_attr_1', type: 'attractions', group: '正定古城', day: 1, slot: 'morning' },
      { key: 'route_shijiazhuang_food_1', type: 'food', group: '正定古城', day: 1, slot: 'noon' },
      { key: 'route_shijiazhuang_cul_1', type: 'culture', group: '正定古城', day: 1, slot: 'evening' },
      { key: 'route_shijiazhuang_attr_2', type: 'attractions', group: '赵县', day: 2, slot: 'morning' },
      { key: 'route_shijiazhuang_food_2', type: 'food', group: '赵县', day: 2, slot: 'noon' },
      { key: 'route_shijiazhuang_cul_2', type: 'culture', group: '赵县', day: 2, slot: 'evening' },
      { key: 'route_shijiazhuang_attr_3', type: 'attractions', group: '平山西部', day: 3, slot: 'morning' },
      { key: 'route_shijiazhuang_food_3', type: 'food', group: '平山西部', day: 3, slot: 'noon' },
      { key: 'route_shijiazhuang_cul_3', type: 'culture', group: '平山西部', day: 3, slot: 'evening' },
      { key: 'route_shijiazhuang_attr_4', type: 'attractions', group: '赞皇远郊', day: 4, slot: 'morning' },
      { key: 'route_shijiazhuang_food_4', type: 'food', group: '正定古城', day: 1, slot: 'noon' },
      { key: 'route_shijiazhuang_attr_5', type: 'attractions', group: '市区西部', day: 4, slot: 'afternoon' },
      { key: 'route_shijiazhuang_shop_1', type: 'shopping', group: '市区西部', day: 4, slot: 'evening' }
    ]
  },
  {
    id: 'huhehaote',
    cityId: 'huhehaote',
    cityKey: 'route_huhehaote_city',
    region: 'huabei',
    nameKey: 'route_huhehaote_name',
    descKey: 'route_huhehaote_desc',
    days: 4,
    difficulty: 'level_medium',
    tags: { main: ['culture', 'nature'], sub: ['relic', 'museum', 'folk', 'opera', 'tea', 'snack', 'market'] },
    items: [
      { key: 'route_huhehaote_attr_1', type: 'attractions', group: '大召周边', day: 1, slot: 'morning' },
      { key: 'route_huhehaote_food_1', type: 'food', group: '大召周边', day: 1, slot: 'noon' },
      { key: 'route_huhehaote_cul_1', type: 'culture', group: '大召周边', day: 1, slot: 'evening' },
      { key: 'route_huhehaote_attr_2', type: 'attractions', group: '市区东部', day: 2, slot: 'morning' },
      { key: 'route_huhehaote_food_2', type: 'food', group: '市区东部', day: 2, slot: 'noon' },
      { key: 'route_huhehaote_cul_2', type: 'culture', group: '市区东部', day: 2, slot: 'evening' },
      { key: 'route_huhehaote_attr_3', type: 'attractions', group: '草原远郊', day: 3, slot: 'morning' },
      { key: 'route_huhehaote_food_3', type: 'food', group: '草原远郊', day: 3, slot: 'noon' },
      { key: 'route_huhehaote_cul_3', type: 'culture', group: '草原远郊', day: 3, slot: 'evening' },
      { key: 'route_huhehaote_attr_4', type: 'attractions', group: '城南', day: 4, slot: 'morning' },
      { key: 'route_huhehaote_food_4', type: 'food', group: '城南', day: 4, slot: 'noon' },
      { key: 'route_huhehaote_attr_5', type: 'attractions', group: '城南', day: 1, slot: 'afternoon' },
      { key: 'route_huhehaote_shop_1', type: 'shopping', group: '城南', day: 4, slot: 'evening' }
    ]
  },
  {
    id: 'qinhuangdao',
    cityId: 'qinhuangdao',
    cityKey: 'route_qinhuangdao_city',
    region: 'huabei',
    nameKey: 'route_qinhuangdao_name',
    descKey: 'route_qinhuangdao_desc',
    days: 3,
    difficulty: 'level_easy',
    tags: { main: ['nature', 'history'], sub: ['coast', 'relic', 'market', 'snack', 'folk', 'mall'] },
    items: [
      { key: 'route_qinhuangdao_attr_1', type: 'attractions', group: '山海关', day: 1, slot: 'morning' },
      { key: 'route_qinhuangdao_food_1', type: 'food', group: '山海关', day: 1, slot: 'noon' },
      { key: 'route_qinhuangdao_cul_1', type: 'culture', group: '山海关', day: 1, slot: 'evening' },
      { key: 'route_qinhuangdao_attr_2', type: 'attractions', group: '北戴河', day: 3, slot: 'morning' },
      { key: 'route_qinhuangdao_food_2', type: 'food', group: '北戴河', day: 3, slot: 'noon' },
      { key: 'route_qinhuangdao_cul_2', type: 'culture', group: '山海关', day: 1, slot: 'afternoon' },
      { key: 'route_qinhuangdao_attr_3', type: 'attractions', group: '海港区', day: 2, slot: 'morning' },
      { key: 'route_qinhuangdao_food_3', type: 'food', group: '海港区', day: 2, slot: 'noon' },
      { key: 'route_qinhuangdao_cul_3', type: 'culture', group: '海港区', day: 2, slot: 'evening' },
      { key: 'route_qinhuangdao_attr_4', type: 'attractions', group: '北戴河', day: 3, slot: 'morning' },
      { key: 'route_qinhuangdao_food_4', type: 'food', group: '北戴河', day: 3, slot: 'noon' },
      { key: 'route_qinhuangdao_attr_5', type: 'attractions', group: '山海关', day: 1, slot: 'morning' },
      { key: 'route_qinhuangdao_shop_1', type: 'shopping', group: '北戴河', day: 3, slot: 'afternoon' }
    ]
  },
  // ===== 第三步批量：东北 5 城 =====
  {
    id: 'shenyang',
    cityId: 'shenyang',
    cityKey: 'route_shenyang_city',
    region: 'dongbei',
    nameKey: 'route_shenyang_name',
    descKey: 'route_shenyang_desc',
    days: 4,
    difficulty: 'level_easy',
    tags: { main: ['history', 'culture'], sub: ['gudu', 'relic', 'museum', 'snack', 'noodle', 'folk', 'mall', 'opera'] },
    items: [
      { key: 'route_shenyang_attr_1', type: 'attractions', group: '沈河区', day: 1, slot: 'morning' },
      { key: 'route_shenyang_food_1', type: 'food', group: '沈河区', day: 1, slot: 'noon' },
      { key: 'route_shenyang_cul_1', type: 'culture', group: '沈河区', day: 1, slot: 'evening' },
      { key: 'route_shenyang_attr_2', type: 'attractions', group: '沈河区', day: 2, slot: 'morning' },
      { key: 'route_shenyang_food_2', type: 'food', group: '沈河区', day: 2, slot: 'noon' },
      { key: 'route_shenyang_cul_2', type: 'culture', group: '沈河区', day: 2, slot: 'evening' },
      { key: 'route_shenyang_attr_3', type: 'attractions', group: '皇姑区', day: 3, slot: 'morning' },
      { key: 'route_shenyang_food_3', type: 'food', group: '皇姑区', day: 3, slot: 'noon' },
      { key: 'route_shenyang_cul_3', type: 'culture', group: '皇姑区', day: 3, slot: 'evening' },
      { key: 'route_shenyang_attr_4', type: 'attractions', group: '铁西区', day: 4, slot: 'morning' },
      { key: 'route_shenyang_food_4', type: 'food', group: '铁西区', day: 4, slot: 'noon' },
      { key: 'route_shenyang_attr_5', type: 'attractions', group: '铁西区', day: 4, slot: 'afternoon' },
      { key: 'route_shenyang_shop_1', type: 'shopping', group: '铁西区', day: 4, slot: 'evening' }
    ]
  },
  {
    id: 'changchun',
    cityId: 'changchun',
    cityKey: 'route_changchun_city',
    region: 'dongbei',
    nameKey: 'route_changchun_name',
    descKey: 'route_changchun_desc',
    days: 4,
    difficulty: 'level_easy',
    tags: { main: ['history', 'culture'], sub: ['modern', 'museum', 'snack', 'folk', 'mall', 'cultural'] },
    items: [
      { key: 'route_changchun_attr_1', type: 'attractions', group: '宽城区', day: 1, slot: 'morning' },
      { key: 'route_changchun_food_1', type: 'food', group: '宽城区', day: 1, slot: 'noon' },
      { key: 'route_changchun_cul_1', type: 'culture', group: '宽城区', day: 1, slot: 'evening' },
      { key: 'route_changchun_attr_2', type: 'attractions', group: '朝阳区', day: 2, slot: 'morning' },
      { key: 'route_changchun_food_2', type: 'food', group: '朝阳区', day: 2, slot: 'noon' },
      { key: 'route_changchun_cul_2', type: 'culture', group: '朝阳区', day: 2, slot: 'evening' },
      { key: 'route_changchun_attr_3', type: 'attractions', group: '净月远郊', day: 3, slot: 'morning' },
      { key: 'route_changchun_food_3', type: 'food', group: '净月远郊', day: 3, slot: 'noon' },
      { key: 'route_changchun_cul_3', type: 'culture', group: '净月远郊', day: 3, slot: 'evening' },
      { key: 'route_changchun_attr_4', type: 'attractions', group: '南部新城', day: 4, slot: 'morning' },
      { key: 'route_changchun_food_4', type: 'food', group: '南部新城', day: 4, slot: 'noon' },
      { key: 'route_changchun_attr_5', type: 'attractions', group: '南部新城', day: 4, slot: 'afternoon' },
      { key: 'route_changchun_shop_1', type: 'shopping', group: '南部新城', day: 4, slot: 'evening' }
    ]
  },
  {
    id: 'yanji',
    cityId: 'yanji',
    cityKey: 'route_yanji_city',
    region: 'dongbei',
    nameKey: 'route_yanji_name',
    descKey: 'route_yanji_desc',
    days: 5,
    difficulty: 'level_easy',
    tags: { main: ['food', 'culture'], sub: ['folk', 'snack', 'mountain', 'market', 'ich', 'noodle', 'museum'] },
    items: [
      { key: 'route_yanji_attr_1', type: 'attractions', group: '民俗园区', day: 1, slot: 'morning' },
      { key: 'route_yanji_food_1', type: 'food', group: '民俗园区', day: 1, slot: 'noon' },
      { key: 'route_yanji_cul_1', type: 'culture', group: '民俗园区', day: 1, slot: 'evening' },
      { key: 'route_yanji_attr_2', type: 'attractions', group: '市区北部', day: 2, slot: 'morning' },
      { key: 'route_yanji_food_2', type: 'food', group: '市区北部', day: 2, slot: 'noon' },
      { key: 'route_yanji_cul_2', type: 'culture', group: '市区北部', day: 2, slot: 'evening' },
      { key: 'route_yanji_attr_3', type: 'attractions', group: '帽儿山', day: 3, slot: 'morning' },
      { key: 'route_yanji_food_3', type: 'food', group: '帽儿山', day: 3, slot: 'noon' },
      { key: 'route_yanji_cul_3', type: 'culture', group: '帽儿山', day: 3, slot: 'evening' },
      { key: 'route_yanji_attr_4', type: 'attractions', group: '延吉市区', day: 4, slot: 'morning' },
      { key: 'route_yanji_food_4', type: 'food', group: '延吉市区', day: 4, slot: 'noon' },
      { key: 'route_yanji_attr_5', type: 'attractions', group: '延吉市区', day: 4, slot: 'afternoon' },
      { key: 'route_yanji_shop_1', type: 'shopping', group: '延吉市区', day: 4, slot: 'evening' },
      // Day 5 · 长白山·天池（延边州安图县，距延吉约 200km 的远郊，连住山下二道白河，不与市区混排）
      { key: 'route_yanji_attr_6', type: 'attractions', group: '长白山天池', day: 5, slot: 'morning' },
      { key: 'route_yanji_food_5', type: 'food', group: '长白山天池', day: 5, slot: 'noon' },
      { key: 'route_yanji_attr_7', type: 'attractions', group: '长白山天池', day: 5, slot: 'afternoon' }
    ]
  },
  {
    id: 'haerbin',
    cityId: 'haerbin',
    cityKey: 'route_haerbin_city',
    region: 'dongbei',
    nameKey: 'route_haerbin_name',
    descKey: 'route_haerbin_desc',
    days: 4,
    difficulty: 'level_medium',
    tags: { main: ['culture', 'nature'], sub: ['modern', 'snack', 'folk', 'cultural', 'mall', 'opera'] },
    items: [
      { key: 'route_haerbin_attr_1', type: 'attractions', group: '道里区', day: 1, slot: 'morning' },
      { key: 'route_haerbin_food_1', type: 'food', group: '道里区', day: 1, slot: 'noon' },
      { key: 'route_haerbin_cul_1', type: 'culture', group: '道里区', day: 1, slot: 'evening' },
      { key: 'route_haerbin_attr_2', type: 'attractions', group: '道里区', day: 2, slot: 'morning' },
      { key: 'route_haerbin_food_2', type: 'food', group: '道里区', day: 2, slot: 'noon' },
      { key: 'route_haerbin_cul_2', type: 'culture', group: '道里区', day: 2, slot: 'evening' },
      { key: 'route_haerbin_attr_3', type: 'attractions', group: '松北', day: 3, slot: 'morning' },
      { key: 'route_haerbin_food_3', type: 'food', group: '松北', day: 3, slot: 'noon' },
      { key: 'route_haerbin_cul_3', type: 'culture', group: '松北', day: 3, slot: 'evening' },
      { key: 'route_haerbin_attr_4', type: 'attractions', group: '松北', day: 4, slot: 'morning' },
      { key: 'route_haerbin_food_4', type: 'food', group: '松北', day: 4, slot: 'noon' },
      { key: 'route_haerbin_attr_5', type: 'attractions', group: '松北', day: 4, slot: 'afternoon' },
      { key: 'route_haerbin_shop_1', type: 'shopping', group: '松北', day: 4, slot: 'evening' }
    ]
  },
  {
    id: 'dalian',
    cityId: 'dalian',
    cityKey: 'route_dalian_city',
    region: 'dongbei',
    nameKey: 'route_dalian_name',
    descKey: 'route_dalian_desc',
    days: 4,
    difficulty: 'level_easy',
    tags: { main: ['nature', 'history'], sub: ['coast', 'modern', 'snack', 'market', 'mall', 'relic', 'museum'] },
    items: [
      { key: 'route_dalian_attr_1', type: 'attractions', group: '星海湾', day: 1, slot: 'morning' },
      { key: 'route_dalian_food_1', type: 'food', group: '星海湾', day: 1, slot: 'noon' },
      { key: 'route_dalian_cul_1', type: 'culture', group: '星海湾', day: 1, slot: 'evening' },
      { key: 'route_dalian_attr_2', type: 'attractions', group: '中山区', day: 2, slot: 'morning' },
      { key: 'route_dalian_food_2', type: 'food', group: '中山区', day: 2, slot: 'noon' },
      { key: 'route_dalian_cul_2', type: 'culture', group: '中山区', day: 2, slot: 'evening' },
      { key: 'route_dalian_attr_3', type: 'attractions', group: '旅顺远郊', day: 3, slot: 'morning' },
      { key: 'route_dalian_food_3', type: 'food', group: '旅顺远郊', day: 3, slot: 'noon' },
      { key: 'route_dalian_cul_3', type: 'culture', group: '旅顺远郊', day: 3, slot: 'evening' },
      { key: 'route_dalian_attr_4', type: 'attractions', group: '中山区', day: 4, slot: 'morning' },
      { key: 'route_dalian_attr_6', type: 'attractions', group: '星海湾', day: 1, slot: 'afternoon' },
      { key: 'route_dalian_food_4', type: 'food', group: '中山区', day: 4, slot: 'noon' },
      { key: 'route_dalian_shop_1', type: 'shopping', group: '中山区', day: 4, slot: 'evening' }
    ]
  },
  // ===== 第三步批量：华东 5 城（南京/苏州/杭州/扬州/绍兴）=====
  {
    id: 'nanjing',
    cityId: 'nanjing',
    cityKey: 'route_nanjing_city',
    region: 'huadong',
    nameKey: 'route_nanjing_name',
    descKey: 'route_nanjing_desc',
    days: 4,
    difficulty: 'level_medium',
    tags: { main: ['history', 'culture'], sub: ['gudu', 'relic', 'museum', 'modern', 'snack', 'noodle', 'folk', 'mall'] },
    items: [
      { key: 'route_nanjing_attr_1', type: 'attractions', group: '钟山风景区', day: 1, slot: 'morning' },
      { key: 'route_nanjing_food_1', type: 'food', group: '钟山风景区', day: 1, slot: 'noon' },
      { key: 'route_nanjing_cul_1', type: 'culture', group: '钟山风景区', day: 1, slot: 'evening' },
      { key: 'route_nanjing_attr_2', type: 'attractions', group: '夫子庙秦淮', day: 3, slot: 'morning' },
      { key: 'route_nanjing_food_2', type: 'food', group: '夫子庙秦淮', day: 3, slot: 'noon' },
      { key: 'route_nanjing_cul_2', type: 'culture', group: '夫子庙秦淮', day: 3, slot: 'evening' },
      { key: 'route_nanjing_attr_3', type: 'attractions', group: '城东', day: 4, slot: 'morning' },
      { key: 'route_nanjing_food_3', type: 'food', group: '城东', day: 4, slot: 'noon' },
      { key: 'route_nanjing_cul_3', type: 'culture', group: '城东', day: 4, slot: 'evening' },
      { key: 'route_nanjing_attr_4', type: 'attractions', group: '钟山风景区', day: 2, slot: 'morning' },
      { key: 'route_nanjing_food_4', type: 'food', group: '钟山风景区', day: 2, slot: 'noon' },
      { key: 'route_nanjing_attr_5', type: 'attractions', group: '钟山风景区', day: 2, slot: 'afternoon' },
      { key: 'route_nanjing_shop_1', type: 'shopping', group: '城东', day: 4, slot: 'evening' }
    ]
  },
  {
    id: 'suzhou',
    cityId: 'suzhou',
    cityKey: 'route_suzhou_city',
    region: 'huadong',
    nameKey: 'route_suzhou_name',
    descKey: 'route_suzhou_desc',
    days: 4,
    difficulty: 'level_easy',
    tags: { main: ['culture', 'history'], sub: ['gudu', 'relic', 'tea', 'snack', 'noodle', 'folk', 'opera', 'cultural', 'mall'] },
    items: [
      { key: 'route_suzhou_attr_1', type: 'attractions', group: '古城中部', day: 1, slot: 'morning' },
      { key: 'route_suzhou_food_1', type: 'food', group: '古城中部', day: 1, slot: 'noon' },
      { key: 'route_suzhou_cul_1', type: 'culture', group: '古城中部', day: 1, slot: 'evening' },
      { key: 'route_suzhou_attr_2', type: 'attractions', group: '平江路', day: 2, slot: 'morning' },
      { key: 'route_suzhou_food_2', type: 'food', group: '平江路', day: 2, slot: 'noon' },
      { key: 'route_suzhou_cul_2', type: 'culture', group: '平江路', day: 2, slot: 'evening' },
      { key: 'route_suzhou_attr_3', type: 'attractions', group: '古城西北', day: 3, slot: 'morning' },
      { key: 'route_suzhou_food_3', type: 'food', group: '古城西北', day: 3, slot: 'noon' },
      { key: 'route_suzhou_cul_3', type: 'culture', group: '古城西北', day: 3, slot: 'evening' },
      { key: 'route_suzhou_attr_4', type: 'attractions', group: '古城中部', day: 4, slot: 'morning' },
      { key: 'route_suzhou_food_4', type: 'food', group: '古城中部', day: 4, slot: 'noon' },
      { key: 'route_suzhou_attr_5', type: 'attractions', group: '古城中部', day: 1, slot: 'afternoon' },
      { key: 'route_suzhou_shop_1', type: 'shopping', group: '古城中部', day: 4, slot: 'evening' }
    ]
  },
  {
    id: 'hangzhou',
    cityId: 'hangzhou',
    cityKey: 'route_hangzhou_city',
    region: 'huadong',
    nameKey: 'route_hangzhou_name',
    descKey: 'route_hangzhou_desc',
    days: 4,
    difficulty: 'level_easy',
    tags: { main: ['nature', 'culture'], sub: ['mountain', 'tea', 'snack', 'noodle', 'folk', 'museum', 'opera', 'mall', 'cultural'] },
    items: [
      { key: 'route_hangzhou_attr_1', type: 'attractions', group: '西湖东线', day: 1, slot: 'morning' },
      { key: 'route_hangzhou_food_1', type: 'food', group: '西湖东线', day: 1, slot: 'noon' },
      { key: 'route_hangzhou_cul_1', type: 'culture', group: '西湖东线', day: 1, slot: 'evening' },
      { key: 'route_hangzhou_attr_2', type: 'attractions', group: '西湖南线', day: 2, slot: 'morning' },
      { key: 'route_hangzhou_food_2', type: 'food', group: '西湖南线', day: 2, slot: 'noon' },
      { key: 'route_hangzhou_cul_2', type: 'culture', group: '西湖南线', day: 2, slot: 'evening' },
      { key: 'route_hangzhou_attr_3', type: 'attractions', group: '西溪湿地', day: 3, slot: 'morning' },
      { key: 'route_hangzhou_food_3', type: 'food', group: '西溪湿地', day: 3, slot: 'noon' },
      { key: 'route_hangzhou_cul_3', type: 'culture', group: '西溪湿地', day: 3, slot: 'evening' },
      { key: 'route_hangzhou_attr_4', type: 'attractions', group: '西湖西线', day: 4, slot: 'morning' },
      { key: 'route_hangzhou_food_4', type: 'food', group: '西湖西线', day: 4, slot: 'noon' },
      { key: 'route_hangzhou_attr_5', type: 'attractions', group: '西湖西线', day: 4, slot: 'afternoon' },
      { key: 'route_hangzhou_shop_1', type: 'shopping', group: '西湖西线', day: 4, slot: 'evening' }
    ]
  },
  {
    id: 'yangzhou',
    cityId: 'yangzhou',
    cityKey: 'route_yangzhou_city',
    region: 'huadong',
    nameKey: 'route_yangzhou_name',
    descKey: 'route_yangzhou_desc',
    days: 4,
    difficulty: 'level_easy',
    tags: { main: ['culture', 'food'], sub: ['gudu', 'snack', 'noodle', 'tea', 'folk', 'opera', 'cultural', 'market'] },
    items: [
      { key: 'route_yangzhou_attr_1', type: 'attractions', group: '瘦西湖', day: 1, slot: 'morning' },
      { key: 'route_yangzhou_food_1', type: 'food', group: '瘦西湖', day: 1, slot: 'noon' },
      { key: 'route_yangzhou_cul_1', type: 'culture', group: '瘦西湖', day: 1, slot: 'evening' },
      { key: 'route_yangzhou_attr_2', type: 'attractions', group: '古城东关', day: 3, slot: 'morning' },
      { key: 'route_yangzhou_food_2', type: 'food', group: '古城东关', day: 3, slot: 'noon' },
      { key: 'route_yangzhou_cul_2', type: 'culture', group: '古城东关', day: 3, slot: 'evening' },
      { key: 'route_yangzhou_attr_3', type: 'attractions', group: '城北', day: 2, slot: 'morning' },
      { key: 'route_yangzhou_food_3', type: 'food', group: '城北', day: 2, slot: 'noon' },
      { key: 'route_yangzhou_cul_3', type: 'culture', group: '城北', day: 2, slot: 'evening' },
      { key: 'route_yangzhou_attr_4', type: 'attractions', group: '古城东关', day: 4, slot: 'morning' },
      { key: 'route_yangzhou_food_4', type: 'food', group: '古城东关', day: 4, slot: 'noon' },
      { key: 'route_yangzhou_attr_5', type: 'attractions', group: '古城东关', day: 4, slot: 'afternoon' },
      { key: 'route_yangzhou_shop_1', type: 'shopping', group: '古城东关', day: 4, slot: 'evening' }
    ]
  },
  {
    id: 'shaoxing',
    cityId: 'shaoxing',
    cityKey: 'route_shaoxing_city',
    region: 'huadong',
    nameKey: 'route_shaoxing_name',
    descKey: 'route_shaoxing_desc',
    days: 4,
    difficulty: 'level_easy',
    tags: { main: ['culture', 'history'], sub: ['gudu', 'folk', 'snack', 'noodle', 'calligraphy', 'museum', 'opera', 'market'] },
    items: [
      { key: 'route_shaoxing_attr_1', type: 'attractions', group: '鲁迅故里', day: 1, slot: 'morning' },
      { key: 'route_shaoxing_food_1', type: 'food', group: '鲁迅故里', day: 1, slot: 'noon' },
      { key: 'route_shaoxing_cul_1', type: 'culture', group: '鲁迅故里', day: 1, slot: 'evening' },
      { key: 'route_shaoxing_attr_2', type: 'attractions', group: '城东', day: 2, slot: 'morning' },
      { key: 'route_shaoxing_food_2', type: 'food', group: '城东', day: 2, slot: 'noon' },
      { key: 'route_shaoxing_cul_2', type: 'culture', group: '城东', day: 2, slot: 'evening' },
      { key: 'route_shaoxing_attr_3', type: 'attractions', group: '城郊', day: 3, slot: 'morning' },
      { key: 'route_shaoxing_food_3', type: 'food', group: '城郊', day: 3, slot: 'noon' },
      { key: 'route_shaoxing_cul_3', type: 'culture', group: '城郊', day: 3, slot: 'evening' },
      { key: 'route_shaoxing_attr_4', type: 'attractions', group: '古城中部', day: 4, slot: 'morning' },
      { key: 'route_shaoxing_food_4', type: 'food', group: '古城中部', day: 4, slot: 'noon' },
      { key: 'route_shaoxing_attr_5', type: 'attractions', group: '古城中部', day: 4, slot: 'afternoon' },
      { key: 'route_shaoxing_shop_1', type: 'shopping', group: '古城中部', day: 4, slot: 'evening' }
    ]
  },
  // ===== 第三步批量：华东 5 城（无锡/宁波/黄山/济南/泉州）=====
  {
    id: 'wuxi',
    cityId: 'wuxi',
    cityKey: 'route_wuxi_city',
    region: 'huadong',
    nameKey: 'route_wuxi_name',
    descKey: 'route_wuxi_desc',
    days: 4,
    difficulty: 'level_easy',
    tags: { main: ['nature', 'culture'], sub: ['mountain', 'snack', 'noodle', 'folk', 'museum', 'mall', 'tea', 'opera'] },
    items: [
      { key: 'route_wuxi_attr_1', type: 'attractions', group: '太湖', day: 1, slot: 'morning' },
      { key: 'route_wuxi_food_1', type: 'food', group: '太湖', day: 1, slot: 'noon' },
      { key: 'route_wuxi_cul_1', type: 'culture', group: '太湖', day: 1, slot: 'evening' },
      { key: 'route_wuxi_attr_2', type: 'attractions', group: '惠山', day: 2, slot: 'morning' },
      { key: 'route_wuxi_food_2', type: 'food', group: '惠山', day: 2, slot: 'noon' },
      { key: 'route_wuxi_cul_2', type: 'culture', group: '惠山', day: 2, slot: 'evening' },
      { key: 'route_wuxi_attr_3', type: 'attractions', group: '市区', day: 3, slot: 'morning' },
      { key: 'route_wuxi_food_3', type: 'food', group: '市区', day: 3, slot: 'noon' },
      { key: 'route_wuxi_cul_3', type: 'culture', group: '市区', day: 3, slot: 'evening' },
      { key: 'route_wuxi_attr_4', type: 'attractions', group: '灵山', day: 4, slot: 'morning' },
      { key: 'route_wuxi_food_4', type: 'food', group: '灵山', day: 4, slot: 'noon' },
      { key: 'route_wuxi_attr_5', type: 'attractions', group: '灵山', day: 4, slot: 'afternoon' },
      { key: 'route_wuxi_shop_1', type: 'shopping', group: '灵山', day: 4, slot: 'evening' }
    ]
  },
  {
    id: 'ningbo',
    cityId: 'ningbo',
    cityKey: 'route_ningbo_city',
    region: 'huadong',
    nameKey: 'route_ningbo_name',
    descKey: 'route_ningbo_desc',
    days: 4,
    difficulty: 'level_easy',
    tags: { main: ['culture', 'food'], sub: ['gudu', 'museum', 'snack', 'noodle', 'market', 'folk', 'mall', 'opera'] },
    items: [
      { key: 'route_ningbo_attr_1', type: 'attractions', group: '天一阁', day: 1, slot: 'morning' },
      { key: 'route_ningbo_food_1', type: 'food', group: '天一阁', day: 1, slot: 'noon' },
      { key: 'route_ningbo_cul_1', type: 'culture', group: '天一阁', day: 1, slot: 'evening' },
      { key: 'route_ningbo_attr_2', type: 'attractions', group: '三江口', day: 2, slot: 'morning' },
      { key: 'route_ningbo_food_2', type: 'food', group: '三江口', day: 2, slot: 'noon' },
      { key: 'route_ningbo_cul_2', type: 'culture', group: '三江口', day: 2, slot: 'evening' },
      { key: 'route_ningbo_attr_3', type: 'attractions', group: '东钱湖', day: 3, slot: 'morning' },
      { key: 'route_ningbo_food_3', type: 'food', group: '东钱湖', day: 3, slot: 'noon' },
      { key: 'route_ningbo_cul_3', type: 'culture', group: '东钱湖', day: 3, slot: 'evening' },
      { key: 'route_ningbo_attr_4', type: 'attractions', group: '月湖', day: 4, slot: 'morning' },
      { key: 'route_ningbo_food_4', type: 'food', group: '月湖', day: 4, slot: 'noon' },
      { key: 'route_ningbo_attr_5', type: 'attractions', group: '月湖', day: 4, slot: 'afternoon' },
      { key: 'route_ningbo_shop_1', type: 'shopping', group: '月湖', day: 4, slot: 'evening' }
    ]
  },
  {
    id: 'huangshan',
    cityId: 'huangshan',
    cityKey: 'route_huangshan_city',
    region: 'huadong',
    nameKey: 'route_huangshan_name',
    descKey: 'route_huangshan_desc',
    days: 4,
    difficulty: 'level_hard',
    tags: { main: ['nature', 'culture'], sub: ['mountain', 'snack', 'noodle', 'folk', 'tea', 'opera', 'cultural', 'market'] },
    items: [
      { key: 'route_huangshan_attr_1', type: 'attractions', group: '黄山风景区', day: 1, slot: 'morning' },
      { key: 'route_huangshan_food_1', type: 'food', group: '黄山风景区', day: 1, slot: 'noon' },
      { key: 'route_huangshan_cul_1', type: 'culture', group: '黄山风景区', day: 1, slot: 'evening' },
      { key: 'route_huangshan_attr_2', type: 'attractions', group: '黟县', day: 2, slot: 'morning' },
      { key: 'route_huangshan_food_2', type: 'food', group: '黟县', day: 2, slot: 'noon' },
      { key: 'route_huangshan_cul_2', type: 'culture', group: '黟县', day: 2, slot: 'evening' },
      { key: 'route_huangshan_attr_3', type: 'attractions', group: '黟县', day: 3, slot: 'morning' },
      { key: 'route_huangshan_food_3', type: 'food', group: '黟县', day: 3, slot: 'noon' },
      { key: 'route_huangshan_cul_3', type: 'culture', group: '黟县', day: 3, slot: 'evening' },
      { key: 'route_huangshan_attr_4', type: 'attractions', group: '屯溪', day: 4, slot: 'morning' },
      { key: 'route_huangshan_food_4', type: 'food', group: '屯溪', day: 4, slot: 'noon' },
      { key: 'route_huangshan_attr_5', type: 'attractions', group: '屯溪', day: 4, slot: 'afternoon' },
      { key: 'route_huangshan_shop_1', type: 'shopping', group: '屯溪', day: 4, slot: 'evening' }
    ]
  },
  {
    id: 'jinan',
    cityId: 'jinan',
    cityKey: 'route_jinan_city',
    region: 'huadong',
    nameKey: 'route_jinan_name',
    descKey: 'route_jinan_desc',
    days: 4,
    difficulty: 'level_easy',
    tags: { main: ['nature', 'culture'], sub: ['snack', 'noodle', 'folk', 'museum', 'tea', 'market', 'mall', 'opera'] },
    items: [
      { key: 'route_jinan_attr_1', type: 'attractions', group: '趵突泉', day: 1, slot: 'morning' },
      { key: 'route_jinan_food_1', type: 'food', group: '趵突泉', day: 1, slot: 'noon' },
      { key: 'route_jinan_cul_1', type: 'culture', group: '趵突泉', day: 1, slot: 'evening' },
      { key: 'route_jinan_attr_2', type: 'attractions', group: '大明湖', day: 2, slot: 'morning' },
      { key: 'route_jinan_food_2', type: 'food', group: '大明湖', day: 2, slot: 'noon' },
      { key: 'route_jinan_cul_2', type: 'culture', group: '大明湖', day: 2, slot: 'evening' },
      { key: 'route_jinan_attr_3', type: 'attractions', group: '千佛山', day: 3, slot: 'morning' },
      { key: 'route_jinan_food_3', type: 'food', group: '千佛山', day: 3, slot: 'noon' },
      { key: 'route_jinan_cul_3', type: 'culture', group: '千佛山', day: 3, slot: 'evening' },
      { key: 'route_jinan_attr_4', type: 'attractions', group: '泉城广场', day: 4, slot: 'morning' },
      { key: 'route_jinan_food_4', type: 'food', group: '泉城广场', day: 4, slot: 'noon' },
      { key: 'route_jinan_attr_5', type: 'attractions', group: '泉城广场', day: 4, slot: 'afternoon' },
      { key: 'route_jinan_shop_1', type: 'shopping', group: '泉城广场', day: 4, slot: 'evening' }
    ]
  },
  {
    id: 'quanzhou',
    cityId: 'quanzhou',
    cityKey: 'route_quanzhou_city',
    region: 'huadong',
    nameKey: 'route_quanzhou_name',
    descKey: 'route_quanzhou_desc',
    days: 4,
    difficulty: 'level_easy',
    tags: { main: ['culture', 'history'], sub: ['gudu', 'relic', 'folk', 'snack', 'noodle', 'tea', 'market', 'opera'] },
    items: [
      { key: 'route_quanzhou_attr_1', type: 'attractions', group: '古城西街', day: 1, slot: 'morning' },
      { key: 'route_quanzhou_food_1', type: 'food', group: '古城西街', day: 1, slot: 'noon' },
      { key: 'route_quanzhou_cul_1', type: 'culture', group: '古城西街', day: 1, slot: 'evening' },
      { key: 'route_quanzhou_attr_2', type: 'attractions', group: '清源山', day: 2, slot: 'morning' },
      { key: 'route_quanzhou_food_2', type: 'food', group: '清源山', day: 2, slot: 'noon' },
      { key: 'route_quanzhou_cul_2', type: 'culture', group: '清源山', day: 2, slot: 'evening' },
      { key: 'route_quanzhou_attr_3', type: 'attractions', group: '城南', day: 3, slot: 'morning' },
      { key: 'route_quanzhou_food_3', type: 'food', group: '城南', day: 3, slot: 'noon' },
      { key: 'route_quanzhou_cul_3', type: 'culture', group: '城南', day: 3, slot: 'evening' },
      { key: 'route_quanzhou_attr_4', type: 'attractions', group: '古城中山路', day: 4, slot: 'morning' },
      { key: 'route_quanzhou_food_4', type: 'food', group: '古城中山路', day: 4, slot: 'noon' },
      { key: 'route_quanzhou_attr_5', type: 'attractions', group: '古城中山路', day: 4, slot: 'afternoon' },
      { key: 'route_quanzhou_shop_1', type: 'shopping', group: '古城中山路', day: 4, slot: 'evening' }
    ]
  },
  // ===== 第三步批量：景德镇/厦门/青岛/洛阳/开封 =====
  {
    id: 'jingdezhen',
    cityId: 'jingdezhen',
    cityKey: 'route_jingdezhen_city',
    region: 'huazhong',
    nameKey: 'route_jingdezhen_name',
    descKey: 'route_jingdezhen_desc',
    days: 4,
    difficulty: 'level_easy',
    tags: { main: ['culture', 'food'], sub: ['cultural', 'folk', 'snack', 'noodle', 'market', 'museum', 'tea', 'ich'] },
    items: [
      { key: 'route_jingdezhen_attr_1', type: 'attractions', group: '古窑', day: 1, slot: 'morning' },
      { key: 'route_jingdezhen_food_1', type: 'food', group: '古窑', day: 1, slot: 'noon' },
      { key: 'route_jingdezhen_cul_1', type: 'culture', group: '古窑', day: 1, slot: 'evening' },
      { key: 'route_jingdezhen_attr_2', type: 'attractions', group: '瑶里远郊', day: 2, slot: 'morning' },
      { key: 'route_jingdezhen_food_2', type: 'food', group: '瑶里远郊', day: 2, slot: 'noon' },
      { key: 'route_jingdezhen_cul_2', type: 'culture', group: '瑶里远郊', day: 2, slot: 'evening' },
      { key: 'route_jingdezhen_attr_3', type: 'attractions', group: '市区', day: 3, slot: 'morning' },
      { key: 'route_jingdezhen_food_3', type: 'food', group: '市区', day: 3, slot: 'noon' },
      { key: 'route_jingdezhen_cul_3', type: 'culture', group: '市区', day: 3, slot: 'evening' },
      { key: 'route_jingdezhen_attr_4', type: 'attractions', group: '三宝', day: 4, slot: 'morning' },
      { key: 'route_jingdezhen_food_4', type: 'food', group: '三宝', day: 4, slot: 'noon' },
      { key: 'route_jingdezhen_attr_5', type: 'attractions', group: '三宝', day: 4, slot: 'afternoon' },
      { key: 'route_jingdezhen_shop_1', type: 'shopping', group: '三宝', day: 4, slot: 'evening' }
    ]
  },
  {
    id: 'xiamen',
    cityId: 'xiamen',
    cityKey: 'route_xiamen_city',
    region: 'huadong',
    nameKey: 'route_xiamen_name',
    descKey: 'route_xiamen_desc',
    days: 4,
    difficulty: 'level_easy',
    tags: { main: ['nature', 'culture'], sub: ['coast', 'snack', 'noodle', 'folk', 'market', 'cultural', 'mall', 'modern', 'opera'] },
    items: [
      { key: 'route_xiamen_attr_1', type: 'attractions', group: '鼓浪屿', day: 1, slot: 'morning' },
      { key: 'route_xiamen_food_1', type: 'food', group: '鼓浪屿', day: 1, slot: 'noon' },
      { key: 'route_xiamen_cul_1', type: 'culture', group: '鼓浪屿', day: 1, slot: 'evening' },
      { key: 'route_xiamen_attr_2', type: 'attractions', group: '厦港', day: 2, slot: 'morning' },
      { key: 'route_xiamen_food_2', type: 'food', group: '厦港', day: 2, slot: 'noon' },
      { key: 'route_xiamen_cul_2', type: 'culture', group: '厦港', day: 2, slot: 'evening' },
      { key: 'route_xiamen_attr_3', type: 'attractions', group: '环岛路', day: 3, slot: 'morning' },
      { key: 'route_xiamen_food_3', type: 'food', group: '环岛路', day: 3, slot: 'noon' },
      { key: 'route_xiamen_cul_3', type: 'culture', group: '环岛路', day: 3, slot: 'evening' },
      { key: 'route_xiamen_attr_4', type: 'attractions', group: '集美', day: 4, slot: 'morning' },
      { key: 'route_xiamen_food_4', type: 'food', group: '集美', day: 4, slot: 'noon' },
      { key: 'route_xiamen_attr_5', type: 'attractions', group: '集美', day: 4, slot: 'afternoon' },
      { key: 'route_xiamen_shop_1', type: 'shopping', group: '集美', day: 4, slot: 'evening' }
    ]
  },
  {
    id: 'qingdao',
    cityId: 'qingdao',
    cityKey: 'route_qingdao_city',
    region: 'huadong',
    nameKey: 'route_qingdao_name',
    descKey: 'route_qingdao_desc',
    days: 4,
    difficulty: 'level_easy',
    tags: { main: ['nature', 'food'], sub: ['coast', 'snack', 'noodle', 'folk', 'modern', 'market', 'mall', 'mountain'] },
    items: [
      { key: 'route_qingdao_attr_1', type: 'attractions', group: '栈桥湾', day: 1, slot: 'morning' },
      { key: 'route_qingdao_food_1', type: 'food', group: '栈桥湾', day: 1, slot: 'noon' },
      { key: 'route_qingdao_cul_1', type: 'culture', group: '栈桥湾', day: 1, slot: 'evening' },
      { key: 'route_qingdao_attr_2', type: 'attractions', group: '八大关', day: 2, slot: 'morning' },
      { key: 'route_qingdao_food_2', type: 'food', group: '八大关', day: 2, slot: 'noon' },
      { key: 'route_qingdao_cul_2', type: 'culture', group: '八大关', day: 2, slot: 'evening' },
      { key: 'route_qingdao_attr_3', type: 'attractions', group: '崂山远郊', day: 3, slot: 'morning' },
      { key: 'route_qingdao_food_3', type: 'food', group: '崂山远郊', day: 3, slot: 'evening' },
      { key: 'route_qingdao_cul_3', type: 'culture', group: '崂山远郊', day: 3, slot: 'afternoon' },
      { key: 'route_qingdao_attr_4', type: 'attractions', group: '市南', day: 4, slot: 'morning' },
      { key: 'route_qingdao_food_4', type: 'food', group: '市南', day: 4, slot: 'noon' },
      { key: 'route_qingdao_attr_5', type: 'attractions', group: '市南', day: 4, slot: 'afternoon' },
      { key: 'route_qingdao_shop_1', type: 'shopping', group: '市南', day: 4, slot: 'evening' }
    ]
  },
  {
    id: 'luoyang',
    cityId: 'luoyang',
    cityKey: 'route_luoyang_city',
    region: 'huazhong',
    nameKey: 'route_luoyang_name',
    descKey: 'route_luoyang_desc',
    days: 4,
    difficulty: 'level_medium',
    tags: { main: ['history', 'culture'], sub: ['gudu', 'relic', 'museum', 'snack', 'noodle', 'folk', 'market', 'opera'] },
    items: [
      { key: 'route_luoyang_attr_1', type: 'attractions', group: '龙门', day: 1, slot: 'morning' },
      { key: 'route_luoyang_food_1', type: 'food', group: '龙门', day: 1, slot: 'noon' },
      { key: 'route_luoyang_cul_1', type: 'culture', group: '龙门', day: 1, slot: 'evening' },
      { key: 'route_luoyang_attr_2', type: 'attractions', group: '老城', day: 2, slot: 'morning' },
      { key: 'route_luoyang_food_2', type: 'food', group: '老城', day: 2, slot: 'noon' },
      { key: 'route_luoyang_cul_2', type: 'culture', group: '老城', day: 2, slot: 'evening' },
      { key: 'route_luoyang_attr_3', type: 'attractions', group: '白马寺', day: 3, slot: 'morning' },
      { key: 'route_luoyang_food_3', type: 'food', group: '白马寺', day: 3, slot: 'noon' },
      { key: 'route_luoyang_cul_3', type: 'culture', group: '白马寺', day: 3, slot: 'evening' },
      { key: 'route_luoyang_attr_4', type: 'attractions', group: '洛龙', day: 4, slot: 'morning' },
      { key: 'route_luoyang_food_4', type: 'food', group: '洛龙', day: 4, slot: 'noon' },
      { key: 'route_luoyang_attr_5', type: 'attractions', group: '洛龙', day: 4, slot: 'afternoon' },
      { key: 'route_luoyang_shop_1', type: 'shopping', group: '老城', day: 2, slot: 'afternoon' }
    ]
  },
  {
    id: 'kaifeng',
    cityId: 'kaifeng',
    cityKey: 'route_kaifeng_city',
    region: 'huazhong',
    nameKey: 'route_kaifeng_name',
    descKey: 'route_kaifeng_desc',
    days: 4,
    difficulty: 'level_easy',
    tags: { main: ['history', 'culture'], sub: ['gudu', 'relic', 'snack', 'noodle', 'folk', 'nightmarket', 'museum', 'ich'] },
    items: [
      { key: 'route_kaifeng_attr_1', type: 'attractions', group: '龙亭', day: 1, slot: 'morning' },
      { key: 'route_kaifeng_food_1', type: 'food', group: '龙亭', day: 1, slot: 'noon' },
      { key: 'route_kaifeng_cul_1', type: 'culture', group: '龙亭', day: 1, slot: 'evening' },
      { key: 'route_kaifeng_attr_2', type: 'attractions', group: '鼓楼', day: 3, slot: 'morning' },
      { key: 'route_kaifeng_food_2', type: 'food', group: '鼓楼', day: 3, slot: 'noon' },
      { key: 'route_kaifeng_cul_2', type: 'culture', group: '鼓楼', day: 3, slot: 'evening' },
      { key: 'route_kaifeng_attr_3', type: 'attractions', group: '龙亭', day: 2, slot: 'morning' },
      { key: 'route_kaifeng_food_3', type: 'food', group: '龙亭', day: 2, slot: 'noon' },
      { key: 'route_kaifeng_cul_3', type: 'culture', group: '龙亭', day: 2, slot: 'evening' },
      { key: 'route_kaifeng_attr_4', type: 'attractions', group: '宋都', day: 4, slot: 'morning' },
      { key: 'route_kaifeng_food_4', type: 'food', group: '宋都', day: 4, slot: 'noon' },
      { key: 'route_kaifeng_attr_5', type: 'attractions', group: '宋都', day: 4, slot: 'afternoon' },
      { key: 'route_kaifeng_shop_1', type: 'shopping', group: '宋都', day: 4, slot: 'evening' }
    ]
  },
  // ===== 第三步批量：华中 5 城（武汉/郑州/合肥/长沙/张家界）=====
  {
    id: 'wuhan',
    cityId: 'wuhan',
    cityKey: 'route_wuhan_city',
    region: 'huazhong',
    nameKey: 'route_wuhan_name',
    descKey: 'route_wuhan_desc',
    days: 4,
    difficulty: 'level_easy',
    tags: { main: ['history', 'food'], sub: ['modern', 'museum', 'snack', 'noodle', 'folk', 'market', 'mall', 'opera'] },
    items: [
      { key: 'route_wuhan_attr_1', type: 'attractions', group: '武昌', day: 1, slot: 'morning' },
      { key: 'route_wuhan_food_1', type: 'food', group: '武昌', day: 1, slot: 'noon' },
      { key: 'route_wuhan_cul_1', type: 'culture', group: '武昌', day: 1, slot: 'evening' },
      { key: 'route_wuhan_attr_2', type: 'attractions', group: '汉口', day: 2, slot: 'morning' },
      { key: 'route_wuhan_food_2', type: 'food', group: '汉口', day: 2, slot: 'noon' },
      { key: 'route_wuhan_cul_2', type: 'culture', group: '汉口', day: 2, slot: 'evening' },
      { key: 'route_wuhan_attr_3', type: 'attractions', group: '汉阳', day: 3, slot: 'morning' },
      { key: 'route_wuhan_food_3', type: 'food', group: '汉阳', day: 3, slot: 'noon' },
      { key: 'route_wuhan_cul_3', type: 'culture', group: '汉阳', day: 3, slot: 'evening' },
      { key: 'route_wuhan_attr_4', type: 'attractions', group: '东湖', day: 4, slot: 'morning' },
      { key: 'route_wuhan_food_4', type: 'food', group: '东湖', day: 4, slot: 'noon' },
      { key: 'route_wuhan_attr_5', type: 'attractions', group: '东湖', day: 4, slot: 'afternoon' },
      { key: 'route_wuhan_shop_1', type: 'shopping', group: '东湖', day: 4, slot: 'evening' }
    ]
  },
  {
    id: 'zhengzhou',
    cityId: 'zhengzhou',
    cityKey: 'route_zhengzhou_city',
    region: 'huazhong',
    nameKey: 'route_zhengzhou_name',
    descKey: 'route_zhengzhou_desc',
    days: 4,
    difficulty: 'level_medium',
    tags: { main: ['history', 'culture'], sub: ['gudu', 'relic', 'museum', 'snack', 'noodle', 'folk', 'market', 'opera'] },
    items: [
      { key: 'route_zhengzhou_attr_1', type: 'attractions', group: '登封远郊', day: 1, slot: 'morning' },
      { key: 'route_zhengzhou_food_1', type: 'food', group: '登封远郊', day: 1, slot: 'noon' },
      { key: 'route_zhengzhou_cul_1', type: 'culture', group: '登封远郊', day: 1, slot: 'evening' },
      { key: 'route_zhengzhou_attr_2', type: 'attractions', group: '市区', day: 2, slot: 'morning' },
      { key: 'route_zhengzhou_food_2', type: 'food', group: '市区', day: 2, slot: 'noon' },
      { key: 'route_zhengzhou_cul_2', type: 'culture', group: '市区', day: 2, slot: 'evening' },
      { key: 'route_zhengzhou_attr_3', type: 'attractions', group: '黄河远郊', day: 3, slot: 'morning' },
      { key: 'route_zhengzhou_food_3', type: 'food', group: '黄河远郊', day: 3, slot: 'noon' },
      { key: 'route_zhengzhou_cul_3', type: 'culture', group: '黄河远郊', day: 3, slot: 'evening' },
      { key: 'route_zhengzhou_attr_4', type: 'attractions', group: '商城', day: 4, slot: 'morning' },
      { key: 'route_zhengzhou_food_4', type: 'food', group: '商城', day: 4, slot: 'noon' },
      { key: 'route_zhengzhou_attr_5', type: 'attractions', group: '商城', day: 4, slot: 'afternoon' },
      { key: 'route_zhengzhou_shop_1', type: 'shopping', group: '商城', day: 4, slot: 'evening' }
    ]
  },
  {
    id: 'hefei',
    cityId: 'hefei',
    cityKey: 'route_hefei_city',
    region: 'huazhong',
    nameKey: 'route_hefei_name',
    descKey: 'route_hefei_desc',
    days: 4,
    difficulty: 'level_easy',
    tags: { main: ['culture', 'nature'], sub: ['museum', 'snack', 'noodle', 'folk', 'market', 'mall', 'mountain', 'opera'] },
    items: [
      { key: 'route_hefei_attr_1', type: 'attractions', group: '包河', day: 1, slot: 'morning' },
      { key: 'route_hefei_food_1', type: 'food', group: '包河', day: 1, slot: 'noon' },
      { key: 'route_hefei_cul_1', type: 'culture', group: '包河', day: 1, slot: 'evening' },
      { key: 'route_hefei_attr_2', type: 'attractions', group: '庐阳', day: 2, slot: 'morning' },
      { key: 'route_hefei_food_2', type: 'food', group: '庐阳', day: 2, slot: 'noon' },
      { key: 'route_hefei_cul_2', type: 'culture', group: '庐阳', day: 2, slot: 'evening' },
      { key: 'route_hefei_attr_3', type: 'attractions', group: '巢湖远郊', day: 3, slot: 'morning' },
      { key: 'route_hefei_food_3', type: 'food', group: '巢湖远郊', day: 3, slot: 'noon' },
      { key: 'route_hefei_cul_3', type: 'culture', group: '巢湖远郊', day: 3, slot: 'evening' },
      { key: 'route_hefei_attr_4', type: 'attractions', group: '政务区', day: 4, slot: 'morning' },
      { key: 'route_hefei_food_4', type: 'food', group: '政务区', day: 4, slot: 'noon' },
      { key: 'route_hefei_attr_5', type: 'attractions', group: '政务区', day: 4, slot: 'afternoon' },
      { key: 'route_hefei_shop_1', type: 'shopping', group: '政务区', day: 4, slot: 'evening' }
    ]
  },
  {
    id: 'changsha',
    cityId: 'changsha',
    cityKey: 'route_changsha_city',
    region: 'huazhong',
    nameKey: 'route_changsha_name',
    descKey: 'route_changsha_desc',
    days: 4,
    difficulty: 'level_easy',
    tags: { main: ['food', 'culture'], sub: ['snack', 'noodle', 'nightmarket', 'folk', 'museum', 'market', 'mall', 'opera'] },
    items: [
      { key: 'route_changsha_attr_1', type: 'attractions', group: '岳麓山', day: 1, slot: 'morning' },
      { key: 'route_changsha_food_1', type: 'food', group: '岳麓山', day: 1, slot: 'noon' },
      { key: 'route_changsha_cul_1', type: 'culture', group: '岳麓山', day: 1, slot: 'evening' },
      { key: 'route_changsha_attr_2', type: 'attractions', group: '天心', day: 2, slot: 'morning' },
      { key: 'route_changsha_food_2', type: 'food', group: '天心', day: 2, slot: 'noon' },
      { key: 'route_changsha_cul_2', type: 'culture', group: '天心', day: 2, slot: 'evening' },
      { key: 'route_changsha_attr_3', type: 'attractions', group: '开福', day: 3, slot: 'morning' },
      { key: 'route_changsha_food_3', type: 'food', group: '开福', day: 3, slot: 'noon' },
      { key: 'route_changsha_cul_3', type: 'culture', group: '开福', day: 3, slot: 'evening' },
      { key: 'route_changsha_attr_4', type: 'attractions', group: '橘子洲', day: 4, slot: 'morning' },
      { key: 'route_changsha_food_4', type: 'food', group: '橘子洲', day: 4, slot: 'noon' },
      { key: 'route_changsha_attr_5', type: 'attractions', group: '橘子洲', day: 4, slot: 'afternoon' },
      { key: 'route_changsha_attr_6', type: 'attractions', group: '洋湖', day: 3, slot: 'afternoon' },
      { key: 'route_changsha_shop_1', type: 'shopping', group: '橘子洲', day: 4, slot: 'evening' }
    ]
  },
  {
    id: 'zhangjiajie',
    cityId: 'zhangjiajie',
    cityKey: 'route_zhangjiajie_city',
    region: 'huazhong',
    nameKey: 'route_zhangjiajie_name',
    descKey: 'route_zhangjiajie_desc',
    days: 4,
    difficulty: 'level_hard',
    tags: { main: ['nature'], sub: ['mountain', 'folk', 'snack', 'noodle', 'market', 'cultural', 'opera'] },
    items: [
      { key: 'route_zhangjiajie_attr_1', type: 'attractions', group: '武陵源', day: 1, slot: 'morning' },
      { key: 'route_zhangjiajie_food_1', type: 'food', group: '武陵源', day: 1, slot: 'noon' },
      { key: 'route_zhangjiajie_cul_1', type: 'culture', group: '武陵源', day: 1, slot: 'evening' },
      { key: 'route_zhangjiajie_attr_2', type: 'attractions', group: '天门山', day: 4, slot: 'morning' },
      { key: 'route_zhangjiajie_food_2', type: 'food', group: '天门山', day: 4, slot: 'noon' },
      { key: 'route_zhangjiajie_cul_2', type: 'culture', group: '天门山', day: 4, slot: 'evening' },
      { key: 'route_zhangjiajie_attr_3', type: 'attractions', group: '武陵源', day: 3, slot: 'morning' },
      { key: 'route_zhangjiajie_food_3', type: 'food', group: '武陵源', day: 3, slot: 'noon' },
      { key: 'route_zhangjiajie_cul_3', type: 'culture', group: '武陵源', day: 3, slot: 'evening' },
      { key: 'route_zhangjiajie_attr_4', type: 'attractions', group: '武陵源', day: 2, slot: 'morning' },
      { key: 'route_zhangjiajie_food_4', type: 'food', group: '武陵源', day: 2, slot: 'noon' },
      { key: 'route_zhangjiajie_attr_5', type: 'attractions', group: '武陵源', day: 2, slot: 'afternoon' },
      { key: 'route_zhangjiajie_shop_1', type: 'shopping', group: '武陵源', day: 2, slot: 'evening' }
    ]
  },
  // ===== 第三步批量：上饶/九江/凤凰古城/广州/深圳 =====
  {
    id: 'shangrao',
    cityId: 'shangrao',
    cityKey: 'route_shangrao_city',
    region: 'huazhong',
    nameKey: 'route_shangrao_name',
    descKey: 'route_shangrao_desc',
    days: 4,
    difficulty: 'level_medium',
    tags: { main: ['nature', 'culture'], sub: ['mountain', 'snack', 'noodle', 'folk', 'tea', 'market', 'opera'] },
    items: [
      { key: 'route_shangrao_attr_1', type: 'attractions', group: '三清山', day: 1, slot: 'morning' },
      { key: 'route_shangrao_food_1', type: 'food', group: '三清山', day: 1, slot: 'noon' },
      { key: 'route_shangrao_cul_1', type: 'culture', group: '三清山', day: 1, slot: 'evening' },
      { key: 'route_shangrao_attr_2', type: 'attractions', group: '婺源', day: 2, slot: 'morning' },
      { key: 'route_shangrao_food_2', type: 'food', group: '婺源', day: 2, slot: 'noon' },
      { key: 'route_shangrao_cul_2', type: 'culture', group: '婺源', day: 2, slot: 'evening' },
      { key: 'route_shangrao_attr_3', type: 'attractions', group: '龟峰', day: 3, slot: 'morning' },
      { key: 'route_shangrao_food_3', type: 'food', group: '龟峰', day: 3, slot: 'noon' },
      { key: 'route_shangrao_cul_3', type: 'culture', group: '龟峰', day: 3, slot: 'evening' },
      { key: 'route_shangrao_attr_4', type: 'attractions', group: '市区', day: 4, slot: 'morning' },
      { key: 'route_shangrao_food_4', type: 'food', group: '市区', day: 4, slot: 'noon' },
      { key: 'route_shangrao_attr_5', type: 'attractions', group: '市区', day: 4, slot: 'afternoon' },
      { key: 'route_shangrao_shop_1', type: 'shopping', group: '市区', day: 4, slot: 'evening' }
    ]
  },
  {
    id: 'jiujiang',
    cityId: 'jiujiang',
    cityKey: 'route_jiujiang_city',
    region: 'huazhong',
    nameKey: 'route_jiujiang_name',
    descKey: 'route_jiujiang_desc',
    days: 4,
    difficulty: 'level_medium',
    tags: { main: ['nature', 'culture'], sub: ['mountain', 'snack', 'noodle', 'folk', 'tea', 'market', 'museum'] },
    items: [
      { key: 'route_jiujiang_attr_1', type: 'attractions', group: '庐山', day: 1, slot: 'morning' },
      { key: 'route_jiujiang_food_1', type: 'food', group: '庐山', day: 1, slot: 'noon' },
      { key: 'route_jiujiang_cul_1', type: 'culture', group: '庐山', day: 1, slot: 'evening' },
      { key: 'route_jiujiang_attr_2', type: 'attractions', group: '浔阳', day: 2, slot: 'morning' },
      { key: 'route_jiujiang_food_2', type: 'food', group: '浔阳', day: 2, slot: 'noon' },
      { key: 'route_jiujiang_cul_2', type: 'culture', group: '浔阳', day: 2, slot: 'evening' },
      { key: 'route_jiujiang_attr_3', type: 'attractions', group: '庐山西海', day: 3, slot: 'morning' },
      { key: 'route_jiujiang_food_3', type: 'food', group: '庐山西海', day: 3, slot: 'noon' },
      { key: 'route_jiujiang_cul_3', type: 'culture', group: '庐山西海', day: 3, slot: 'evening' },
      { key: 'route_jiujiang_attr_4', type: 'attractions', group: '市区', day: 4, slot: 'morning' },
      { key: 'route_jiujiang_food_4', type: 'food', group: '市区', day: 4, slot: 'noon' },
      { key: 'route_jiujiang_attr_5', type: 'attractions', group: '市区', day: 4, slot: 'afternoon' },
      { key: 'route_jiujiang_shop_1', type: 'shopping', group: '市区', day: 4, slot: 'evening' }
    ]
  },
  {
    id: 'fenghuang',
    cityId: 'fenghuang',
    cityKey: 'route_fenghuang_city',
    region: 'huazhong',
    nameKey: 'route_fenghuang_name',
    descKey: 'route_fenghuang_desc',
    days: 4,
    difficulty: 'level_easy',
    tags: { main: ['culture', 'nature'], sub: ['folk', 'snack', 'noodle', 'market', 'opera', 'ich', 'cultural'] },
    items: [
      { key: 'route_fenghuang_attr_1', type: 'attractions', group: '古城沱江', day: 1, slot: 'morning' },
      { key: 'route_fenghuang_food_1', type: 'food', group: '古城沱江', day: 1, slot: 'noon' },
      { key: 'route_fenghuang_cul_1', type: 'culture', group: '古城沱江', day: 1, slot: 'evening' },
      { key: 'route_fenghuang_attr_2', type: 'attractions', group: '古城东', day: 2, slot: 'morning' },
      { key: 'route_fenghuang_food_2', type: 'food', group: '古城东', day: 2, slot: 'noon' },
      { key: 'route_fenghuang_cul_2', type: 'culture', group: '古城东', day: 2, slot: 'evening' },
      { key: 'route_fenghuang_attr_3', type: 'attractions', group: '苗寨远郊', day: 3, slot: 'morning' },
      { key: 'route_fenghuang_food_3', type: 'food', group: '苗寨远郊', day: 3, slot: 'noon' },
      { key: 'route_fenghuang_cul_3', type: 'culture', group: '苗寨远郊', day: 3, slot: 'evening' },
      { key: 'route_fenghuang_attr_4', type: 'attractions', group: '古城北', day: 4, slot: 'morning' },
      { key: 'route_fenghuang_food_4', type: 'food', group: '古城北', day: 4, slot: 'noon' },
      { key: 'route_fenghuang_attr_5', type: 'attractions', group: '古城北', day: 4, slot: 'afternoon' },
      { key: 'route_fenghuang_shop_1', type: 'shopping', group: '古城北', day: 4, slot: 'evening' }
    ]
  },
  {
    id: 'guangzhou',
    cityId: 'guangzhou',
    cityKey: 'route_guangzhou_city',
    region: 'huanan',
    nameKey: 'route_guangzhou_name',
    descKey: 'route_guangzhou_desc',
    days: 4,
    difficulty: 'level_easy',
    tags: { main: ['food', 'culture'], sub: ['cantonese', 'snack', 'noodle', 'modern', 'museum', 'mall', 'market', 'folk', 'opera'] },
    items: [
      { key: 'route_guangzhou_attr_1', type: 'attractions', group: '越秀', day: 1, slot: 'morning' },
      { key: 'route_guangzhou_food_1', type: 'food', group: '越秀', day: 1, slot: 'noon' },
      { key: 'route_guangzhou_cul_1', type: 'culture', group: '越秀', day: 1, slot: 'evening' },
      { key: 'route_guangzhou_attr_2', type: 'attractions', group: '荔湾', day: 2, slot: 'morning' },
      { key: 'route_guangzhou_food_2', type: 'food', group: '荔湾', day: 2, slot: 'noon' },
      { key: 'route_guangzhou_cul_2', type: 'culture', group: '荔湾', day: 2, slot: 'evening' },
      { key: 'route_guangzhou_attr_3', type: 'attractions', group: '荔湾', day: 3, slot: 'morning' },
      { key: 'route_guangzhou_food_3', type: 'food', group: '荔湾', day: 3, slot: 'noon' },
      { key: 'route_guangzhou_cul_3', type: 'culture', group: '荔湾', day: 3, slot: 'evening' },
      { key: 'route_guangzhou_attr_4', type: 'attractions', group: '天河', day: 4, slot: 'morning' },
      { key: 'route_guangzhou_food_4', type: 'food', group: '天河', day: 4, slot: 'noon' },
      { key: 'route_guangzhou_attr_5', type: 'attractions', group: '天河', day: 4, slot: 'afternoon' },
      { key: 'route_guangzhou_shop_1', type: 'shopping', group: '天河', day: 4, slot: 'evening' }
    ]
  },
  {
    id: 'shenzhen',
    cityId: 'shenzhen',
    cityKey: 'route_shenzhen_city',
    region: 'huanan',
    nameKey: 'route_shenzhen_name',
    descKey: 'route_shenzhen_desc',
    days: 5,
    difficulty: 'level_easy',
    // 深圳以科技/现代都市为核心吸引力，自然只是配角。
    // 注意 'modern' 是 history 的**二级**标签（pref code 里没有 modern 主类），
    // 放在 main 首位会让卡片取不到主类译名、回落到下一个能取到译名的标签（原来显示成 Nature）。
    tags: { main: ['tech', 'shopping', 'nature'], sub: ['coast', 'modern', 'snack', 'mall', 'market', 'museum', 'cultural', 'folk', 'robot', 'drone', 'autodrive'] },
    items: [
      { key: 'route_shenzhen_attr_1', type: 'attractions', group: '福田', day: 1, slot: 'morning' },
      { key: 'route_shenzhen_food_1', type: 'food', group: '福田', day: 1, slot: 'noon' },
      { key: 'route_shenzhen_cul_1', type: 'culture', group: '福田', day: 1, slot: 'evening' },
      { key: 'route_shenzhen_attr_2', type: 'attractions', group: '南山', day: 2, slot: 'morning' },
      { key: 'route_shenzhen_food_2', type: 'food', group: '南山', day: 2, slot: 'noon' },
      { key: 'route_shenzhen_cul_2', type: 'culture', group: '南山', day: 2, slot: 'evening' },
      { key: 'route_shenzhen_attr_3', type: 'attractions', group: '大鹏远郊', day: 3, slot: 'morning' },
      { key: 'route_shenzhen_food_3', type: 'food', group: '大鹏远郊', day: 3, slot: 'noon' },
      { key: 'route_shenzhen_cul_3', type: 'culture', group: '大鹏远郊', day: 3, slot: 'evening' },
      { key: 'route_shenzhen_cul_4', type: 'culture', group: '龙华', day: 1, slot: 'afternoon' },
      { key: 'route_shenzhen_attr_4', type: 'attractions', group: '福田', day: 4, slot: 'morning' },
      { key: 'route_shenzhen_food_4', type: 'food', group: '福田', day: 4, slot: 'noon' },
      { key: 'route_shenzhen_attr_5', type: 'attractions', group: '福田', day: 4, slot: 'afternoon' },
      { key: 'route_shenzhen_attr_6', type: 'attractions', group: '大鹏远郊', day: 3, slot: 'afternoon' },
      { key: 'route_shenzhen_shop_1', type: 'shopping', group: '福田', day: 4, slot: 'evening' },
      // 科技体验 3 条：插在原有 4 天框架的下午/晚上，不新增天数、不打乱原有时段
      //   Day2 下午（南山，与当天景点同区）：无人驾驶出租车
      //   Day2 晚上（南山/深圳湾）：无人机配送
      //   Day4 晚上（福田，与当天购物同区）：机器人酒店
      { key: 'route_shenzhen_tech_1', type: 'tech', group: '南山', day: 2, slot: 'afternoon' },
      { key: 'route_shenzhen_tech_2', type: 'tech', group: '南山', day: 2, slot: 'evening' },
      { key: 'route_shenzhen_tech_3', type: 'tech', group: '福田', day: 4, slot: 'evening' },
      // Day 5 · 东部华侨城（盐田区，深圳东部；与大鹏同方向但独立成日，避免与市区混排折返）
      { key: 'route_shenzhen_attr_7', type: 'attractions', group: '东部华侨城', day: 5, slot: 'morning' },
      { key: 'route_shenzhen_food_5', type: 'food', group: '东部华侨城', day: 5, slot: 'noon' },
      { key: 'route_shenzhen_attr_8', type: 'attractions', group: '东部华侨城', day: 5, slot: 'afternoon' }
    ]
  },
  // ===== 第三步批量：华南 5 城（潮州/香港/海口/三亚/桂林）=====
  {
    id: 'chaozhou',
    cityId: 'chaozhou',
    cityKey: 'route_chaozhou_city',
    region: 'huanan',
    nameKey: 'route_chaozhou_name',
    descKey: 'route_chaozhou_desc',
    days: 4,
    difficulty: 'level_easy',
    tags: { main: ['culture', 'food'], sub: ['gudu', 'folk', 'snack', 'noodle', 'tea', 'opera', 'ich', 'market', 'cantonese'] },
    items: [
      { key: 'route_chaozhou_attr_1', type: 'attractions', group: '广济桥', day: 1, slot: 'morning' },
      { key: 'route_chaozhou_food_1', type: 'food', group: '广济桥', day: 1, slot: 'noon' },
      { key: 'route_chaozhou_cul_1', type: 'culture', group: '广济桥', day: 1, slot: 'evening' },
      { key: 'route_chaozhou_attr_2', type: 'attractions', group: '古城', day: 2, slot: 'morning' },
      { key: 'route_chaozhou_food_2', type: 'food', group: '古城', day: 2, slot: 'noon' },
      { key: 'route_chaozhou_cul_2', type: 'culture', group: '古城', day: 2, slot: 'evening' },
      { key: 'route_chaozhou_attr_3', type: 'attractions', group: '凤凰山', day: 4, slot: 'morning' },
      { key: 'route_chaozhou_food_3', type: 'food', group: '凤凰山', day: 4, slot: 'noon' },
      { key: 'route_chaozhou_cul_3', type: 'culture', group: '凤凰山', day: 4, slot: 'evening' },
      { key: 'route_chaozhou_attr_4', type: 'attractions', group: '古城', day: 3, slot: 'morning' },
      { key: 'route_chaozhou_food_4', type: 'food', group: '古城', day: 3, slot: 'noon' },
      { key: 'route_chaozhou_attr_5', type: 'attractions', group: '古城', day: 3, slot: 'afternoon' },
      { key: 'route_chaozhou_shop_1', type: 'shopping', group: '古城', day: 3, slot: 'evening' }
    ]
  },
  {
    id: 'hongkong',
    cityId: 'hongkong',
    cityKey: 'route_hongkong_city',
    region: 'huanan',
    nameKey: 'route_hongkong_name',
    descKey: 'route_hongkong_desc',
    days: 4,
    difficulty: 'level_easy',
    // 同类问题：'modern' 不是主类 code，会导致卡片标签错位（原来显示成 Food）。香港主打购物 + 美食。
    tags: { main: ['shopping', 'food'], sub: ['coast', 'modern', 'snack', 'mall', 'dutyfree', 'market', 'museum', 'folk', 'cantonese'] },
    items: [
      { key: 'route_hongkong_attr_1', type: 'attractions', group: '维港', day: 1, slot: 'morning' },
      { key: 'route_hongkong_food_1', type: 'food', group: '维港', day: 1, slot: 'noon' },
      { key: 'route_hongkong_cul_1', type: 'culture', group: '维港', day: 1, slot: 'evening' },
      { key: 'route_hongkong_attr_2', type: 'attractions', group: '太平山', day: 2, slot: 'morning' },
      { key: 'route_hongkong_food_2', type: 'food', group: '太平山', day: 2, slot: 'noon' },
      { key: 'route_hongkong_cul_2', type: 'culture', group: '太平山', day: 2, slot: 'evening' },
      { key: 'route_hongkong_attr_3', type: 'attractions', group: '离岛', day: 3, slot: 'morning' },
      { key: 'route_hongkong_food_3', type: 'food', group: '离岛', day: 3, slot: 'noon' },
      { key: 'route_hongkong_cul_3', type: 'culture', group: '离岛', day: 3, slot: 'evening' },
      { key: 'route_hongkong_attr_4', type: 'attractions', group: '九龙', day: 4, slot: 'morning' },
      { key: 'route_hongkong_food_4', type: 'food', group: '九龙', day: 4, slot: 'noon' },
      { key: 'route_hongkong_attr_5', type: 'attractions', group: '九龙', day: 4, slot: 'afternoon' },
      { key: 'route_hongkong_shop_2', type: 'shopping', group: '九龙', day: 4, slot: 'afternoon' },
      { key: 'route_hongkong_shop_1', type: 'shopping', group: '九龙', day: 1, slot: 'evening' }
    ]
  },
  {
    id: 'haikou',
    cityId: 'haikou',
    cityKey: 'route_haikou_city',
    region: 'huanan',
    nameKey: 'route_haikou_name',
    descKey: 'route_haikou_desc',
    days: 4,
    difficulty: 'level_easy',
    tags: { main: ['nature', 'food', 'shopping'], sub: ['coast', 'snack', 'noodle', 'folk', 'market', 'mall', 'modern', 'dutyfree'] },
    items: [
      { key: 'route_haikou_attr_1', type: 'attractions', group: '骑楼老街', day: 1, slot: 'morning' },
      { key: 'route_haikou_food_1', type: 'food', group: '骑楼老街', day: 1, slot: 'noon' },
      { key: 'route_haikou_cul_1', type: 'culture', group: '骑楼老街', day: 1, slot: 'evening' },
      { key: 'route_haikou_attr_2', type: 'attractions', group: '假日海滩', day: 2, slot: 'morning' },
      { key: 'route_haikou_food_2', type: 'food', group: '假日海滩', day: 2, slot: 'noon' },
      { key: 'route_haikou_cul_2', type: 'culture', group: '假日海滩', day: 2, slot: 'evening' },
      { key: 'route_haikou_attr_3', type: 'attractions', group: '火山口', day: 3, slot: 'morning' },
      { key: 'route_haikou_food_3', type: 'food', group: '火山口', day: 3, slot: 'noon' },
      { key: 'route_haikou_cul_3', type: 'culture', group: '火山口', day: 3, slot: 'evening' },
      { key: 'route_haikou_attr_4', type: 'attractions', group: '市区', day: 4, slot: 'morning' },
      { key: 'route_haikou_food_4', type: 'food', group: '市区', day: 4, slot: 'noon' },
      { key: 'route_haikou_attr_5', type: 'attractions', group: '市区', day: 4, slot: 'afternoon' },
      { key: 'route_haikou_shop_2', type: 'shopping', group: '骑楼老街', day: 1, slot: 'evening' },
      { key: 'route_haikou_shop_1', type: 'shopping', group: '市区', day: 4, slot: 'evening' }
    ]
  },
  {
    id: 'sanya',
    cityId: 'sanya',
    cityKey: 'route_sanya_city',
    region: 'huanan',
    nameKey: 'route_sanya_name',
    descKey: 'route_sanya_desc',
    days: 4,
    difficulty: 'level_easy',
    tags: { main: ['nature', 'shopping'], sub: ['coast', 'snack', 'noodle', 'folk', 'market', 'rainforest', 'dutyfree', 'mall'] },
    items: [
      { key: 'route_sanya_attr_1', type: 'attractions', group: '亚龙湾', day: 1, slot: 'morning' },
      { key: 'route_sanya_food_1', type: 'food', group: '亚龙湾', day: 1, slot: 'noon' },
      { key: 'route_sanya_cul_1', type: 'culture', group: '亚龙湾', day: 1, slot: 'evening' },
      { key: 'route_sanya_attr_2', type: 'attractions', group: '天涯海角', day: 2, slot: 'morning' },
      { key: 'route_sanya_food_2', type: 'food', group: '天涯海角', day: 2, slot: 'noon' },
      { key: 'route_sanya_cul_2', type: 'culture', group: '天涯海角', day: 2, slot: 'evening' },
      { key: 'route_sanya_attr_3', type: 'attractions', group: '雨林', day: 3, slot: 'morning' },
      { key: 'route_sanya_food_3', type: 'food', group: '雨林', day: 3, slot: 'noon' },
      { key: 'route_sanya_cul_3', type: 'culture', group: '雨林', day: 3, slot: 'evening' },
      { key: 'route_sanya_attr_4', type: 'attractions', group: '海棠湾', day: 4, slot: 'morning' },
      { key: 'route_sanya_food_4', type: 'food', group: '海棠湾', day: 4, slot: 'noon' },
      { key: 'route_sanya_attr_5', type: 'attractions', group: '海棠湾', day: 4, slot: 'afternoon' },
      { key: 'route_sanya_shop_1', type: 'shopping', group: '海棠湾', day: 4, slot: 'evening' }
    ]
  },
  {
    id: 'guilin',
    cityId: 'guilin',
    cityKey: 'route_guilin_city',
    region: 'huanan',
    nameKey: 'route_guilin_name',
    descKey: 'route_guilin_desc',
    days: 4,
    difficulty: 'level_medium',
    tags: { main: ['nature', 'culture'], sub: ['karst', 'mountain', 'snack', 'noodle', 'folk', 'market', 'opera', 'tea'] },
    // 2026-11 地理重排：市区+漓江 D1 → 阳朔 D2-D3（连片）→ 龙脊 D4，全程不折返。
    // D1 严格按需求：上午象鼻山、下午漓江 + 桂林山水文化。
    items: [
      // —— Day 1 · 市区 + 漓江水系（象鼻山 / 桂林米粉 / 漓江 / 山水文化 / 桂剧）——
      { key: 'route_guilin_attr_3', type: 'attractions', group: '市区', day: 1, slot: 'morning' },   // 象鼻山
      { key: 'route_guilin_food_1', type: 'food', group: '市区', day: 1, slot: 'noon' },             // 桂林米粉
      { key: 'route_guilin_attr_1', type: 'attractions', group: '漓江', day: 1, slot: 'afternoon' }, // 漓江
      { key: 'route_guilin_cul_3', type: 'culture', group: '市区', day: 1, slot: 'afternoon' },      // 桂林山水文化
      { key: 'route_guilin_cul_1', type: 'culture', group: '市区', day: 1, slot: 'evening' },        // 桂剧欣赏
      // —— Day 2 · 阳朔核心（上午遇龙河看山水 / 中午啤酒鱼 / 下午西街逛街吃喝）——
      { key: 'route_guilin_attr_6', type: 'attractions', group: '阳朔', day: 2, slot: 'morning' },   // 遇龙河（上午看山水）
      { key: 'route_guilin_food_2', type: 'food', group: '阳朔', day: 2, slot: 'noon' },             // 阳朔啤酒鱼
      { key: 'route_guilin_attr_2', type: 'attractions', group: '阳朔', day: 2, slot: 'afternoon' }, // 阳朔西街（下午逛街吃喝）
      // —— Day 3 · 阳朔深度 + 荔浦（十里画廊 / 月亮山 / 文创市集 / 荔浦芋扣肉 / 壮族歌圩），与 D2 同片区连住不折返 ——
      { key: 'route_guilin_attr_7', type: 'attractions', group: '阳朔', day: 3, slot: 'morning' }, // 十里画廊
      { key: 'route_guilin_attr_8', type: 'attractions', group: '阳朔', day: 3, slot: 'morning' }, // 月亮山
      { key: 'route_guilin_shop_1', type: 'shopping', group: '阳朔', day: 3, slot: 'afternoon' },  // 阳朔文创市集
      { key: 'route_guilin_food_3', type: 'food', group: '荔浦', day: 3, slot: 'noon' },            // 荔浦芋扣肉
      { key: 'route_guilin_cul_2', type: 'culture', group: '阳朔', day: 3, slot: 'evening' },        // 壮族歌圩
      // —— Day 4 · 龙脊远郊（龙脊梯田 / 恭城油茶 / 龙脊壮族村寨）——
      { key: 'route_guilin_attr_4', type: 'attractions', group: '龙脊', day: 4, slot: 'morning' },   // 龙脊梯田
      { key: 'route_guilin_food_4', type: 'food', group: '龙脊', day: 4, slot: 'noon' },            // 恭城油茶
      { key: 'route_guilin_attr_5', type: 'attractions', group: '龙脊', day: 4, slot: 'afternoon' }  // 龙脊壮族村寨
    ]
  },
  // ===== 第三步批量：西南 5 城（重庆/贵阳/昆明/大理/丽江）=====
  {
    id: 'chongqing',
    cityId: 'chongqing',
    cityKey: 'route_chongqing_city',
    region: 'xinan',
    nameKey: 'route_chongqing_name',
    descKey: 'route_chongqing_desc',
    days: 4,
    difficulty: 'level_medium',
    tags: { main: ['food', 'culture'], sub: ['hotpot', 'sichuan', 'snack', 'noodle', 'nightmarket', 'modern', 'museum', 'folk', 'mall'] },
    items: [
      { key: 'route_chongqing_attr_1', type: 'attractions', group: '解放碑', day: 1, slot: 'morning' },
      { key: 'route_chongqing_food_1', type: 'food', group: '解放碑', day: 1, slot: 'noon' },
      { key: 'route_chongqing_cul_1', type: 'culture', group: '解放碑', day: 1, slot: 'evening' },
      { key: 'route_chongqing_attr_2', type: 'attractions', group: '磁器口', day: 2, slot: 'morning' },
      { key: 'route_chongqing_food_2', type: 'food', group: '磁器口', day: 2, slot: 'noon' },
      { key: 'route_chongqing_cul_2', type: 'culture', group: '磁器口', day: 2, slot: 'evening' },
      { key: 'route_chongqing_attr_3', type: 'attractions', group: '武隆远郊', day: 3, slot: 'morning' },
      { key: 'route_chongqing_food_3', type: 'food', group: '武隆远郊', day: 3, slot: 'noon' },
      { key: 'route_chongqing_cul_3', type: 'culture', group: '武隆远郊', day: 3, slot: 'evening' },
      { key: 'route_chongqing_attr_4', type: 'attractions', group: '渝中', day: 4, slot: 'afternoon' },
      { key: 'route_chongqing_food_4', type: 'food', group: '渝中', day: 4, slot: 'noon' },
      { key: 'route_chongqing_attr_5', type: 'attractions', group: '渝中', day: 4, slot: 'morning' },
      { key: 'route_chongqing_shop_1', type: 'shopping', group: '渝中', day: 4, slot: 'evening' }
    ]
  },
  {
    id: 'guiyang',
    cityId: 'guiyang',
    cityKey: 'route_guiyang_city',
    region: 'xinan',
    nameKey: 'route_guiyang_name',
    descKey: 'route_guiyang_desc',
    days: 4,
    difficulty: 'level_easy',
    tags: { main: ['nature', 'food'], sub: ['mountain', 'snack', 'noodle', 'folk', 'market', 'nightmarket', 'museum', 'opera', 'karst'] },
    items: [
      { key: 'route_guiyang_attr_1', type: 'attractions', group: '黔灵山', day: 1, slot: 'morning' },
      { key: 'route_guiyang_food_1', type: 'food', group: '黔灵山', day: 1, slot: 'noon' },
      { key: 'route_guiyang_cul_1', type: 'culture', group: '黔灵山', day: 1, slot: 'evening' },
      { key: 'route_guiyang_attr_2', type: 'attractions', group: '青岩古镇', day: 2, slot: 'morning' },
      { key: 'route_guiyang_food_2', type: 'food', group: '青岩古镇', day: 2, slot: 'noon' },
      { key: 'route_guiyang_cul_2', type: 'culture', group: '青岩古镇', day: 2, slot: 'evening' },
      { key: 'route_guiyang_attr_3', type: 'attractions', group: '花溪', day: 3, slot: 'morning' },
      { key: 'route_guiyang_food_3', type: 'food', group: '花溪', day: 3, slot: 'noon' },
      { key: 'route_guiyang_cul_3', type: 'culture', group: '花溪', day: 3, slot: 'evening' },
      { key: 'route_guiyang_attr_4', type: 'attractions', group: '市区', day: 4, slot: 'morning' },
      { key: 'route_guiyang_food_4', type: 'food', group: '市区', day: 4, slot: 'noon' },
      { key: 'route_guiyang_attr_5', type: 'attractions', group: '市区', day: 4, slot: 'afternoon' },
      { key: 'route_guiyang_shop_1', type: 'shopping', group: '市区', day: 4, slot: 'evening' }
    ]
  },
  {
    id: 'kunming',
    cityId: 'kunming',
    cityKey: 'route_kunming_city',
    region: 'xinan',
    nameKey: 'route_kunming_name',
    descKey: 'route_kunming_desc',
    days: 4,
    difficulty: 'level_easy',
    tags: { main: ['nature', 'culture'], sub: ['karst', 'mountain', 'snack', 'noodle', 'folk', 'market', 'tea', 'museum', 'opera'] },
    items: [
      { key: 'route_kunming_attr_1', type: 'attractions', group: '石林', day: 1, slot: 'morning' },
      { key: 'route_kunming_food_1', type: 'food', group: '石林', day: 1, slot: 'noon' },
      { key: 'route_kunming_cul_1', type: 'culture', group: '石林', day: 1, slot: 'evening' },
      { key: 'route_kunming_attr_2', type: 'attractions', group: '滇池', day: 2, slot: 'morning' },
      { key: 'route_kunming_food_2', type: 'food', group: '滇池', day: 2, slot: 'noon' },
      { key: 'route_kunming_cul_2', type: 'culture', group: '滇池', day: 2, slot: 'evening' },
      { key: 'route_kunming_attr_3', type: 'attractions', group: '市区', day: 4, slot: 'morning' },
      { key: 'route_kunming_food_3', type: 'food', group: '市区', day: 4, slot: 'noon' },
      { key: 'route_kunming_cul_3', type: 'culture', group: '市区', day: 4, slot: 'evening' },
      { key: 'route_kunming_attr_4', type: 'attractions', group: '滇池', day: 3, slot: 'morning' },
      { key: 'route_kunming_food_4', type: 'food', group: '滇池', day: 3, slot: 'noon' },
      { key: 'route_kunming_attr_5', type: 'attractions', group: '滇池', day: 3, slot: 'afternoon' },
      { key: 'route_kunming_shop_1', type: 'shopping', group: '市区', day: 4, slot: 'evening' }
    ]
  },
  {
    id: 'dali',
    cityId: 'dali',
    cityKey: 'route_dali_city',
    region: 'xinan',
    nameKey: 'route_dali_name',
    descKey: 'route_dali_desc',
    days: 4,
    difficulty: 'level_easy',
    tags: { main: ['nature', 'culture'], sub: ['mountain', 'snack', 'noodle', 'folk', 'tea', 'market', 'cultural', 'museum', 'ich'] },
    items: [
      { key: 'route_dali_attr_1', type: 'attractions', group: '洱海', day: 1, slot: 'morning' },
      { key: 'route_dali_food_1', type: 'food', group: '洱海', day: 1, slot: 'noon' },
      { key: 'route_dali_cul_1', type: 'culture', group: '洱海', day: 1, slot: 'evening' },
      { key: 'route_dali_attr_2', type: 'attractions', group: '古城', day: 2, slot: 'morning' },
      { key: 'route_dali_food_2', type: 'food', group: '古城', day: 2, slot: 'noon' },
      { key: 'route_dali_cul_2', type: 'culture', group: '古城', day: 2, slot: 'evening' },
      { key: 'route_dali_attr_3', type: 'attractions', group: '苍山', day: 3, slot: 'morning' },
      { key: 'route_dali_food_3', type: 'food', group: '苍山', day: 3, slot: 'noon' },
      { key: 'route_dali_cul_3', type: 'culture', group: '苍山', day: 3, slot: 'evening' },
      { key: 'route_dali_attr_4', type: 'attractions', group: '喜洲', day: 4, slot: 'morning' },
      { key: 'route_dali_food_4', type: 'food', group: '喜洲', day: 4, slot: 'noon' },
      { key: 'route_dali_attr_5', type: 'attractions', group: '喜洲', day: 4, slot: 'afternoon' },
      { key: 'route_dali_shop_1', type: 'shopping', group: '古城', day: 2, slot: 'evening' }
    ]
  },
  {
    id: 'lijiang',
    cityId: 'lijiang',
    cityKey: 'route_lijiang_city',
    region: 'xinan',
    nameKey: 'route_lijiang_name',
    descKey: 'route_lijiang_desc',
    days: 4,
    difficulty: 'level_medium',
    tags: { main: ['culture', 'nature'], sub: ['gudu', 'folk', 'snack', 'noodle', 'mountain', 'snow', 'market', 'ich', 'opera'] },
    items: [
      { key: 'route_lijiang_attr_1', type: 'attractions', group: '古城四方街', day: 1, slot: 'morning' },
      { key: 'route_lijiang_food_1', type: 'food', group: '古城四方街', day: 1, slot: 'noon' },
      { key: 'route_lijiang_cul_1', type: 'culture', group: '古城四方街', day: 1, slot: 'evening' },
      { key: 'route_lijiang_attr_2', type: 'attractions', group: '束河', day: 2, slot: 'morning' },
      { key: 'route_lijiang_food_2', type: 'food', group: '束河', day: 2, slot: 'noon' },
      { key: 'route_lijiang_cul_2', type: 'culture', group: '束河', day: 2, slot: 'evening' },
      { key: 'route_lijiang_attr_3', type: 'attractions', group: '玉龙雪山', day: 3, slot: 'morning' },
      { key: 'route_lijiang_food_3', type: 'food', group: '玉龙雪山', day: 3, slot: 'noon' },
      { key: 'route_lijiang_cul_3', type: 'culture', group: '玉龙雪山', day: 3, slot: 'evening' },
      { key: 'route_lijiang_attr_4', type: 'attractions', group: '古城北', day: 4, slot: 'morning' },
      { key: 'route_lijiang_food_4', type: 'food', group: '古城北', day: 4, slot: 'noon' },
      { key: 'route_lijiang_attr_5', type: 'attractions', group: '古城北', day: 4, slot: 'afternoon' },
      { key: 'route_lijiang_shop_1', type: 'shopping', group: '古城北', day: 4, slot: 'evening' }
    ]
  },
  // ===== 第三步批量：西南收尾 5 城（香格里拉/九寨沟/西双版纳/拉萨/林芝）=====
  {
    id: 'xianggelila',
    cityId: 'xianggelila',
    cityKey: 'route_xianggelila_city',
    region: 'xinan',
    nameKey: 'route_xianggelila_name',
    descKey: 'route_xianggelila_desc',
    days: 4,
    difficulty: 'level_medium',
    tags: { main: ['nature', 'culture'], sub: ['mountain', 'snow', 'hotpot', 'folk', 'opera', 'ich', 'tea', 'market', 'cultural'] },
    items: [
      { key: 'route_xianggelila_attr_1', type: 'attractions', group: '松赞林寺', day: 1, slot: 'morning' },
      { key: 'route_xianggelila_food_1', type: 'food', group: '松赞林寺', day: 1, slot: 'noon' },
      { key: 'route_xianggelila_cul_1', type: 'culture', group: '松赞林寺', day: 1, slot: 'evening' },
      { key: 'route_xianggelila_attr_2', type: 'attractions', group: '普达措', day: 2, slot: 'morning' },
      { key: 'route_xianggelila_food_2', type: 'food', group: '普达措', day: 2, slot: 'noon' },
      { key: 'route_xianggelila_cul_2', type: 'culture', group: '普达措', day: 2, slot: 'evening' },
      { key: 'route_xianggelila_attr_3', type: 'attractions', group: '纳帕海', day: 3, slot: 'morning' },
      { key: 'route_xianggelila_food_3', type: 'food', group: '纳帕海', day: 3, slot: 'noon' },
      { key: 'route_xianggelila_cul_3', type: 'culture', group: '纳帕海', day: 3, slot: 'evening' },
      { key: 'route_xianggelila_attr_4', type: 'attractions', group: '金沙江峡谷', day: 4, slot: 'morning' },
      { key: 'route_xianggelila_food_4', type: 'food', group: '金沙江峡谷', day: 4, slot: 'noon' },
      { key: 'route_xianggelila_attr_5', type: 'attractions', group: '金沙江峡谷', day: 4, slot: 'afternoon' },
      { key: 'route_xianggelila_shop_1', type: 'shopping', group: '金沙江峡谷', day: 4, slot: 'evening' }
    ]
  },
  {
    id: 'jiuzhaigou',
    cityId: 'jiuzhaigou',
    cityKey: 'route_jiuzhaigou_city',
    region: 'xinan',
    nameKey: 'route_jiuzhaigou_name',
    descKey: 'route_jiuzhaigou_desc',
    days: 4,
    difficulty: 'level_medium',
    tags: { main: ['nature', 'food'], sub: ['mountain', 'snow', 'sichuan', 'snack', 'noodle', 'folk', 'ich', 'market', 'cultural'] },
    items: [
      { key: 'route_jiuzhaigou_attr_1', type: 'attractions', group: '日则沟', day: 1, slot: 'morning' },
      { key: 'route_jiuzhaigou_food_1', type: 'food', group: '日则沟', day: 1, slot: 'noon' },
      { key: 'route_jiuzhaigou_cul_1', type: 'culture', group: '日则沟', day: 1, slot: 'evening' },
      { key: 'route_jiuzhaigou_attr_2', type: 'attractions', group: '则查洼沟', day: 2, slot: 'morning' },
      { key: 'route_jiuzhaigou_food_2', type: 'food', group: '则查洼沟', day: 2, slot: 'noon' },
      { key: 'route_jiuzhaigou_cul_2', type: 'culture', group: '则查洼沟', day: 2, slot: 'evening' },
      { key: 'route_jiuzhaigou_attr_3', type: 'attractions', group: '树正沟', day: 3, slot: 'morning' },
      { key: 'route_jiuzhaigou_food_3', type: 'food', group: '树正沟', day: 3, slot: 'noon' },
      { key: 'route_jiuzhaigou_cul_3', type: 'culture', group: '树正沟', day: 3, slot: 'evening' },
      { key: 'route_jiuzhaigou_attr_4', type: 'attractions', group: '松潘黄龙', day: 4, slot: 'morning' },
      { key: 'route_jiuzhaigou_food_4', type: 'food', group: '松潘黄龙', day: 4, slot: 'noon' },
      { key: 'route_jiuzhaigou_attr_5', type: 'attractions', group: '松潘黄龙', day: 4, slot: 'afternoon' },
      { key: 'route_jiuzhaigou_shop_1', type: 'shopping', group: '松潘黄龙', day: 4, slot: 'evening' }
    ]
  },
  {
    id: 'xishuangbanna',
    cityId: 'xishuangbanna',
    cityKey: 'route_xishuangbanna_city',
    region: 'xinan',
    nameKey: 'route_xishuangbanna_name',
    descKey: 'route_xishuangbanna_desc',
    days: 4,
    difficulty: 'level_easy',
    tags: { main: ['nature', 'culture'], sub: ['rainforest', 'mountain', 'folk', 'ich', 'opera', 'snack', 'nightmarket', 'market'] },
    items: [
      { key: 'route_xishuangbanna_attr_1', type: 'attractions', group: '勐仑', day: 1, slot: 'morning' },
      { key: 'route_xishuangbanna_food_1', type: 'food', group: '勐仑', day: 1, slot: 'noon' },
      { key: 'route_xishuangbanna_cul_1', type: 'culture', group: '勐仑', day: 1, slot: 'evening' },
      { key: 'route_xishuangbanna_attr_2', type: 'attractions', group: '勐养', day: 2, slot: 'morning' },
      { key: 'route_xishuangbanna_food_2', type: 'food', group: '勐养', day: 2, slot: 'noon' },
      { key: 'route_xishuangbanna_cul_2', type: 'culture', group: '勐养', day: 2, slot: 'evening' },
      { key: 'route_xishuangbanna_attr_3', type: 'attractions', group: '景洪城区', day: 3, slot: 'morning' },
      { key: 'route_xishuangbanna_food_3', type: 'food', group: '景洪城区', day: 3, slot: 'noon' },
      { key: 'route_xishuangbanna_cul_3', type: 'culture', group: '景洪城区', day: 3, slot: 'evening' },
      { key: 'route_xishuangbanna_attr_4', type: 'attractions', group: '告庄', day: 4, slot: 'morning' },
      { key: 'route_xishuangbanna_food_4', type: 'food', group: '告庄', day: 4, slot: 'noon' },
      { key: 'route_xishuangbanna_attr_5', type: 'attractions', group: '告庄', day: 4, slot: 'afternoon' },
      { key: 'route_xishuangbanna_shop_1', type: 'shopping', group: '告庄', day: 4, slot: 'evening' }
    ]
  },
  {
    id: 'lasa',
    cityId: 'lasa',
    cityKey: 'route_lasa_city',
    region: 'xinan',
    nameKey: 'route_lasa_name',
    descKey: 'route_lasa_desc',
    days: 4,
    difficulty: 'level_medium',
    tags: { main: ['history', 'culture'], sub: ['gudu', 'relic', 'museum', 'calligraphy', 'opera', 'tea', 'snack', 'noodle', 'market'] },
    items: [
      { key: 'route_lasa_attr_1', type: 'attractions', group: '城关', day: 1, slot: 'morning' },
      { key: 'route_lasa_food_1', type: 'food', group: '城关', day: 1, slot: 'noon' },
      { key: 'route_lasa_cul_1', type: 'culture', group: '城关', day: 1, slot: 'evening' },
      { key: 'route_lasa_attr_2', type: 'attractions', group: '城关', day: 2, slot: 'morning' },
      { key: 'route_lasa_food_2', type: 'food', group: '城关', day: 2, slot: 'noon' },
      { key: 'route_lasa_cul_2', type: 'culture', group: '城关', day: 2, slot: 'evening' },
      { key: 'route_lasa_attr_3', type: 'attractions', group: '西郊', day: 3, slot: 'morning' },
      { key: 'route_lasa_food_3', type: 'food', group: '西郊', day: 3, slot: 'noon' },
      { key: 'route_lasa_cul_3', type: 'culture', group: '西郊', day: 3, slot: 'evening' },
      { key: 'route_lasa_attr_4', type: 'attractions', group: '西郊', day: 4, slot: 'morning' },
      { key: 'route_lasa_food_4', type: 'food', group: '西郊', day: 4, slot: 'noon' },
      { key: 'route_lasa_attr_5', type: 'attractions', group: '西郊', day: 4, slot: 'afternoon' },
      { key: 'route_lasa_shop_1', type: 'shopping', group: '西郊', day: 4, slot: 'evening' }
    ]
  },
  {
    id: 'linzhi',
    cityId: 'linzhi',
    cityKey: 'route_linzhi_city',
    region: 'xinan',
    nameKey: 'route_linzhi_name',
    descKey: 'route_linzhi_desc',
    days: 4,
    difficulty: 'level_medium',
    tags: { main: ['nature', 'culture'], sub: ['mountain', 'snow', 'rainforest', 'folk', 'ich', 'snack', 'noodle', 'market'] },
    items: [
      { key: 'route_linzhi_attr_1', type: 'attractions', group: '工布江达', day: 1, slot: 'morning' },
      { key: 'route_linzhi_food_1', type: 'food', group: '工布江达', day: 1, slot: 'noon' },
      { key: 'route_linzhi_cul_1', type: 'culture', group: '工布江达', day: 1, slot: 'evening' },
      { key: 'route_linzhi_attr_2', type: 'attractions', group: '鲁朗', day: 2, slot: 'morning' },
      { key: 'route_linzhi_food_2', type: 'food', group: '鲁朗', day: 2, slot: 'noon' },
      { key: 'route_linzhi_cul_2', type: 'culture', group: '鲁朗', day: 2, slot: 'afternoon' },
      { key: 'route_linzhi_attr_3', type: 'attractions', group: '米林', day: 3, slot: 'morning' },
      { key: 'route_linzhi_food_3', type: 'food', group: '米林', day: 3, slot: 'noon' },
      { key: 'route_linzhi_cul_3', type: 'culture', group: '米林', day: 3, slot: 'afternoon' },
      { key: 'route_linzhi_attr_4', type: 'attractions', group: '波密', day: 4, slot: 'morning' },
      { key: 'route_linzhi_food_4', type: 'food', group: '波密', day: 4, slot: 'noon' },
      { key: 'route_linzhi_attr_5', type: 'attractions', group: '波密', day: 4, slot: 'afternoon' },
      { key: 'route_linzhi_shop_1', type: 'shopping', group: '鲁朗', day: 2, slot: 'evening' }
    ]
  },
  // ===== 第三步批量：西北 6 城（敦煌/兰州/西宁/银川/喀什/伊犁）=====
  {
    id: 'dunhuang',
    cityId: 'dunhuang',
    cityKey: 'route_dunhuang_city',
    region: 'xibei',
    nameKey: 'route_dunhuang_name',
    descKey: 'route_dunhuang_desc',
    days: 4,
    difficulty: 'level_medium',
    tags: { main: ['history', 'nature'], sub: ['desert', 'relic', 'gudu', 'museum', 'calligraphy', 'noodle', 'snack', 'nightmarket', 'market', 'ich'] },
    items: [
      { key: 'route_dunhuang_attr_1', type: 'attractions', group: '莫高窟', day: 1, slot: 'morning' },
      { key: 'route_dunhuang_food_1', type: 'food', group: '莫高窟', day: 1, slot: 'noon' },
      { key: 'route_dunhuang_cul_1', type: 'culture', group: '莫高窟', day: 1, slot: 'evening' },
      { key: 'route_dunhuang_attr_2', type: 'attractions', group: '鸣沙山', day: 2, slot: 'morning' },
      { key: 'route_dunhuang_food_2', type: 'food', group: '鸣沙山', day: 2, slot: 'noon' },
      { key: 'route_dunhuang_cul_2', type: 'culture', group: '鸣沙山', day: 2, slot: 'evening' },
      { key: 'route_dunhuang_attr_3', type: 'attractions', group: '玉门关', day: 3, slot: 'morning' },
      { key: 'route_dunhuang_food_3', type: 'food', group: '玉门关', day: 3, slot: 'noon' },
      { key: 'route_dunhuang_cul_3', type: 'culture', group: '玉门关', day: 3, slot: 'evening' },
      { key: 'route_dunhuang_attr_4', type: 'attractions', group: '阳关雅丹', day: 4, slot: 'morning' },
      { key: 'route_dunhuang_food_4', type: 'food', group: '阳关雅丹', day: 4, slot: 'noon' },
      { key: 'route_dunhuang_attr_5', type: 'attractions', group: '阳关雅丹', day: 4, slot: 'afternoon' },
      { key: 'route_dunhuang_shop_1', type: 'shopping', group: '阳关雅丹', day: 4, slot: 'evening' }
    ]
  },
  {
    id: 'lanzhou',
    cityId: 'lanzhou',
    cityKey: 'route_lanzhou_city',
    region: 'xibei',
    nameKey: 'route_lanzhou_name',
    descKey: 'route_lanzhou_desc',
    days: 4,
    difficulty: 'level_easy',
    tags: { main: ['culture', 'food'], sub: ['museum', 'noodle', 'snack', 'market', 'nightmarket', 'folk', 'opera', 'relic', 'cultural', 'ich'] },
    items: [
      { key: 'route_lanzhou_attr_1', type: 'attractions', group: '黄河风情线', day: 1, slot: 'morning' },
      { key: 'route_lanzhou_food_1', type: 'food', group: '黄河风情线', day: 1, slot: 'noon' },
      { key: 'route_lanzhou_cul_1', type: 'culture', group: '黄河风情线', day: 1, slot: 'evening' },
      { key: 'route_lanzhou_attr_2', type: 'attractions', group: '七里河', day: 2, slot: 'morning' },
      { key: 'route_lanzhou_food_2', type: 'food', group: '七里河', day: 2, slot: 'noon' },
      { key: 'route_lanzhou_cul_2', type: 'culture', group: '七里河', day: 2, slot: 'evening' },
      { key: 'route_lanzhou_attr_3', type: 'attractions', group: '城关', day: 3, slot: 'morning' },
      { key: 'route_lanzhou_food_3', type: 'food', group: '城关', day: 3, slot: 'noon' },
      { key: 'route_lanzhou_cul_3', type: 'culture', group: '城关', day: 3, slot: 'evening' },
      { key: 'route_lanzhou_attr_4', type: 'attractions', group: '榆中', day: 4, slot: 'morning' },
      { key: 'route_lanzhou_food_4', type: 'food', group: '榆中', day: 4, slot: 'noon' },
      { key: 'route_lanzhou_attr_5', type: 'attractions', group: '榆中', day: 4, slot: 'afternoon' },
      { key: 'route_lanzhou_shop_1', type: 'shopping', group: '黄河风情线', day: 1, slot: 'evening' }
    ]
  },
  {
    id: 'xining',
    cityId: 'xining',
    cityKey: 'route_xining_city',
    region: 'xibei',
    nameKey: 'route_xining_name',
    descKey: 'route_xining_desc',
    days: 5,
    difficulty: 'level_medium',
    tags: { main: ['nature', 'culture'], sub: ['mountain', 'snow', 'museum', 'snack', 'noodle', 'folk', 'opera', 'ich', 'market'] },
    items: [
      { key: 'route_xining_attr_1', type: 'attractions', group: '塔尔寺', day: 1, slot: 'morning' },
      { key: 'route_xining_food_1', type: 'food', group: '塔尔寺', day: 1, slot: 'noon' },
      { key: 'route_xining_cul_1', type: 'culture', group: '塔尔寺', day: 1, slot: 'evening' },
      { key: 'route_xining_attr_2', type: 'attractions', group: '市区', day: 2, slot: 'morning' },
      { key: 'route_xining_food_2', type: 'food', group: '市区', day: 2, slot: 'noon' },
      { key: 'route_xining_cul_2', type: 'culture', group: '市区', day: 2, slot: 'evening' },
      { key: 'route_xining_attr_3', type: 'attractions', group: '东关', day: 3, slot: 'morning' },
      { key: 'route_xining_food_3', type: 'food', group: '东关', day: 3, slot: 'noon' },
      { key: 'route_xining_cul_3', type: 'culture', group: '东关', day: 3, slot: 'evening' },
      { key: 'route_xining_attr_4', type: 'attractions', group: '青海湖线', day: 4, slot: 'morning' },
      { key: 'route_xining_food_4', type: 'food', group: '青海湖线', day: 4, slot: 'noon' },
      { key: 'route_xining_food_5', type: 'food', group: '青海湖线', day: 5, slot: 'noon' },
      { key: 'route_xining_attr_5', type: 'attractions', group: '青海湖线', day: 5, slot: 'morning' },
      { key: 'route_xining_shop_1', type: 'shopping', group: '市区', day: 2, slot: 'evening' }
    ]
  },
  {
    id: 'yinchuan',
    cityId: 'yinchuan',
    cityKey: 'route_yinchuan_city',
    region: 'xibei',
    nameKey: 'route_yinchuan_name',
    descKey: 'route_yinchuan_desc',
    days: 4,
    difficulty: 'level_easy',
    tags: { main: ['history', 'nature'], sub: ['desert', 'relic', 'museum', 'calligraphy', 'folk', 'opera', 'snack', 'tea', 'market', 'mall'] },
    items: [
      { key: 'route_yinchuan_attr_1', type: 'attractions', group: '西夏区', day: 1, slot: 'morning' },
      { key: 'route_yinchuan_food_1', type: 'food', group: '西夏区', day: 1, slot: 'noon' },
      { key: 'route_yinchuan_cul_1', type: 'culture', group: '西夏区', day: 1, slot: 'evening' },
      { key: 'route_yinchuan_attr_2', type: 'attractions', group: '贺兰山', day: 3, slot: 'morning' },
      { key: 'route_yinchuan_food_2', type: 'food', group: '贺兰山', day: 3, slot: 'noon' },
      { key: 'route_yinchuan_cul_2', type: 'culture', group: '贺兰山', day: 3, slot: 'evening' },
      { key: 'route_yinchuan_attr_3', type: 'attractions', group: '平罗', day: 4, slot: 'morning' },
      { key: 'route_yinchuan_food_3', type: 'food', group: '平罗', day: 4, slot: 'noon' },
      { key: 'route_yinchuan_cul_3', type: 'culture', group: '平罗', day: 4, slot: 'evening' },
      { key: 'route_yinchuan_attr_4', type: 'attractions', group: '西夏区', day: 2, slot: 'afternoon' },
      { key: 'route_yinchuan_food_4', type: 'food', group: '西夏区', day: 2, slot: 'noon' },
      { key: 'route_yinchuan_attr_5', type: 'attractions', group: '西夏区', day: 2, slot: 'morning' },
      { key: 'route_yinchuan_shop_1', type: 'shopping', group: '西夏区', day: 2, slot: 'evening' }
    ]
  },
  {
    id: 'kashi',
    cityId: 'kashi',
    cityKey: 'route_kashi_city',
    region: 'xibei',
    nameKey: 'route_kashi_name',
    descKey: 'route_kashi_desc',
    days: 4,
    difficulty: 'level_medium',
    tags: { main: ['culture', 'nature'], sub: ['desert', 'mountain', 'snow', 'relic', 'folk', 'opera', 'ich', 'market', 'snack', 'noodle'] },
    items: [
      { key: 'route_kashi_attr_1', type: 'attractions', group: '老城', day: 1, slot: 'morning' },
      { key: 'route_kashi_food_1', type: 'food', group: '老城', day: 1, slot: 'noon' },
      { key: 'route_kashi_cul_1', type: 'culture', group: '老城', day: 1, slot: 'evening' },
      { key: 'route_kashi_attr_2', type: 'attractions', group: '老城', day: 2, slot: 'morning' },
      { key: 'route_kashi_food_2', type: 'food', group: '老城', day: 2, slot: 'noon' },
      { key: 'route_kashi_cul_2', type: 'culture', group: '老城', day: 2, slot: 'evening' },
      { key: 'route_kashi_attr_3', type: 'attractions', group: '城东', day: 3, slot: 'morning' },
      { key: 'route_kashi_food_3', type: 'food', group: '城东', day: 3, slot: 'noon' },
      { key: 'route_kashi_cul_3', type: 'culture', group: '城东', day: 3, slot: 'evening' },
      { key: 'route_kashi_attr_4', type: 'attractions', group: '帕米尔', day: 4, slot: 'morning' },
      { key: 'route_kashi_food_4', type: 'food', group: '帕米尔', day: 4, slot: 'noon' },
      { key: 'route_kashi_attr_5', type: 'attractions', group: '帕米尔', day: 4, slot: 'afternoon' },
      { key: 'route_kashi_shop_1', type: 'shopping', group: '老城', day: 1, slot: 'afternoon' }
    ]
  },
  {
    id: 'yili',
    cityId: 'yili',
    cityKey: 'route_yili_city',
    region: 'xibei',
    nameKey: 'route_yili_name',
    descKey: 'route_yili_desc',
    days: 4,
    difficulty: 'level_medium',
    tags: { main: ['nature', 'culture'], sub: ['mountain', 'snow', 'snack', 'noodle', 'tea', 'folk', 'opera', 'ich', 'market'] },
    items: [
      { key: 'route_yili_attr_1', type: 'attractions', group: '新源', day: 1, slot: 'morning' },
      { key: 'route_yili_food_1', type: 'food', group: '新源', day: 1, slot: 'noon' },
      { key: 'route_yili_cul_1', type: 'culture', group: '新源', day: 1, slot: 'evening' },
      { key: 'route_yili_attr_2', type: 'attractions', group: '特克斯', day: 2, slot: 'morning' },
      { key: 'route_yili_food_2', type: 'food', group: '特克斯', day: 2, slot: 'noon' },
      { key: 'route_yili_cul_2', type: 'culture', group: '特克斯', day: 2, slot: 'evening' },
      { key: 'route_yili_attr_3', type: 'attractions', group: '霍城', day: 3, slot: 'morning' },
      { key: 'route_yili_food_3', type: 'food', group: '霍城', day: 3, slot: 'noon' },
      { key: 'route_yili_cul_3', type: 'culture', group: '霍城', day: 3, slot: 'evening' },
      { key: 'route_yili_attr_4', type: 'attractions', group: '赛里木', day: 3, slot: 'afternoon' },
      { key: 'route_yili_food_4', type: 'food', group: '赛里木', day: 4, slot: 'noon' },
      { key: 'route_yili_attr_5', type: 'attractions', group: '赛里木', day: 4, slot: 'morning' },
      { key: 'route_yili_shop_1', type: 'shopping', group: '赛里木', day: 4, slot: 'evening' }
    ]
  },
  // ===== 以下为旧结构路线（保持原有 key 与渲染，详情页回退分组展示）=====
  {
    id: 'route_2',
    cityKey: 'route_2_city',
    region: 'xinan',
    nameKey: 'route_2_name',
    days: 3,
    difficulty: 'level_easy',
    tags: ['food', 'nature'],
    subTags: ['hotpot', 'noodle', 'snack', 'folk', 'market', 'relic', 'opera', 'ich'],
    attractions: ['route_2_attr_1', 'route_2_attr_2', 'route_2_attr_3'],
    foods: ['route_2_food_1', 'route_2_food_2', 'route_2_food_3'],
    culture: ['route_2_cul_1', 'route_2_cul_2']
  },
  {
    id: 'route_3',
    cityKey: 'route_3_city',
    region: 'xibei',
    nameKey: 'route_3_name',
    days: 4,
    difficulty: 'level_medium',
    tags: ['history', 'culture'],
    subTags: ['relic', 'museum', 'gudu', 'snack', 'noodle', 'opera', 'folk', 'ich'],
    attractions: ['route_3_attr_1', 'route_3_attr_2', 'route_3_attr_3'],
    foods: ['route_3_food_1', 'route_3_food_2', 'route_3_food_3'],
    culture: ['route_3_cul_1', 'route_3_cul_2']
  },
  {
    id: 'route_4',
    cityKey: 'route_4_city',
    region: 'huadong',
    nameKey: 'route_4_name',
    days: 3,
    difficulty: 'level_easy',
    tags: ['shopping', 'food'],
    subTags: ['modern', 'relic', 'snack', 'opera', 'ich', 'cultural', 'mall'],
    attractions: ['route_4_attr_1', 'route_4_attr_2', 'route_4_attr_3'],
    foods: ['route_4_food_1', 'route_4_food_2', 'route_4_food_3'],
    culture: ['route_4_cul_1', 'route_4_cul_2']
  },
  {
    id: 'route_5',
    cityKey: 'route_5_city',
    region: 'huanan',
    nameKey: 'route_5_name',
    days: 4,
    difficulty: 'level_medium',
    tags: ['nature'],
    subTags: ['karst', 'market', 'folk', 'noodle', 'snack', 'opera'],
    attractions: ['route_5_attr_1', 'route_5_attr_2', 'route_5_attr_3'],
    foods: ['route_5_food_1', 'route_5_food_2', 'route_5_food_3'],
    culture: ['route_5_cul_1', 'route_5_cul_2']
  },
  {
    id: 'route_6',
    cityKey: 'route_6_city',
    region: 'xinan',
    nameKey: 'route_6_name',
    days: 5,
    difficulty: 'level_hard',
    tags: ['culture', 'nature'],
    subTags: ['coast', 'mountain', 'snow', 'gudu', 'folk', 'market', 'noodle', 'snack', 'ich'],
    attractions: ['route_6_attr_1', 'route_6_attr_2', 'route_6_attr_3'],
    foods: ['route_6_food_1', 'route_6_food_2', 'route_6_food_3'],
    culture: ['route_6_cul_1', 'route_6_cul_2']
  }
]

// ===== 扩充的热门旅游城市（cities-extra 39 城 + cities-manual 手工城）=====
// cities-extra.js 由 scripts/gen-extra-cities.mjs 生成（3 天 9 条目）；
// cities-manual.js 手工维护（如太原 4 天 13 条目），重跑生成脚本不会覆盖。
// 文案 route_<id>_* 见 messages/*.json。
const EXTRA_ROUTES = require('./cities-extra.js')
// 手工维护的单城路线（如 4 天 13 条目的太原）：不进 3 天模板，避免重跑生成脚本被覆盖
const MANUAL_ROUTES = require('./cities-manual.js')
const RAW_ROUTES = BASE_ROUTES.concat(EXTRA_ROUTES).concat(MANUAL_ROUTES)

// 分组配置：顺序即卡片内展示顺序
// type      —— 打卡记录里的类型标识，同时也是等级统计的维度 key（attractions/food/culture/shopping）
// field     —— 该分组在「旧结构」原始路线数据里对应的字段名，注意美食字段是 foods（复数）
// titleKey  —— 分组标题的文案 key
const GROUPS = [
  { type: 'attractions', titleKey: 'attractions', field: 'attractions' },
  { type: 'food', titleKey: 'food', field: 'foods' },
  { type: 'culture', titleKey: 'culture', field: 'culture' },
  { type: 'tech', titleKey: 'type_tech', field: 'tech' },
  { type: 'shopping', titleKey: 'shopping', field: 'shopping' },
  // 特色咖啡馆走独立 coffeeSpots 字段，不产生打卡 item；此处登记仅为类型完整性
  { type: 'coffee', titleKey: 'type_coffee', field: 'coffee' }
]

// 时段顺序（详情页按天展示时使用）：上午 / 中午 / 下午 / 晚上
const SLOT_ORDER = ['morning', 'noon', 'afternoon', 'evening']

/**
 * 把一条原始路线归一化为扁平条目数组（统一结构，供分组与按天两种视图共用）
 * @param {Object} raw 原始路线
 * @returns {Array} [{ key, type, day, slot }]
 */
function normalizeItems(raw) {
  if (Array.isArray(raw.items)) {
    return raw.items.map(function (it) {
      return { key: it.key, type: it.type, group: it.group || null, day: it.day || 1, slot: it.slot || null, descKey: it.descKey || null }
    })
  }
  // 旧结构：从 GROUPS 的 field 还原
  const out = []
  GROUPS.forEach(function (g) {
    ;(raw[g.field] || []).forEach(function (k) {
      out.push({ key: k, type: g.type, day: 1, slot: null })
    })
  })
  return out
}

/**
 * 构建已打卡字典：按原始条目 ID（originId = itemKey）标记。
 * 统一查询口径：同一原始条目无论从预置路线还是自建行程打卡，状态都一致
 * （自建打卡记录 id 是 custom_<cid>_<originId>，不能按记录 id 查）。
 */
function buildCheckedMap(checkins) {
  const map = {}
  ;(checkins || []).forEach(function (item) {
    const origin = (item && (item.originId || item.itemKey)) || ''
    if (origin) map[origin] = true
  })
  return map
}

/**
 * 把一条原始路线翻译成当前语言的展示结构，并附带打卡状态
 * @param {Object} raw 原始路线
 * @param {String} lang 语言 code
 * @param {Object} checkedMap 已打卡字典 { originId: true }
 * @returns {Object} 可直接渲染的路线对象
 */
function buildRoute(raw, lang, checkedMap) {
  const flat = normalizeItems(raw).map(function (it) {
    const id = raw.id + '|' + it.key
    const isChecked = !!checkedMap[it.key]
    return {
      id: id,
      key: it.key,
      name: i18n.t(lang, it.key),
      itemKey: it.key,
      routeId: raw.id,
      type: it.type,
      group: it.group,
      day: it.day,
      slot: it.slot,
      desc: it.descKey ? i18n.t(lang, it.descKey) : '',
      // 中文名：外链（Wikipedia/Google Maps）始终用中文搜索，与小程序百科体验一致
      zhName: i18n.t('zh', it.key),
      checked: isChecked
    }
  })

  let total = flat.length
  let checked = 0
  flat.forEach(function (i) { if (i.checked) checked += 1 })

  // 分组视图（首页卡片 & 旧结构详情页兜底）
  const groups = GROUPS.map(function (g) {
    const items = flat.filter(function (i) { return i.type === g.type })
    return {
      type: g.type,
      title: i18n.t(lang, g.titleKey),
      items: items
    }
  }).filter(function (g) { return g.items.length > 0 })

  // 按天视图（仅新结构路线有 day/slot）
  let daysPlan = null
  if (Array.isArray(raw.items)) {
    const dayMap = {}
    flat.forEach(function (it) {
      ;(dayMap[it.day] = dayMap[it.day] || []).push(it)
    })
    daysPlan = Object.keys(dayMap)
      .map(Number)
      .sort(function (a, b) { return a - b })
      .map(function (d) {
        const items = dayMap[d]
        const slots = []
        SLOT_ORDER.forEach(function (s) {
          const arr = items.filter(function (i) { return i.slot === s })
          if (arr.length) slots.push({ key: s, labelKey: 'slot_' + s, items: arr })
        })
        const noslot = items.filter(function (i) { return !i.slot })
        if (noslot.length) slots.push({ key: '__none__', labelKey: null, items: noslot })
        return { day: d, slots: slots }
      })
  }

  return {
    id: raw.id,
    name: i18n.t(lang, raw.nameKey),
    city: i18n.t(lang, raw.cityKey),
    // 🔴 天气功能需要 cityId：首页卡片拿到的是 buildRoute 返回值，原始 raw.cityId 不会自动带过来。
    //    和风 LocationID 直接复用 city-boundaries 的 adcode（云函数侧已映射），这里只透传 cityId。
    //    兜底：raw 缺 cityId 时回退 raw.id（北京等旧样板路线 id 即城市短码，与云函数 CITIES 一致）。
    cityId: raw.cityId || raw.id,
    // 🔴 这两个字段必须透传：页面拿到的都是 buildRoute 的返回值（归一化后的对象），
    //    原始 raw 上的 cityKey / region 不会自动带过来。
    //    「区域色块」按 route.region 取 region-<region> 类，
    //    「城市名首字」按 route.cityKey 翻译后再 slice(0,1)。
    //    缺任一个都会静默失效（不报错，只是色块不显示 / 首字为空）。
    cityKey: raw.cityKey,
    region: raw.region,
    // 省份 code（如 'sichuan'）：由 cityId 按 data/provinces.js 统一映射，
    // 供首页「探索地域」二级筛选；不在 100 条原始数据里逐条写，避免手工维护漂移。
    province: provinceData.provinceCodeOfCity(raw.cityId || raw.id) || null,
    // 二级细分标签（如 coast / mountain / hotpot）：首页「旅行偏好」展开后的精确筛选依据
    subTags: subTagsOf(raw),
    nameKey: raw.nameKey,
    desc: raw.descKey ? i18n.t(lang, raw.descKey) : '',
    days: raw.days,
    daysText: i18n.fmt(lang, 'route_days', { n: raw.days }),
    difficulty: i18n.t(lang, raw.difficulty),
    tagText: i18n.fmt(lang, 'route_tag', { n: raw.days, level: i18n.t(lang, raw.difficulty) }),
    // 归一化为「主偏好 code 数组」，兼容两种 schema（数组 / {main,sub}），供首页按主偏好筛选
    tags: mainTagsOf(raw),
    groups: groups,
    daysPlan: daysPlan,
    hasDayPlan: !!raw.items,
    // 特色咖啡馆：独立维度，按城市 id 取并翻译；不进入打卡 items / total / groups
    coffeeSpots: coffeeShops.coffeeShopsOf(raw.cityId || raw.id, lang),
    total: total,
    checked: checked,
    percent: total === 0 ? 0 : Math.round((checked / total) * 100),
    countText: i18n.fmt(lang, 'checkin_count', { a: checked, b: total })
  }
}

/**
 * 按偏好筛选并翻译路线
 * 未选择任何偏好时，默认展示前 3 条；已选择时按标签命中数降序排列
 * @param {String} lang 语言 code
 * @param {Array} preferences 已选偏好 code 数组
 * @param {Array} checkins 打卡记录
 * @returns {Array} 路线对象数组
 */
/**
 * 按偏好筛选并翻译路线（支持「主偏好 + 细分标签」两级精确匹配）
 * 匹配规则：
 *   - 未选任何偏好时，默认展示前 3 条；
 *   - 已选时按命中分降序：主偏好命中权重高（×10），细分命中作为精确匹配加分（×1）；
 *   - 优先展示同时命中主偏好和细分标签的路线，无细分命中时回退到只匹配主偏好；
 *   - 最多展示 3 条路线。
 * @param {String} lang 语言 code
 * @param {Object} prefsObj { main: 主偏好code数组, sub: 细分code数组 }
 * @param {Array} checkins 打卡记录
 * @returns {Array} 路线对象数组
 */
/**
 * 取路线的主偏好标签列表（兼容两种 schema）
 * 旧：tags: ['history','culture']；新：tags: { main: [], sub: [] }
 */
function mainTagsOf(raw) {
  if (Array.isArray(raw.tags)) return raw.tags
  if (raw.tags && Array.isArray(raw.tags.main)) return raw.tags.main
  return []
}

/**
 * 取路线的二级细分标签列表（兼容两种 schema）
 * 旧：subTags: ['gudu', ...]；新：tags: { main: [], sub: [] }
 *
 * 统一在出口做一次「泛标签收敛」（data/curated-subtags.js）：
 * folk 这类几乎全城都有的标签，只在核心看点是民俗的城市保留，
 * 否则筛选器上勾它会命中八成城市、看起来像父类没生效。
 */
function subTagsOf(raw) {
  const list = Array.isArray(raw.subTags)
    ? raw.subTags
    : raw.tags && Array.isArray(raw.tags.sub)
      ? raw.tags.sub
      : []
  return curatedSubTags.curateSubTags(raw.cityId || raw.id, list)
}

function getRoutes(lang, prefsObj, checkins) {
  const checkedMap = buildCheckedMap(checkins)

  const prefs = prefsObj || {}
  const main = Array.isArray(prefs.main) ? prefs.main : []
  const sub = Array.isArray(prefs.sub) ? prefs.sub : []
  let list = RAW_ROUTES.slice()

  if (main.length === 0 && sub.length === 0) {
    list = list.slice(0, 3)
  } else if (sub.length > 0) {
    // 细分优先：只保留命中任一已选细分的路线（多选取并集）
    list = list.filter(function (raw) {
      return subTagsOf(raw).filter(function (t) { return sub.indexOf(t) >= 0 }).length > 0
    })
    // 细分命中为 0 且有主偏好 → 回退到主偏好
    if (list.length === 0 && main.length > 0) {
      list = RAW_ROUTES.filter(function (raw) {
        return mainTagsOf(raw).filter(function (t) { return main.indexOf(t) >= 0 }).length > 0
      })
    }
  } else {
    list = list.filter(function (raw) {
      return mainTagsOf(raw).filter(function (t) { return main.indexOf(t) >= 0 }).length > 0
    })
  }

  return list.slice(0, 3).map(function (raw) { return buildRoute(raw, lang, checkedMap) })
}

/**
 * 按 id 取单条路线（行程详情页用）
 * @param {String} id 路线 id
 * @param {String} lang 语言 code
 * @param {Array} checkins 打卡记录
 * @returns {Object|null} 路线对象
 */
function getRouteById(id, lang, checkins) {
  const checkedMap = buildCheckedMap(checkins)
  const raw = RAW_ROUTES.filter(function (r) { return r.id === id })[0]
  return raw ? buildRoute(raw, lang, checkedMap) : null
}

/**
 * 获取偏好列表与顺序（含细分标签），与语言包 pref_xxx / sub_xxx 一一对应
 * @returns {Array} [{ code, key, subs:[{code,key}] }]
 */
function getPreferenceList() {
  return MAIN_PREFS
}

/**
 * 仅新结构路线（带 items 字段的 bj + 60 城），排除旧结构样板 route_2~6
 * 旧样板是成都/西安/上海/桂林/大理的重复版，仅在 route-detail 按需按 id 取用时保留
 * @returns {Array} 新结构 raw 路线数组
 */
function getPlannableRoutes() {
  return RAW_ROUTES.filter(function (r) { return Array.isArray(r.items) })
}

/**
 * 获取全部路线的翻译结构（自建行程页勾选区用）
 * 仅包含新结构路线，排除旧样板 route_2~6 重复城市，与首页筛选口径一致
 * @param {String} lang 语言 code
 * @param {Array} checkins 打卡记录
 * @returns {Array} 新结构路线的 buildRoute 结果
 */
function getAllRoutes(lang, checkins) {
  const checkedMap = buildCheckedMap(checkins)
  return getPlannableRoutes().map(function (raw) {
    return buildRoute(raw, lang, checkedMap)
  })
}

/**
 * 全量条目索引（自建行程与统计去重用）
 * @returns {Object} { [itemKey(=originId)]: { key, type, group, day, slot, routeId } }
 */
function getItemIndex() {
  const index = {}
  RAW_ROUTES.forEach(function (raw) {
    normalizeItems(raw).forEach(function (it) {
      index[it.key] = {
        key: it.key,
        type: it.type,
        group: it.group || null,
        day: it.day || 1,
        slot: it.slot || null,
        routeId: raw.id
      }
    })
  })
  return index
}

/**
 * 条目 → 所属预置路线映射（城市维度按 originId 关联城市去重时使用）
 * @returns {Object} { [itemKey]: routeId }
 */
function getItemRouteMap() {
  const map = {}
  RAW_ROUTES.forEach(function (raw) {
    normalizeItems(raw).forEach(function (it) {
      map[it.key] = raw.id
    })
  })
  return map
}

/**
 * 取某主偏好下的细分 code 列表（用于取消主偏好时级联清除其下的细分选择）
 * @param {String} mainCode 主偏好 code
 * @returns {Array} 细分 code 数组
 */
function getSubCodes(mainCode) {
  const found = MAIN_PREFS.filter(function (p) { return p.code === mainCode })[0]
  return found ? found.subs.map(function (s) { return s.code }) : []
}

/**
 * 区域 → 城市 映射（取自 RAW_ROUTES，复用现有城市名 cityKey，保证与数据同步）
 * 仅收集同时带 region 与 cityKey 的路线；每个区域下列出 { id: cityId||id, key: cityKey }
 * @returns {Object} { huabei: [{id,key}, ...], huadong: [...], ... }
 */
function getRegionCityMap() {
  const map = {}
  REGION_ORDER.forEach(function (r) { map[r] = [] })
  RAW_ROUTES.forEach(function (raw) {
    // 仅纳入 60 城新结构路线（带 items）；旧结构样板 route_2~6 是成都/西安/上海/桂林/大理的重复版，排除避免重复城市
    if (!raw.region || !raw.cityKey || !Array.isArray(raw.items)) return
    if (!map[raw.region]) map[raw.region] = []
    map[raw.region].push({ id: raw.cityId || raw.id, key: raw.cityKey })
  })
  return map
}

/**
 * 统一匹配：偏好 + 区域 + 城市 三维过滤（任一维度为空表示不约束该维度）
 * 匹配规则：
 *   - 区域：仅保留 raw.region 命中选中区域的路线（无 region 的旧结构样板在此被自然排除）
 *   - 城市：仅保留 cityId||id 命中选中城市集合的路线
 *   - 偏好：选中主/细分时按命中分过滤并降序；未选偏好则不过滤（保留全部，沿用现有偏好逻辑）
 *   - 结果按 routeId 去重，同一条路线只出现一次
 *   - 不截断数量（由调用方决定展示前 3 条还是全部）
 * @param {String} lang 语言 code
 * @param {Object} filter { main:[], sub:[], region:String|null, cities:[cityId] }
 * @param {Array} checkins 打卡记录
 * @returns {Array} 全部命中的 buildRoute 结果
 */
function matchRoutes(lang, filterObj, checkins) {
  const checkedMap = buildCheckedMap(checkins)
  const f = filterObj || {}
  const main = Array.isArray(f.main) ? f.main : []
  const sub = Array.isArray(f.sub) ? f.sub : []
  const region = f.region || null
  const cities = Array.isArray(f.cities) ? f.cities : []

  // 仅纳入 60 城新结构路线（带 items）；旧结构样板 route_2~6 为重复城市，排除
  let list = RAW_ROUTES.filter(function (r) { return Array.isArray(r.items) })

  // 区域过滤
  if (region) {
    list = list.filter(function (raw) { return raw.region === region })
  }
  // 城市过滤（多选；region 与 cities 独立生效，通常 cities ⊆ 选中区域下的城市）
  if (cities.length > 0) {
    list = list.filter(function (raw) {
      const cid = raw.cityId || raw.id
      return cities.indexOf(cid) >= 0
    })
  }
  // —— 偏好过滤：细分（sub）优先；无细分命中才回退到主偏好（main）——
  // 修复要点：此前用 mainHit*10 + subHit 的加权评分，主偏好权重压过细分，
  // 导致「选沙漠」把整个自然类（34 条）都放进来。现在改为：
  //   1) 选了细分 → 只保留命中任一已选细分的路线（多选取并集），主偏好仅参与排序；
  //   2) 细分命中为 0 → 若选了主偏好则回退到主偏好，并置 fellBack 标记供页面提示；
  //   3) 都未命中 → 返回空。
  let fellBack = false
  function hitsMain(raw) {
    return mainTagsOf(raw).filter(function (t) { return main.indexOf(t) >= 0 }).length
  }
  function hitsSub(raw) {
    return subTagsOf(raw).filter(function (t) { return sub.indexOf(t) >= 0 }).length
  }

  if (sub.length > 0) {
    const subList = list.filter(function (raw) { return hitsSub(raw) > 0 })
    if (subList.length > 0) {
      list = subList
      // 同时命中主偏好的排前面（仅排序，不扩大结果集）
      if (main.length > 0) {
        list = list.slice().sort(function (a, b) { return hitsMain(b) - hitsMain(a) })
      }
    } else if (main.length > 0) {
      list = list.filter(function (raw) { return hitsMain(raw) > 0 })
      fellBack = true
    } else {
      list = []
    }
  } else if (main.length > 0) {
    list = list.filter(function (raw) { return hitsMain(raw) > 0 })
  }

  // 去重（按 routeId）
  const seen = {}
  list = list.filter(function (raw) {
    if (seen[raw.id]) return false
    seen[raw.id] = true
    return true
  })

  const result = list.map(function (raw) { return buildRoute(raw, lang, checkedMap) })
  // 回退信息挂在返回数组上（数组可带属性，调用方读标志后再 slice 不受影响）
  result.fellBack = fellBack
  result.fallbackSub = fellBack ? sub.slice() : []
  result.fallbackMain = fellBack ? main.slice() : []
  return result
}

/**
 * 主偏好 code → 条目类型的映射
 *
 * 条目本身只有 attractions / food / culture / shopping 四类，**没有标签字段**
 * （字段仅 key / type / group / day / slot / descKey），
 * 所以「主偏好」能直接落到条目类型上；「细分偏好」（火锅、博物馆等）
 * 在数据层是**路线级**标签，条目上没有对应关系，无法精确到条目。
 */
const MAIN_TO_TYPE = {
  food: ['food'],
  culture: ['culture'],
  shopping: ['shopping'],
  // 景点横跨「自然」与「历史」两类主偏好：选任一都把景点纳入
  nature: ['attractions'],
  history: ['attractions']
}

/**
 * 条目级筛选：从选中城市的路线里，挑出命中主偏好的**条目**
 *
 * 与 matchRoutes 的区别：matchRoutes 是路线级（整条路线命中标签就整条进来），
 * 本函数把粒度降到条目 —— 解决「选上海 + 美食」却看到所有城市美食路线的问题。
 *
 * ⚠️ 只处理主偏好。传入 sub（细分）时本函数不据此过滤条目：
 *   细分是路线级标签，条目无法判定。返回的 usedSub 供调用方识别，
 *   由页面决定是否回退到路线视图，避免用户看到「选了火锅但结果没变」的假象。
 *
 * @param {String} lang 语言 code
 * @param {Object} filterObj { cities: [], main: [], sub: [] }
 * @param {Array} checkins 打卡记录（用于算 checked）
 * @returns {{items: Array, main: Array, sub: Array, usedSub: Boolean, cityIds: Array}}
 *   items 命中条目 [{ id, itemKey, name, type, routeId, routeName, city, checked }]
 */
function matchItemsByPref(lang, filterObj, checkins) {
  const f = filterObj || {}
  const main = Array.isArray(f.main) ? f.main : []
  const sub = Array.isArray(f.sub) ? f.sub : []
  const cities = Array.isArray(f.cities) ? f.cities : []
  const checkedMap = buildCheckedMap(checkins)
  const usedSub = sub.length > 0

  // 无城市或无主偏好 = 无条目级筛选的意义（那是「全城该偏好」场景，走路线视图）
  if (cities.length === 0 || main.length === 0) {
    return { items: [], main: main, sub: sub, usedSub: usedSub, cityIds: cities.slice() }
  }

  // 主偏好 → 条目类型集合
  const wantTypes = {}
  main.forEach(function (code) {
    ;(MAIN_TO_TYPE[code] || []).forEach(function (t) { wantTypes[t] = true })
  })
  const typeKeys = Object.keys(wantTypes)
  if (typeKeys.length === 0) {
    return { items: [], main: main, sub: sub, usedSub: usedSub, cityIds: cities.slice() }
  }

  const rows = []
  const plannable = getPlannableRoutes()
  cities.forEach(function (cid) {
    plannable.forEach(function (raw) {
      const rawCity = raw.cityId || raw.id
      if (rawCity !== cid) return
      const routeName = i18n.t(lang, raw.nameKey)
      const cityName = i18n.t(lang, raw.cityKey)
      ;(raw.items || []).forEach(function (it) {
        // ⚠️ 这里刻意**不校验路线自身的 main 标签**。
        // 路线级标签是对整条路线的概括，覆盖不全（实测上海的 main 只有
        // shopping/culture，但它实际有 4 个美食条目、5 个景点）。
        // 条目级筛选的语义是「这个城市里属于该偏好的条目」，
        // 因此只按条目自身的 type 判定，路线标签不参与 —— 这也正是
        // 「选上海 + 美食」能出结果、而路线级筛选出不来 0 条的原因。
        if (typeKeys.indexOf(it.type) < 0) return
        rows.push({
          id: raw.id + '|' + it.key,
          itemKey: it.key,
          name: i18n.t(lang, it.key),
          type: it.type,
          routeId: raw.id,
          routeName: routeName,
          city: cityName,
          checked: !!checkedMap[it.key]
        })
      })
    })
  })

  return { items: rows, main: main, sub: sub, usedSub: usedSub, cityIds: cities.slice() }
}

module.exports = {
  RAW_ROUTES: RAW_ROUTES,
  GROUPS: GROUPS,
  SLOT_ORDER: SLOT_ORDER,
  REGION_ORDER: REGION_ORDER,
  getRoutes: getRoutes,
  getRouteById: getRouteById,
  getAllRoutes: getAllRoutes,
  getPlannableRoutes: getPlannableRoutes,
  getItemIndex: getItemIndex,
  getItemRouteMap: getItemRouteMap,
  getPreferenceList: getPreferenceList,
  getSubCodes: getSubCodes,
  getRegionCityMap: getRegionCityMap,
  matchRoutes: matchRoutes,
  matchItemsByPref: matchItemsByPref,
  buildRoute: buildRoute
}
