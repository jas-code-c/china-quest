// components/types.ts —— 与 data/routes.js 的 buildRoute 输出结构对齐

// tech：科技体验（无人驾驶 / 无人机 / 机器人 / 高铁磁悬浮）—— 面向外国游客的「中国科技感」类目
export type ItemType = 'attractions' | 'food' | 'culture' | 'shopping' | 'tech';

export interface RouteItem {
  id: string;
  key: string;
  name: string;
  itemKey: string;
  routeId: string;
  type: ItemType;
  group: string | null;
  day: number;
  slot: string | null;
  checked: boolean;
  desc?: string;
  zhName: string; // 中文名，供外链（Wikipedia / Google Maps）搜索使用
}

export interface RouteGroup {
  type: ItemType;
  title: string;
  items: RouteItem[];
}

export interface DaySlot {
  key: string;
  labelKey: string | null;
  items: RouteItem[];
}

export interface DayPlan {
  day: number;
  slots: DaySlot[];
}

export interface Route {
  id: string;
  name: string;
  city: string;
  cityId: string;
  cityKey: string;
  region: string;
  /** 省份 short code（如 'sichuan'），首页「探索地域」二级筛选用；由 data/provinces.js 统一映射 */
  province?: string | null;
  /** 二级细分偏好 code 数组（如 ['coast','mountain']），「旅行偏好」展开筛选用 */
  subTags?: string[];
  nameKey: string;
  desc: string;
  days: number;
  daysText: string;
  difficulty: string;
  tagText: string;
  tags: string[];
  groups: RouteGroup[];
  daysPlan: DayPlan[] | null;
  hasDayPlan: boolean;
  total: number;
  checked: number;
  percent: number;
  countText: string;
  // 首页搜索用（page.tsx 注入）：固定中文名 / 英文名 / 拼音
  cityZh?: string;
  cityEn?: string;
  pinyin?: string;
}
