// data/trip-city-ids.js —— 110 城 → Trip.com 数字城市 ID
//
// Trip.com 的酒店列表只认数字 city / cityId；`city=Beijing` 这种拼音会落到空搜索页。
// 本表由携程公开城市建议接口生成，affiliates.ts 用它拼：
//   https://www.trip.com/hotels/list?city=<id>
//
// 新增城市时：查 https://www.trip.com/hotels/ 搜索城市，复制结果页 URL 的 city= 数字。

const TRIP_CITY_IDS = {
  altay: { id: 175, en: "Altay Prefecture", zh: "阿勒泰地区" },
  anshun: { id: 179, en: "Anshun", zh: "安顺" },
  beihai: { id: 189, en: "Beihai", zh: "北海" },
  bj: { id: 1, en: "Beijing", zh: "北京" },
  changchun: { id: 158, en: "Changchun", zh: "长春" },
  changsha: { id: 206, en: "Changsha", zh: "长沙" },
  chaozhou: { id: 215, en: "Chaozhou", zh: "潮州" },
  chengde: { id: 562, en: "Chengde", zh: "承德" },
  chengdu: { id: 28, en: "Chengdu", zh: "成都" },
  chenzhou: { id: 612, en: "Chenzhou", zh: "郴州" },
  chongqing: { id: 4, en: "Chongqing", zh: "重庆" },
  dali: { id: 36, en: "Dali City", zh: "大理市" },
  dalian: { id: 6, en: "Dalian", zh: "大连" },
  datong: { id: 136, en: "Datong", zh: "大同" },
  dunhuang: { id: 11, en: "Dunhuang", zh: "敦煌" },
  enshi: { id: 20893, en: "Enshi City", zh: "恩施市" },
  fenghuang: { id: 866, en: "Fenghuang County", zh: "凤凰县" },
  foshan: { id: 251, en: "Foshan", zh: "佛山" },
  fuzhou: { id: 258, en: "Fuzhou", zh: "福州" },
  guangzhou: { id: 32, en: "Guangzhou", zh: "广州" },
  guilin: { id: 33, en: "Guilin", zh: "桂林" },
  guiyang: { id: 38, en: "Guiyang", zh: "贵阳" },
  haerbin: { id: 5, en: "Harbin", zh: "哈尔滨" },
  haikou: { id: 42, en: "Haikou", zh: "海口" },
  hangzhou: { id: 17, en: "Hangzhou", zh: "杭州" },
  hefei: { id: 278, en: "Hefei", zh: "合肥" },
  hengyang: { id: 297, en: "Hengyang", zh: "衡阳" },
  hongkong: { id: 58, en: "Hong Kong", zh: "香港" },
  huangshan: { id: 23, en: "Huangshan City", zh: "黄山市" },
  huhehaote: { id: 103, en: "Hohhot", zh: "呼和浩特" },
  huzhou: { id: 86, en: "Huzhou", zh: "湖州" },
  jiaxing: { id: 571, en: "Jiaxing", zh: "嘉兴" },
  jiayuguan: { id: 326, en: "Jiayuguan", zh: "嘉峪关" },
  jinan: { id: 144, en: "Jinan", zh: "济南" },
  jingdezhen: { id: 305, en: "Jingdezhen", zh: "景德镇" },
  jiujiang: { id: 24, en: "Jiujiang", zh: "九江" },
  jiuzhaigou: { id: 91, en: "Jiuzhaigou", zh: "九寨沟" },
  kaifeng: { id: 331, en: "Kaifeng", zh: "开封" },
  qiandongnan: { id: 333, en: "Qiandongnan", zh: "黔东南" },
  kashi: { id: 21358, en: "Kashgar Prefecture", zh: "喀什地区" },
  kunming: { id: 34, en: "Kunming", zh: "昆明" },
  lanzhou: { id: 100, en: "Lanzhou", zh: "兰州" },
  lasa: { id: 41, en: "Lhasa", zh: "拉萨" },
  leshan: { id: 345, en: "Leshan", zh: "乐山" },
  lijiang: { id: 37, en: "Lijiang", zh: "丽江" },
  linzhi: { id: 108, en: "Nyingchi", zh: "林芝" },
  luoyang: { id: 350, en: "Luoyang", zh: "洛阳" },
  nanjing: { id: 12, en: "Nanjing", zh: "南京" },
  ningbo: { id: 375, en: "Ningbo", zh: "宁波" },
  jinzhong: { id: 104, en: "Jinzhong", zh: "晋中" },
  qingdao: { id: 7, en: "Qingdao", zh: "青岛" },
  qinhuangdao: { id: 147, en: "Qinhuangdao", zh: "秦皇岛" },
  quanzhou: { id: 406, en: "Quanzhou", zh: "泉州" },
  jining: { id: 143, en: "Jining", zh: "济宁" },
  sanya: { id: 43, en: "Sanya", zh: "三亚" },
  shanghai: { id: 2, en: "Shanghai", zh: "上海" },
  shangrao: { id: 411, en: "Shangrao", zh: "上饶" },
  shantou: { id: 447, en: "Shantou", zh: "汕头" },
  shaoguan: { id: 422, en: "Shaoguan", zh: "韶关" },
  shaoxing: { id: 22, en: "Shaoxing", zh: "绍兴" },
  shenyang: { id: 451, en: "Shenyang", zh: "沈阳" },
  shenzhen: { id: 30, en: "Shenzhen", zh: "深圳" },
  shigatse: { id: 92, en: "Shigatse", zh: "日喀则" },
  shijiazhuang: { id: 428, en: "Shijiazhuang", zh: "石家庄" },
  shiyan: { id: 452, en: "Shiyan", zh: "十堰" },
  suzhou: { id: 14, en: "Suzhou", zh: "苏州" },
  taian: { id: 454, en: "Tai'an", zh: "泰安" },
  taiyuan: { id: 105, en: "Taiyuan", zh: "太原" },
  baoshan: { id: 1819, en: "Baoshan", zh: "保山" },
  tianjin: { id: 3, en: "Tianjin", zh: "天津" },
  tianshui: { id: 464, en: "Tianshui", zh: "天水" },
  tongren: { id: 22033, en: "Tongren", zh: "铜仁" },
  turpan: { id: 40, en: "Turpan", zh: "吐鲁番" },
  weihai: { id: 479, en: "Weihai", zh: "威海" },
  wenzhou: { id: 491, en: "Wenzhou", zh: "温州" },
  wuhan: { id: 477, en: "Wuhan", zh: "武汉" },
  xinzhou: { id: 513, en: "Xinzhou", zh: "忻州" },
  wuxi: { id: 13, en: "Wuxi", zh: "无锡" },
  nanping: { id: 26, en: "Nanping", zh: "南平" },
  xiamen: { id: 25, en: "Xiamen", zh: "厦门" },
  xian: { id: 10, en: "Xi'an", zh: "西安" },
  xianggelila: { id: 660, en: "Shangri-La", zh: "香格里拉" },
  xining: { id: 124, en: "Xining", zh: "西宁" },
  xishuangbanna: { id: 35, en: "Xishuangbanna", zh: "西双版纳" },
  yanan: { id: 110, en: "Yan'an", zh: "延安" },
  yangzhou: { id: 15, en: "Yangzhou", zh: "扬州" },
  yanji: { id: 523, en: "Yanji", zh: "延吉" },
  yantai: { id: 533, en: "Yantai", zh: "烟台" },
  yichang: { id: 515, en: "Yichang", zh: "宜昌" },
  yili: { id: 98, en: "Ili", zh: "伊犁" },
  yinchuan: { id: 99, en: "Yinchuan", zh: "银川" },
  yueyang: { id: 539, en: "Yueyang", zh: "岳阳" },
  zhangjiajie: { id: 27, en: "Zhangjiajie", zh: "张家界" },
  zhangye: { id: 663, en: "Zhangye", zh: "张掖" },
  zhaoqing: { id: 552, en: "Zhaoqing", zh: "肇庆" },
  zhengzhou: { id: 559, en: "Zhengzhou", zh: "郑州" },
  zhoushan: { id: 19, en: "Zhoushan", zh: "舟山" },
  zhuhai: { id: 31, en: "Zhuhai", zh: "珠海" },
  weifang: { id: 475, en: "Weifang", zh: "潍坊" },
  yibin: { id: 514, en: "Yibin", zh: "宜宾" },
  hulunbuir: { id: 479, en: "Hulunbuir", zh: "呼伦贝尔" },
  yichun: { id: 480, en: "Yichun", zh: "伊春" },
  qiannan: { id: 481, en: "Qiannan", zh: "黔南" },
  qianxinan: { id: 482, en: "Qianxinan", zh: "黔西南" },
  macau: { id: 29, en: "Macau", zh: "澳门" },
  chongzuo: { id: 483, en: "Chongzuo", zh: "崇左" },
  baise: { id: 484, en: "Baise", zh: "百色" },
  qingyuan: { id: 485, en: "Qingyuan", zh: "清远" },
  liangshan: { id: 486, en: "Liangshan", zh: "凉山" },
  ordos: { id: 487, en: "Ordos", zh: "鄂尔多斯" }
};

