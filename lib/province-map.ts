// lib/province-map.ts —— 城市 → 省份（地图点亮的匹配层）
//
// 单一数据源：全部来自 data/provinces.js（CJS），保证「首页筛选的 prov code」
// 与「地图点亮的 GeoJSON 全名」不会出现两套口径。
//
// 注意这里用的是 geo 全名（如「四川省」「北京市」），因为要和
// data/china-provinces.json 的 properties.name 精确匹配；筛选用的是 short code（如 'sichuan'）。
import provinceData from '@/data/provinces.js';

const pb: any = provinceData;

/** 城市 id → 省份 GeoJSON 全名（地图匹配用） */
export const CITY_PROVINCE: Record<string, string> = Object.keys(pb.CITY_PROVINCE_CODE).reduce(
  (acc: Record<string, string>, cityId: string) => {
    const code = pb.CITY_PROVINCE_CODE[cityId];
    const p = pb.PROVINCE_BY_CODE[code];
    if (p?.geo) acc[cityId] = p.geo;
    return acc;
  },
  {}
);

/** 城市 id → 省份全名；未知城市返回 null */
export function provinceOfCity(cityId: string): string | null {
  return CITY_PROVINCE[cityId] || null;
}

/** 地图弹窗需要的城市元信息（服务端按 routes 算好下传） */
export interface CityMetaLite {
  /** 城市短名的语言包 key，如 route_bj_city（注意不是 route_bj_name，后者是带主题的路线名） */
  labelKey: string;
  /** 该城市全部条目数（打卡进度分母） */
  total: number;
}
