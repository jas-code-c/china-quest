// data/provinces.js —— 省级行政区定义 + 110 城归属（CJS，供 routes.js 直接 require）
//
// 用途：
//   1) buildRoute() 给每条路线注入 province（省份 code），供首页「探索地域」二级筛选；
//   2) lib/province-map.ts 复用同一份映射，保证「地图点亮」与「筛选」口径一致。
//
// 34 个省级行政区（23 省 + 5 自治区 + 4 直辖市 + 2 特别行政区），含台湾、香港、澳门。
// 城市库实际只覆盖 31 个（台湾、澳门暂无路线），其余仍保留定义以便筛选器完整展示。

/** 七大地理分区（与 routes.js 的 REGION_ORDER 一致） */
const PROVINCES = [
  // —— 华北 ——
  { code: 'beijing', region: 'huabei', zh: '北京', en: 'Beijing' },
  { code: 'tianjin', region: 'huabei', zh: '天津', en: 'Tianjin' },
  { code: 'hebei', region: 'huabei', zh: '河北', en: 'Hebei' },
  { code: 'shanxi', region: 'huabei', zh: '山西', en: 'Shanxi' },
  { code: 'neimenggu', region: 'huabei', zh: '内蒙古', en: 'Inner Mongolia' },

  // —— 东北 ——
  { code: 'liaoning', region: 'dongbei', zh: '辽宁', en: 'Liaoning' },
  { code: 'jilin', region: 'dongbei', zh: '吉林', en: 'Jilin' },
  { code: 'heilongjiang', region: 'dongbei', zh: '黑龙江', en: 'Heilongjiang' },

  // —— 华东 ——
  { code: 'shanghai', region: 'huadong', zh: '上海', en: 'Shanghai' },
  { code: 'jiangsu', region: 'huadong', zh: '江苏', en: 'Jiangsu' },
  { code: 'zhejiang', region: 'huadong', zh: '浙江', en: 'Zhejiang' },
  { code: 'anhui', region: 'huadong', zh: '安徽', en: 'Anhui' },
  { code: 'fujian', region: 'huadong', zh: '福建', en: 'Fujian' },
  { code: 'jiangxi', region: 'huadong', zh: '江西', en: 'Jiangxi' },
  { code: 'shandong', region: 'huadong', zh: '山东', en: 'Shandong' },
  { code: 'taiwan', region: 'huadong', zh: '台湾', en: 'Taiwan' },

  // —— 华中 ——
  { code: 'henan', region: 'huazhong', zh: '河南', en: 'Henan' },
  { code: 'hubei', region: 'huazhong', zh: '湖北', en: 'Hubei' },
  { code: 'hunan', region: 'huazhong', zh: '湖南', en: 'Hunan' },

  // —— 华南 ——
  { code: 'guangdong', region: 'huanan', zh: '广东', en: 'Guangdong' },
  { code: 'guangxi', region: 'huanan', zh: '广西', en: 'Guangxi' },
  { code: 'hainan', region: 'huanan', zh: '海南', en: 'Hainan' },
  { code: 'hongkong', region: 'huanan', zh: '香港', en: 'Hong Kong' },
  { code: 'macao', region: 'huanan', zh: '澳门', en: 'Macao' },

  // —— 西南 ——
  { code: 'chongqing', region: 'xinan', zh: '重庆', en: 'Chongqing' },
  { code: 'sichuan', region: 'xinan', zh: '四川', en: 'Sichuan' },
  { code: 'guizhou', region: 'xinan', zh: '贵州', en: 'Guizhou' },
  { code: 'yunnan', region: 'xinan', zh: '云南', en: 'Yunnan' },
  { code: 'xizang', region: 'xinan', zh: '西藏', en: 'Tibet' },

  // —— 西北 ——
  { code: 'shaanxi', region: 'xibei', zh: '陕西', en: 'Shaanxi' },
  { code: 'gansu', region: 'xibei', zh: '甘肃', en: 'Gansu' },
  { code: 'qinghai', region: 'xibei', zh: '青海', en: 'Qinghai' },
  { code: 'ningxia', region: 'xibei', zh: '宁夏', en: 'Ningxia' },
  { code: 'xinjiang', region: 'xibei', zh: '新疆', en: 'Xinjiang' }
];

