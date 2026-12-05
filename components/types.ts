// components/types.ts —— 与 data/routes.js 的 buildRoute 输出结构对齐

// tech：科技体验（无人驾驶 / 无人机 / 机器人 / 高铁磁悬浮）—— 面向外国游客的「中国科技感」类目
// coffee：特色咖啡馆——独立维度（见 Route.coffeeSpots），不进入打卡分母，避免影响已上线的徽章/积分
export type ItemType = 'attractions' | 'food' | 'culture' | 'shopping' | 'tech' | 'coffee';

/** 特色咖啡馆（data/coffee-shops.js 的展示结构） */
export interface CoffeeSpot {
  key: string;
  name: string;
  desc: string;
  nameZh: string;
  nameEn: string;
  lng: number;
  lat: number;
  /** 高德 Web URI API 导航链接（经度在前、纬度在后，name 已 URL 编码） */
  amapUrl: string;
}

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
  zhName: string; // 中文名，供外链（Wikipedia / 高德地图）搜索使用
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
  /** 特色咖啡馆（20 个热门城市配置；其余城市为空数组）。独立于打卡 items。 */
  coffeeSpots: CoffeeSpot[];
  total: number;
  checked: number;
  percent: number;
  countText: string;
  // 首页搜索用（page.tsx 注入）：固定中文名 / 英文名 / 拼音
  cityZh?: string;
  cityEn?: string;
  pinyin?: string;
}

/**
 * 首页专用的瘦身卡片（RSC 下发的唯一结构）。
 *
 * 为什么单独定义：完整 Route 带 groups/daysPlan/desc，单条约 8.9KB，全量路线就是 700KB，
 * 全部塞进首页 HTML 会把 LCP 拖垮。首页只需要「列表展示 + 搜索 + 筛选」这些字段，
 * 15 个条目的明细留给详情页按需加载。
 *
 * 打卡数不在这里：`cityId` 与 route 一一对应，客户端用 `cityIdOf(checkin)` 聚合即可。
 */
export interface HomeCard {
  id: string;
  city: string;
  cityId: string;
  region: string;
  province?: string | null;
  name: string;
  daysText: string;
  tagText: string;
  difficulty: string;
  total: number;
  /** 综合分（城市×3 + 景点×1 + 美食×1.5 + 文化×2），服务端用 lib/level.calcScore 算好下发 */
  score: number;
  /** Top rated 编辑榜序号：榜内 0..N，榜外 999；越小越靠前 */
  rank: number;
  tags: string[];
  subTags: string[];
  cityZh: string;
  cityEn: string;
  pinyin: string;
}

/** 打卡面板用的精简条目（服务端一次性下发，展开时零网络请求） */
export interface StampItem {
  key: string;
  name: string;
  type: string;
  group: string;
}

export type StampItemIndex = Record<string, StampItem[]>;
