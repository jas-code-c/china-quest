// lib/province-i18n.ts —— 省级行政区名的英文写法
//
// 说明：地图上的行政区名属于专有名词，中文环境下直接用 GeoJSON 自带名称；
// 其他语种回退英文（与项目既有的「目标语 → en → zh → key」兜底策略一致）。
// 覆盖 GeoJSON 里的全部 34 个省级行政区，含港澳台。

export const PROVINCE_EN: Record<string, string> = {
  北京市: 'Beijing',
  天津市: 'Tianjin',
  河北省: 'Hebei',
  山西省: 'Shanxi',
  内蒙古自治区: 'Inner Mongolia',
  辽宁省: 'Liaoning',
  吉林省: 'Jilin',
  黑龙江省: 'Heilongjiang',
  上海市: 'Shanghai',
  江苏省: 'Jiangsu',
  浙江省: 'Zhejiang',
  安徽省: 'Anhui',
  福建省: 'Fujian',
  江西省: 'Jiangxi',
  山东省: 'Shandong',
  河南省: 'Henan',
  湖北省: 'Hubei',
  湖南省: 'Hunan',
  广东省: 'Guangdong',
  广西壮族自治区: 'Guangxi',
  海南省: 'Hainan',
  重庆市: 'Chongqing',
  四川省: 'Sichuan',
  贵州省: 'Guizhou',
  云南省: 'Yunnan',
  西藏自治区: 'Tibet',
  陕西省: 'Shaanxi',
  甘肃省: 'Gansu',
  青海省: 'Qinghai',
  宁夏回族自治区: 'Ningxia',
  新疆维吾尔自治区: 'Xinjiang',
  台湾省: 'Taiwan',
  香港特别行政区: 'Hong Kong',
  澳门特别行政区: 'Macao'
};

/** 按当前语言取省份显示名 */
export function provinceLabelOf(locale: string, name: string): string {
  if (!name) return '';
  if (locale === 'zh') return name;
  return PROVINCE_EN[name] || name;
}
