// lib/city-coords.ts
// 本地经纬度表 —— 用于地图上的涟漪标记，避免依赖外部 Geo API。
//
// 坐标格式：[经度, 纬度]（ECharts geo 坐标系就是这个顺序，别写成 [lat, lng]）
// 精度：城市中心点，国家尺度下误差可忽略（1° ≈ 7px）。
//
// 兜底顺序：cityId → 省会中心（PROVINCE_CENTER）→ 不显示标记
// 说明：和风 GeoAPI 在当前环境被 Key 安全策略拒绝（403），所以本地表是主路径，而不是备用。

export const CITY_COORD: Record<string, [number, number]> = {
  // ── 华北 ──
  bj: [116.41, 39.9],
  tianjin: [117.2, 39.13],
  chengde: [117.96, 40.99],
  shijiazhuang: [114.51, 38.04],
  huhehaote: [111.75, 40.84],
  qinhuangdao: [119.6, 39.94],
  datong: [113.3, 40.08],
  pingyao: [112.18, 37.19],
  wutaishan: [113.59, 38.98],

  // ── 东北 ──
  shenyang: [123.43, 41.8],
  changchun: [125.32, 43.82],
  yanji: [129.51, 42.89],
  haerbin: [126.53, 45.8],
  dalian: [121.62, 38.91],

  // ── 华东 ──
  shanghai: [121.47, 31.23],
  nanjing: [118.8, 32.06],
  suzhou: [120.62, 31.3],
  hangzhou: [120.15, 30.27],
  yangzhou: [119.41, 32.39],
  shaoxing: [120.58, 30.03],
  wuxi: [120.31, 31.49],
  ningbo: [121.55, 29.87],
  huangshan: [118.34, 29.71],
  jinan: [117.12, 36.65],
  quanzhou: [118.68, 24.87],
  xiamen: [118.09, 24.48],
  qingdao: [120.38, 36.07],
  taian: [117.09, 36.19],
  qufu: [116.99, 35.58],
  yantai: [121.39, 37.54],
  weihai: [122.12, 37.51],
  zhoushan: [122.21, 29.99],
  jiaxing: [120.76, 30.75],
  huzhou: [120.09, 30.89],
  wenzhou: [120.7, 28.0],
  wuyishan: [118.04, 27.76],
  fuzhou: [119.3, 26.08],

  // ── 华中 ──
  jingdezhen: [117.18, 29.27],
  luoyang: [112.45, 34.62],
  kaifeng: [114.31, 34.8],
  wuhan: [114.31, 30.59],
  zhengzhou: [113.63, 34.75],
  hefei: [117.23, 31.82],
  changsha: [112.94, 28.23],
  zhangjiajie: [110.48, 29.13],
  shangrao: [117.94, 28.45],
  jiujiang: [116.0, 29.71],
  fenghuang: [109.6, 27.95],
  yichang: [111.29, 30.69],
  shiyan: [110.79, 32.63],
  enshi: [109.49, 30.27],
  shennongjia: [110.68, 31.74],
  chenzhou: [113.01, 25.77],
  hengyang: [112.57, 26.89],
  yueyang: [113.13, 29.36],

  // ── 华南 ──
  guangzhou: [113.26, 23.13],
  shenzhen: [114.06, 22.55],
  chaozhou: [116.62, 23.66],
  hongkong: [114.17, 22.32],
  haikou: [110.2, 20.04],
  sanya: [109.51, 18.25],
  guilin: [110.29, 25.27],
  beihai: [109.12, 21.47],
  yangshuo: [110.5, 24.78],
  zhuhai: [113.58, 22.27],
  foshan: [113.12, 23.02],
  shantou: [116.68, 23.35],
  zhaoqing: [112.47, 23.05],
  shaoguan: [113.6, 24.81],

  // ── 西南 ──
  chengdu: [104.07, 30.57],
  chongqing: [106.55, 29.56],
  guiyang: [106.63, 26.65],
  kunming: [102.83, 24.88],
  dali: [100.23, 25.6],
  lijiang: [100.23, 26.86],
  xianggelila: [99.7, 27.83],
  jiuzhaigou: [103.92, 33.26],
  xishuangbanna: [100.8, 22.01],
  lasa: [91.11, 29.65],
  linzhi: [94.36, 29.65],
  leshan: [103.77, 29.55],
  emeishan: [103.48, 29.6],
  shigatse: [88.88, 29.27],
  tengchong: [98.49, 25.02],
  anshun: [105.95, 26.25],
  kaili: [107.98, 26.58],
  tongren: [109.19, 27.72],

  // ── 西北 ──
  xian: [108.94, 34.34],
  dunhuang: [94.66, 40.14],
  lanzhou: [103.83, 36.06],
  xining: [101.78, 36.62],
  yinchuan: [106.23, 38.49],
  kashi: [75.99, 39.47],
  yili: [81.32, 43.92],
  zhangye: [100.45, 38.93],
  jiayuguan: [98.29, 39.77],
  tianshui: [105.72, 34.58],
  turpan: [89.19, 42.95],
  altay: [88.14, 47.85],
  yanan: [109.49, 36.59]
};

/** 省会/首府中心点：按 province code 兜底 */
export const PROVINCE_CENTER: Record<string, [number, number]> = {
  beijing: [116.41, 39.9],
  tianjin: [117.2, 39.13],
  hebei: [114.51, 38.04],
  shanxi: [112.55, 37.87],
  neimenggu: [111.75, 40.84],
  liaoning: [123.43, 41.8],
  jilin: [125.32, 43.82],
  heilongjiang: [126.53, 45.8],
  shanghai: [121.47, 31.23],
  jiangsu: [118.8, 32.06],
  zhejiang: [120.15, 30.27],
  anhui: [117.23, 31.82],
  fujian: [119.3, 26.08],
  jiangxi: [115.86, 28.68],
  shandong: [117.12, 36.65],
  henan: [113.63, 34.75],
  hubei: [114.31, 30.59],
  hunan: [112.94, 28.23],
  guangdong: [113.26, 23.13],
  guangxi: [108.37, 22.82],
  hainan: [110.2, 20.04],
  chongqing: [106.55, 29.56],
  sichuan: [104.07, 30.57],
  guizhou: [106.63, 26.65],
  yunnan: [102.83, 24.88],
  xizang: [91.11, 29.65],
  shaanxi: [108.94, 34.34],
  gansu: [103.83, 36.06],
  qinghai: [101.78, 36.62],
  ningxia: [106.23, 38.49],
  xinjiang: [87.62, 43.79],
  taiwan: [121.56, 25.03],
  hongkong: [114.17, 22.32],
  macao: [113.55, 22.2]
};

/** 取城市坐标：优先城市中心，其次省会，最后 null */
export function coordOf(cityId?: string, provinceCode?: string): [number, number] | null {
  if (cityId && CITY_COORD[cityId]) return CITY_COORD[cityId];
  if (provinceCode && PROVINCE_CENTER[provinceCode]) return PROVINCE_CENTER[provinceCode];
  return null;
}
