// lib/thumb.ts —— 路线缩略图（纯 CSS 色块 + 城市首字，零图片资源，沿用小程序思路）
import type { Route } from '@/components/types';

const REGION_COLORS: Record<string, string> = {
  huabei: '#3B6E8F',
  dongbei: '#5B7C99',
  huadong: '#2B5B84',
  huazhong: '#4A7C92',
  huanan: '#2F8F83',
  xinan: '#3E8E6E',
  xibei: '#9C7A3C'
};

export function thumbOf(route: Pick<Route, 'region' | 'city'>): { color: string; initial: string } {
  const region = route.region || 'huadong';
  const color = REGION_COLORS[region] || '#2B5B84';
  const initial = (route.city || '·').slice(0, 1);
  return { color, initial };
}
