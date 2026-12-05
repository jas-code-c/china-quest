// lib/city-coords.ts
// 本地经纬度表 —— 用于地图上的涟漪标记，避免依赖外部 Geo API。
//
// 坐标的唯一真源是 data/cities.js（每个城市带 lat/lng 预置字段），本文件只做派生与兜底，
// 不再维护第二份硬编码坐标表（避免两处漂移）。
//
// 坐标格式：[经度, 纬度]（ECharts geo 坐标系就是这个顺序，别写成 [lat, lng]）
// 精度：城市中心点，国家尺度下误差可忽略（1° ≈ 7px）。
//
// 兜底顺序：cityId → 省会中心（PROVINCE_CENTER）→ 不显示标记

import { CITIES } from '@/data/cities';

// 由 data/cities.js 的 lat/lng 派生为 ECharts 需要的 [lng, lat]
export const CITY_COORD: Record<string, [number, number]> = CITIES.reduce(
  (acc: Record<string, [number, number]>, c: { cityId: string; lng?: number; lat?: number }) => {
    if (typeof c.lng === 'number' && typeof c.lat === 'number') acc[c.cityId] = [c.lng, c.lat];
    return acc;
  },
  {}
);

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
