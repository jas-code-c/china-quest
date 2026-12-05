// data/budget-config.js —— 费用预估的静态参数（Web 端专用，2026-11 重建）
//
// 模型：住宿 + 餐饮 + 门票体验 + 市内交通 + 远郊附加 + 城际交通。
//   · 城市尺度差异极大（呼伦贝尔/张掖/吐鲁番等远郊景点动辄上百公里），
//     单靠「每天 $8 市内交通」覆盖不了远郊大巴/包车与跨城高铁/机票。
//   · 全部金额单位为美元（USD），面向外国游客的粗估，不含国际机票。
//
// 分档参数只放在 tiers；门票($15/条目)与远郊附加($20/天)三档统一，不进 tiers。

const BUDGET_CONFIG = {
  tiers: {
    economy: { lodging: 40, breakfast: 8, mainMeal: 15, cityTransport: 5, intercity: 50 },
    comfort: { lodging: 100, breakfast: 15, mainMeal: 30, cityTransport: 15, intercity: 120 },
    luxury: { lodging: 250, breakfast: 30, mainMeal: 80, cityTransport: 40, intercity: 300 }
  },
  /** 门票 / 文化体验：统一 $15 每条非美食条目 */
  ticketPerItem: 15,
  /** 远郊/景区交通附加费：标记 remote 的城市每天额外 $20（大巴/包车分摊） */
  remoteDailyExtra: 20,
  /** 每天默认正餐顿数：用于 (D×2 - F) 计算还需自费的正餐数 */
  mainMealsPerDay: 2
};

/**
 * 地广人稀 / 远郊景点跨度大的城市：市区到景区动辄 1~3 小时车程，
 * 需要额外的包车或旅游大巴分摊。命中即按天加收 remoteDailyExtra。
 */
const REMOTE_CITIES = {
  hulunbuir: true, // 呼伦贝尔：草原景点横跨数百公里
  zhangye: true, // 张掖：七彩丹霞 / 马蹄寺分散
  altay: true, // 阿勒泰：喀纳斯 / 禾木远郊
  turpan: true, // 吐鲁番：葡萄沟 / 交河故城分散
  ordos: true, // 鄂尔多斯：响沙湾 / 成陵远郊
  shigatse: true, // 日喀则：珠峰 / 扎什伦布寺跨度大
  jiayuguan: true, // 嘉峪关：悬壁长城 / 长城第一墩远郊
  lasa: true, // 拉萨：纳木错 / 羊湖远郊
  xining: true, // 西宁：青海湖 / 塔尔寺远郊
  yichun: true, // 伊春：森林公园跨度大
  yanan: true, // 延安：壶口瀑布远郊
  liangshan: true, // 凉山：螺髻山 / 泸沽湖远郊
  baise: true, // 百色：通灵大峡谷 / 天坑远郊
  chongzuo: true, // 崇左：德天瀑布远郊
  qianxinan: true, // 黔西南：万峰林 / 马岭河远郊
  qiannan: true, // 黔南：荔波小七孔远郊
  tianshui: true, // 天水：麦积山远郊
  tongren: true // 铜仁：梵净山远郊
};

function isRemoteCity(cityId) {
  return Boolean(cityId && REMOTE_CITIES[String(cityId).toLowerCase()]);
}

module.exports = { BUDGET_CONFIG, REMOTE_CITIES, isRemoteCity };