/** 城市 id → 省份 code（覆盖行程库全部 110 城） */
const CITY_PROVINCE_CODE = {
  // 直辖市
  bj: 'beijing',
  tianjin: 'tianjin',
  shanghai: 'shanghai',
  chongqing: 'chongqing',

  // 华北
  shijiazhuang: 'hebei',
  chengde: 'hebei',
  qinhuangdao: 'hebei',
  datong: 'shanxi',
  jinzhong: 'shanxi',
  xinzhou: 'shanxi',
  taiyuan: 'shanxi',
  huhehaote: 'neimenggu',

  // 东北
  shenyang: 'liaoning',
  dalian: 'liaoning',
  changchun: 'jilin',
  yanji: 'jilin',
  haerbin: 'heilongjiang',

  // 华东
  nanjing: 'jiangsu',
  suzhou: 'jiangsu',
  wuxi: 'jiangsu',
  yangzhou: 'jiangsu',
  hangzhou: 'zhejiang',
  ningbo: 'zhejiang',
  wenzhou: 'zhejiang',
  shaoxing: 'zhejiang',
  huzhou: 'zhejiang',
  jiaxing: 'zhejiang',
  zhoushan: 'zhejiang',
  hefei: 'anhui',
  huangshan: 'anhui',
  fuzhou: 'fujian',
  xiamen: 'fujian',
  quanzhou: 'fujian',
  nanping: 'fujian',
  jingdezhen: 'jiangxi',
  jiujiang: 'jiangxi',
  shangrao: 'jiangxi',
  jinan: 'shandong',
  qingdao: 'shandong',
  taian: 'shandong',
  jining: 'shandong',
  weihai: 'shandong',
  yantai: 'shandong',

  // 华中
  zhengzhou: 'henan',
  luoyang: 'henan',
  kaifeng: 'henan',
  wuhan: 'hubei',
  yichang: 'hubei',
  shiyan: 'hubei',
  enshi: 'hubei',
  changsha: 'hunan',
  zhangjiajie: 'hunan',
  fenghuang: 'hunan',
  hengyang: 'hunan',
  chenzhou: 'hunan',
  yueyang: 'hunan',

  // 华南
  guangzhou: 'guangdong',
  shenzhen: 'guangdong',
  zhuhai: 'guangdong',
  foshan: 'guangdong',
  chaozhou: 'guangdong',
  shantou: 'guangdong',
  shaoguan: 'guangdong',
  zhaoqing: 'guangdong',
  guilin: 'guangxi',
  beihai: 'guangxi',
  haikou: 'hainan',
  sanya: 'hainan',
  hongkong: 'hongkong',

  // 西南
  chengdu: 'sichuan',
  leshan: 'sichuan',
  jiuzhaigou: 'sichuan',
  guiyang: 'guizhou',
  anshun: 'guizhou',
  qiandongnan: 'guizhou',
  tongren: 'guizhou',
  kunming: 'yunnan',
  dali: 'yunnan',
  lijiang: 'yunnan',
  xianggelila: 'yunnan',
  xishuangbanna: 'yunnan',
  baoshan: 'yunnan',
  lasa: 'xizang',
  linzhi: 'xizang',
  shigatse: 'xizang',

  // 西北
  xian: 'shaanxi',
  yanan: 'shaanxi',
  lanzhou: 'gansu',
  dunhuang: 'gansu',
  zhangye: 'gansu',
  jiayuguan: 'gansu',
  tianshui: 'gansu',
  xining: 'qinghai',
  yinchuan: 'ningxia',
  turpan: 'xinjiang',
  kashi: 'xinjiang',
  yili: 'xinjiang',
  altay: 'xinjiang',
  weifang: 'shandong',
  yibin: 'sichuan',
  hulunbuir: 'neimenggu',
  yichun: 'heilongjiang',
  qiannan: 'guizhou',
  qianxinan: 'guizhou',
  macau: 'macao',
  chongzuo: 'guangxi',
  baise: 'guangxi',
  qingyuan: 'guangdong',
  liangshan: 'sichuan',
  ordos: 'neimenggu'
};

/** 短名 → GeoJSON 全名（地图匹配用，须与 data/china-provinces.json 的 properties.name 完全一致） */
const GEO_NAME = {
  内蒙古: '内蒙古自治区',
  广西: '广西壮族自治区',
  西藏: '西藏自治区',
  宁夏: '宁夏回族自治区',
  新疆: '新疆维吾尔自治区',
  香港: '香港特别行政区',
  澳门: '澳门特别行政区',
  台湾: '台湾省'
};

const MUNICIPALITIES = ['beijing', 'tianjin', 'shanghai', 'chongqing'];

PROVINCES.forEach(function (p) {
  if (GEO_NAME[p.zh]) {
    p.geo = GEO_NAME[p.zh];
  } else if (MUNICIPALITIES.indexOf(p.code) >= 0) {
    p.geo = p.zh + '市';
  } else {
    p.geo = p.zh + '省';
  }
});

const PROVINCE_BY_CODE = PROVINCES.reduce(function (acc, p) {
  acc[p.code] = p;
  return acc;
}, {});

/** 城市 id → 省份 code；未知返回 null */
function provinceCodeOfCity(cityId) {
  return CITY_PROVINCE_CODE[cityId] || null;
}

/** 省份 code → 七大区 code；未知返回 null */
function regionOfProvince(code) {
  const p = PROVINCE_BY_CODE[code];
  return p ? p.region : null;
}

/** 按大区分组省份（筛选器用） */
function provincesByRegion() {
  const out = {};
  PROVINCES.forEach(function (p) {
    (out[p.region] = out[p.region] || []).push(p.code);
  });
  return out;
}

module.exports = {
  PROVINCES: PROVINCES,
  PROVINCE_BY_CODE: PROVINCE_BY_CODE,
  CITY_PROVINCE_CODE: CITY_PROVINCE_CODE,
  provinceCodeOfCity: provinceCodeOfCity,
  regionOfProvince: regionOfProvince,
  provincesByRegion: provincesByRegion
};