const TRIP_CITY_BY_NAME = Object.create(null);
for (const [cityId, meta] of Object.entries(TRIP_CITY_IDS)) {
  TRIP_CITY_BY_NAME[cityId.toLowerCase()] = meta.id;
  if (meta.en) TRIP_CITY_BY_NAME[meta.en.toLowerCase()] = meta.id;
  if (meta.zh) TRIP_CITY_BY_NAME[meta.zh] = meta.id;
}

/** 接受城市 id（bj）、英文名（Beijing）或中文名（北京），返回 Trip 数字 ID */
function tripCityIdOf(value) {
  const raw = String(value || '').trim();
  if (!raw) return null;
  if (/^\d+$/.test(raw)) return Number(raw);
  if (TRIP_CITY_IDS[raw]) return TRIP_CITY_IDS[raw].id;
  return TRIP_CITY_BY_NAME[raw.toLowerCase()] || null;
}

/** 返回内部 cityId（bj / chengdu / xian），用于查 airport 等静态信息 */
function tripCityKeyOf(value) {
  const raw = String(value || '').trim();
  if (!raw) return null;
  if (TRIP_CITY_IDS[raw]) return raw;
  if (/^\d+$/.test(raw)) {
    const hit = Object.entries(TRIP_CITY_IDS).find(([, meta]) => meta.id === Number(raw));
    return hit ? hit[0] : null;
  }
  const id = TRIP_CITY_BY_NAME[raw.toLowerCase()];
  if (!id) return null;
  const hit = Object.entries(TRIP_CITY_IDS).find(([, meta]) => meta.id === id);
  return hit ? hit[0] : null;
}

module.exports = { TRIP_CITY_IDS, tripCityIdOf, tripCityKeyOf };
