// data/cities.js —— 城市 → 和风天气 LocationID 映射
// 取自小程序云函数 syncWeather / getWeather 的 CITIES（cityId 与 routes.js 完全一致，adcode 为和风 LocationID）
// 天气本地代理 /api/weather 通过 cityId 查到这里的和风 LocationID 再请求和风接口。

const CITIES = [
  { cityId: 'bj', adcode: '101010100', lat: 39.9, lng: 116.41 },
  { cityId: 'tianjin', adcode: '101030100', lat: 39.13, lng: 117.2 },
  { cityId: 'chengde', adcode: '101090402', lat: 40.99, lng: 117.96 },
  { cityId: 'shijiazhuang', adcode: '101090101', lat: 38.04, lng: 114.51 },
  { cityId: 'huhehaote', adcode: '101080101', lat: 40.84, lng: 111.75 },
  { cityId: 'qinhuangdao', adcode: '101091101', lat: 39.94, lng: 119.6 },
  { cityId: 'shenyang', adcode: '101070101', lat: 41.8, lng: 123.43 },
  { cityId: 'changchun', adcode: '101060101', lat: 43.82, lng: 125.32 },
  { cityId: 'yanji', adcode: '101060301', lat: 42.89, lng: 129.51 },
  { cityId: 'haerbin', adcode: '101050101', lat: 45.8, lng: 126.53 },
  { cityId: 'dalian', adcode: '101070201', lat: 38.91, lng: 121.62 },
  { cityId: 'shanghai', adcode: '101020100', lat: 31.23, lng: 121.47 },
  { cityId: 'nanjing', adcode: '101190101', lat: 32.06, lng: 118.8 },
  { cityId: 'suzhou', adcode: '101190401', lat: 31.3, lng: 120.62 },
  { cityId: 'hangzhou', adcode: '101210101', lat: 30.27, lng: 120.15 },
  { cityId: 'yangzhou', adcode: '101190601', lat: 32.39, lng: 119.41 },
  { cityId: 'shaoxing', adcode: '101210501', lat: 30.03, lng: 120.58 },
  { cityId: 'wuxi', adcode: '101190201', lat: 31.49, lng: 120.31 },
  { cityId: 'ningbo', adcode: '101210401', lat: 29.87, lng: 121.55 },
  { cityId: 'huangshan', adcode: '101221001', lat: 29.71, lng: 118.34 },
  { cityId: 'jinan', adcode: '101120101', lat: 36.65, lng: 117.12 },
  { cityId: 'quanzhou', adcode: '101230501', lat: 24.87, lng: 118.68 },
  { cityId: 'jingdezhen', adcode: '101240801', lat: 29.27, lng: 117.18 },
  { cityId: 'xiamen', adcode: '101230201', lat: 24.48, lng: 118.09 },
  { cityId: 'qingdao', adcode: '101120201', lat: 36.07, lng: 120.38 },
  { cityId: 'luoyang', adcode: '101180901', lat: 34.62, lng: 112.45 },
  { cityId: 'kaifeng', adcode: '101180801', lat: 34.8, lng: 114.31 },
  { cityId: 'wuhan', adcode: '101200101', lat: 30.59, lng: 114.31 },
  { cityId: 'zhengzhou', adcode: '101180101', lat: 34.75, lng: 113.63 },
  { cityId: 'hefei', adcode: '101220101', lat: 31.82, lng: 117.23 },
  { cityId: 'shangrao', adcode: '101240301', lat: 28.45, lng: 117.94 },
  { cityId: 'changsha', adcode: '101250101', lat: 28.23, lng: 112.94 },
  { cityId: 'fenghuang', adcode: '101251505', lat: 27.95, lng: 109.6 },
  { cityId: 'zhangjiajie', adcode: '101251101', lat: 29.13, lng: 110.48 },
  { cityId: 'jiujiang', adcode: '101240201', lat: 29.71, lng: 116.0 },
  { cityId: 'guangzhou', adcode: '101280101', lat: 23.13, lng: 113.26 },
  { cityId: 'shenzhen', adcode: '101280601', lat: 22.55, lng: 114.06 },
  { cityId: 'chaozhou', adcode: '101281501', lat: 23.66, lng: 116.62 },
  { cityId: 'hongkong', adcode: '101320101', lat: 22.32, lng: 114.17 },
  { cityId: 'haikou', adcode: '101310101', lat: 20.04, lng: 110.2 },
  { cityId: 'sanya', adcode: '101310201', lat: 18.25, lng: 109.51 },
  { cityId: 'guilin', adcode: '101300501', lat: 25.27, lng: 110.29 },
  { cityId: 'chengdu', adcode: '101270101', lat: 30.57, lng: 104.07 },
  { cityId: 'chongqing', adcode: '101040100', lat: 29.56, lng: 106.55 },
  { cityId: 'guiyang', adcode: '101260101', lat: 26.65, lng: 106.63 },
  { cityId: 'kunming', adcode: '101290101', lat: 24.88, lng: 102.83 },
  { cityId: 'dali', adcode: '101290213', lat: 25.6, lng: 100.23 },
  { cityId: 'lijiang', adcode: '101291401', lat: 26.86, lng: 100.23 },
  { cityId: 'xianggelila', adcode: '101291301', lat: 27.83, lng: 99.7 },
  { cityId: 'jiuzhaigou', adcode: '101271906', lat: 33.26, lng: 103.92 },
  { cityId: 'xishuangbanna', adcode: '101291601', lat: 22.01, lng: 100.8 },
  { cityId: 'lasa', adcode: '101140101', lat: 29.65, lng: 91.11 },
  { cityId: 'linzhi', adcode: '101140401', lat: 29.65, lng: 94.36 },
  { cityId: 'xian', adcode: '101110101', lat: 34.34, lng: 108.94 },
  { cityId: 'dunhuang', adcode: '101160808', lat: 40.14, lng: 94.66 },
  { cityId: 'lanzhou', adcode: '101160101', lat: 36.06, lng: 103.83 },
  { cityId: 'xining', adcode: '101150101', lat: 36.62, lng: 101.78 },
  { cityId: 'yinchuan', adcode: '101170101', lat: 38.49, lng: 106.23 },
  { cityId: 'kashi', adcode: '101130913', lat: 39.47, lng: 75.99 },
  { cityId: 'yili', adcode: '101131001', lat: 43.92, lng: 81.32 },

  // ===== 扩充的热门旅游城市（网页版共 110 城）=====
  // adcode 均为和风天气 LocationID（纯数字，非国家行政区划代码）。
  // 注意：阿勒泰 / 日喀则在此沿用项目既有 cityId（altay / shigatse），
  //       而非 aletai / rikaze —— 必须与 data/cities-extra.js 的 cityId 一致，
  //       否则 locationIdOf() 查不到、天气永远 --°。
  { cityId: 'leshan', adcode: '101271401', lat: 29.55, lng: 103.77 },
  { cityId: 'taian', adcode: '101120801', lat: 36.19, lng: 117.09 },
  { cityId: 'jining', adcode: '101120701', lat: 35.41, lng: 116.59 },
  { cityId: 'datong', adcode: '101100201', lat: 40.08, lng: 113.3 },
  { cityId: 'jinzhong', adcode: '101100401', lat: 37.69, lng: 112.75 },
  { cityId: 'xinzhou', adcode: '101100201', lat: 38.42, lng: 112.73 },
  { cityId: 'taiyuan', adcode: '101100101', lat: 37.8706, lng: 112.5489 },
  { cityId: 'yantai', adcode: '101120501', lat: 37.54, lng: 121.39 },
  { cityId: 'weihai', adcode: '101121301', lat: 37.51, lng: 122.12 },
  { cityId: 'zhoushan', adcode: '101211101', lat: 29.99, lng: 122.21 },
  { cityId: 'jiaxing', adcode: '101210301', lat: 30.75, lng: 120.76 },
  { cityId: 'huzhou', adcode: '101210201', lat: 30.89, lng: 120.09 },
  { cityId: 'wenzhou', adcode: '101210701', lat: 28.0, lng: 120.7 },
  { cityId: 'nanping', adcode: '101230901', lat: 26.64, lng: 118.18 },
  { cityId: 'fuzhou', adcode: '101230101', lat: 26.08, lng: 119.3 },
  { cityId: 'yichang', adcode: '101200901', lat: 30.69, lng: 111.29 },
  { cityId: 'shiyan', adcode: '101201101', lat: 32.63, lng: 110.79 },
  { cityId: 'enshi', adcode: '101201001', lat: 30.27, lng: 109.49 },
  { cityId: 'beihai', adcode: '101301301', lat: 21.47, lng: 109.12 },
  { cityId: 'zhuhai', adcode: '101280701', lat: 22.27, lng: 113.58 },
  { cityId: 'foshan', adcode: '101280800', lat: 23.02, lng: 113.12 },
  { cityId: 'shantou', adcode: '101280501', lat: 23.35, lng: 116.68 },
  { cityId: 'zhaoqing', adcode: '101280901', lat: 23.05, lng: 112.47 },
  { cityId: 'shaoguan', adcode: '101280201', lat: 24.81, lng: 113.6 },
  { cityId: 'chenzhou', adcode: '101250501', lat: 25.77, lng: 113.01 },
  { cityId: 'hengyang', adcode: '101250401', lat: 26.89, lng: 112.57 },
  { cityId: 'yueyang', adcode: '101251001', lat: 29.36, lng: 113.13 },
  { cityId: 'zhangye', adcode: '101160701', lat: 38.93, lng: 100.45 },
  { cityId: 'jiayuguan', adcode: '101161401', lat: 39.77, lng: 98.29 },
  { cityId: 'tianshui', adcode: '101160901', lat: 34.58, lng: 105.72 },
  { cityId: 'turpan', adcode: '101130501', lat: 42.95, lng: 89.19 },
  { cityId: 'altay', adcode: '101131401', lat: 47.85, lng: 88.14 },
  { cityId: 'yanan', adcode: '101110300', lat: 36.59, lng: 109.49 },
  { cityId: 'shigatse', adcode: '101140201', lat: 29.27, lng: 88.88 },
  { cityId: 'baoshan', adcode: '101290501', lat: 25.11, lng: 99.17 },
  { cityId: 'anshun', adcode: '101260301', lat: 26.25, lng: 105.95 },
  { cityId: 'qiandongnan', adcode: '101260501', lat: 26.58, lng: 107.98 },
  { cityId: 'tongren', adcode: '101260601', lat: 27.72, lng: 109.19 },
  { cityId: 'weifang', adcode: '101120601', lat: 36.71, lng: 119.16 },
  { cityId: 'yibin', adcode: '101270701', lat: 28.77, lng: 104.62 },
  { cityId: 'hulunbuir', adcode: '101081001', lat: 49.21, lng: 119.77 },
  { cityId: 'yichun', adcode: '101050701', lat: 47.73, lng: 128.9 },
  { cityId: 'qiannan', adcode: '101261101', lat: 26.26, lng: 107.52 },
  { cityId: 'qianxinan', adcode: '101260901', lat: 25.09, lng: 104.89 },
  { cityId: 'macau', adcode: '101330101', lat: 22.19, lng: 113.54 },
  { cityId: 'chongzuo', adcode: '101290701', lat: 22.38, lng: 107.36 },
  { cityId: 'baise', adcode: '101291001', lat: 23.9, lng: 106.6 },
  { cityId: 'qingyuan', adcode: '101281101', lat: 23.68, lng: 113.06 },
  { cityId: 'liangshan', adcode: '101271601', lat: 27.89, lng: 102.26 },
  { cityId: 'ordos', adcode: '101080701', lat: 39.82, lng: 109.99 }
];

function locationIdOf(cityId) {
  const hit = CITIES.find(function (c) { return c.cityId === cityId });
  return hit ? hit.adcode : null;
}

// 静态经纬度（预置，无需运行时请求和风 GeoAPI）：
// 返回 [lat, lng]（注意顺序，与 route 页 coord 属性一致；ECharts 需要 [lng, lat]，由 MapView 翻转）
function coordOfCity(cityId) {
  const hit = CITIES.find(function (c) { return c.cityId === cityId });
  return hit && typeof hit.lat === 'number' ? [hit.lat, hit.lng] : null;
}

module.exports = { CITIES, locationIdOf, coordOfCity };
