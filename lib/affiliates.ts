// lib/affiliates.ts —— 联盟链接配置（Travelpayouts）
//
// 只做「链接拼装」，不引入第三方脚本，也不依赖 window，服务端/客户端都能用。

import { tripCityIdOf, tripCityKeyOf } from '../data/trip-city-ids';
import { CITY_TRAVEL_INFO } from '../data/city-travel-info';

/**
 * Klook 走的是 Travelpayouts 的 **tp.media 跳转壳**，不是裸 aid 参数：
 * 真实目标地址要整体 encodeURIComponent 一次，接到 `u=` 后面。
 * marker 是我们的专属推广位，campaign_id / p / trs 由 Travelpayouts 分配，照抄即可。
 */
const KL_TP_MARKER = '804219';
const KL_TP_BASE = `https://tp.media/r?campaign_id=137&marker=${KL_TP_MARKER}&p=4110&trs=599337&u=`;

/**
 * 酒店联盟开关：Booking 审核未通过，默认全部走 Trip.com。
 * 未来 Booking 通过后把这里改成 true 即可切回（法律文案需同步审查）。
 */
export const USE_BOOKING_AFFILIATE = false;

/** 旧 Booking Travelpayouts ID：仅 USE_BOOKING_AFFILIATE=true 时使用 */
export const TP_AID = 'YOUR_TRAVELPAYOUTS_AID';

/**
 * Trip.com 联盟参数（走自家体系，不是 Travelpayouts 的 AID）。
 * 通过 NEXT_PUBLIC_TRIP_AID / NEXT_PUBLIC_TRIP_SID 注入，避免把账号信息写进仓库。
 * 两个都配好才拼追踪参数；没配时链接照常可用，只是不计佣。
 */
export const TRIP_AID = (process.env.NEXT_PUBLIC_TRIP_AID || '').trim();
export const TRIP_SID = (process.env.NEXT_PUBLIC_TRIP_SID || '').trim();

/** Trip.com 是否已配置完整（任一为空都不拼参数） */
export const tripReady = Boolean(
  TRIP_AID && TRIP_SID && !TRIP_AID.startsWith('YOUR_') && !TRIP_SID.startsWith('YOUR_')
);

/** 旧 Booking 是否已填入真实 AID：占位符状态下不拼分成参数 */
export const affiliateReady = !TP_AID.startsWith('YOUR_');

/** 统一做一次 trim + 编码，避免城市名带空格（如 "Xi'an"）时 query 出错 */
const q = (s: string) => encodeURIComponent(String(s || '').trim());

/** 旧 Booking 分成参数（仅在开关打开时使用） */
const aid = () => (affiliateReady ? `&aid=${encodeURIComponent(TP_AID)}` : '');

/** 统一追加 Trip.com 联盟参数 */
const withTripParams = (base: string) =>
  tripReady
    ? `${base}${base.includes('?') ? '&' : '?'}allianceid=${encodeURIComponent(TRIP_AID)}&sid=${encodeURIComponent(TRIP_SID)}`
    : base;

/**
 * 重点城市机票落地页（目的地已固定，页面会展示该城航班与日期选择）。
 * code 用的是 **IATA 城市代码**（不是单一机场码）——如 bjs 覆盖 PEK+PKX、
 * sha 覆盖 PVG+SHA、ctu 覆盖 TFU+CTU，避免多机场城市漏掉一半航班。
 */
const FLIGHT_LANDING: Record<string, { slug: string; code: string }> = {
  bj: { slug: 'beijing', code: 'bjs' },
  beijing: { slug: 'beijing', code: 'bjs' },
  '北京': { slug: 'beijing', code: 'bjs' },
  chengdu: { slug: 'chengdu', code: 'ctu' },
  '成都': { slug: 'chengdu', code: 'ctu' },
  xian: { slug: 'xi-an', code: 'sia' },
  "xi'an": { slug: 'xi-an', code: 'sia' },
  '西安': { slug: 'xi-an', code: 'sia' },
  shanghai: { slug: 'shanghai', code: 'sha' },
  '上海': { slug: 'shanghai', code: 'sha' },
  shenzhen: { slug: 'shenzhen', code: 'szx' },
  '深圳': { slug: 'shenzhen', code: 'szx' }
};

/**
 * IATA 城市代码（city code）——一个代码覆盖该城市**全部**机场。
 * 多机场城市必须用城市码，不能用单一机场码（否则用户漏航班）：
 *   北京 BJS(PEK/PKX) / 上海 SHA(PVG/SHA) / 成都 CTU(TFU/CTU)
 * 其余重点城市用其通用城市/机场码。key 同时支持内部 cityId 与英文名。
 */
const CITY_AIRPORT_CODE: Record<string, string> = {
  bj: 'BJS', beijing: 'BJS', '北京': 'BJS',
  shanghai: 'SHA', '上海': 'SHA',
  chengdu: 'CTU', '成都': 'CTU',
  xian: 'XIY', "xi'an": 'XIY', '西安': 'XIY',
  shenzhen: 'SZX', '深圳': 'SZX',
  guangzhou: 'CAN', '广州': 'CAN',
  chongqing: 'CKG', '重庆': 'CKG',
  kunming: 'KMG', '昆明': 'KMG',
  hangzhou: 'HGH', '杭州': 'HGH',
  xiamen: 'XMN', '厦门': 'XMN',
  qingdao: 'TAO', '青岛': 'TAO',
  nanjing: 'NKG', '南京': 'NKG',
  wuhan: 'WUH', '武汉': 'WUH',
  changsha: 'CSX', '长沙': 'CSX',
  xiangan: 'XIY',
  hongkong: 'HKG', '香港': 'HKG',
  dali: 'DLU', '大理': 'DLU', 'dali city': 'DLU',
  lijiang: 'LJG', '丽江': 'LJG',
  lasa: 'LXA', '拉萨': 'LXA',
  dunhuang: 'DNH', '敦煌': 'DNH',
  guilin: 'KWL', '桂林': 'KWL',
  sanya: 'SYX', '三亚': 'SYX',
  haikou: 'HAK', '海口': 'HAK',
  harbin: 'HRB', '哈尔滨': 'HRB',
  xishuangbanna: 'JHG', '西双版纳': 'JHG',
  shangri_la: 'JHG',
  weifang: 'WEF', '潍坊': 'WEF',
  yibin: 'YBP', '宜宾': 'YBP'
};

/**
 * 主机场代码覆盖（单码，绝不带多机场逗号）：
 * ⚠️ Trip.com 的 acity 参数**不支持多机场逗号分隔**（如 DLU,LJG 实测失效）。
 *    周边机场由 Trip.com 页面原生的 "Airports near xxx" 模块处理——只要主城市码传对即可。
 * 这里覆盖两类：
 *   1) 近邻跨城城市（大理/丽江）：明确用本城市主码，避免误拼周边（DLU→DLU、LJG→LJG）；
 *   2) 无民航机场的城市 → 落到最近枢纽主码（与 city-travel-info 的 use XXX 一致）。
 */
const PRIMARY_AIRPORT: Record<string, string> = {
  dali: 'DLU', '大理': 'DLU', 'dali city': 'DLU',   // 大理凤仪机场（丽江由 Trip.com 原生推荐）
  lijiang: 'LJG', '丽江': 'LJG',                    // 丽江三义机场
  // 无民航机场的城市 → 最近枢纽的主码
  suzhou: 'SHA', '苏州': 'SHA',                     // 苏州：上海虹桥（上海城市码覆盖虹桥/浦东）
  shaoxing: 'HGH', '绍兴': 'HGH',                   // 绍兴：杭州
  jiaxing: 'SHA', '嘉兴': 'SHA',                    // 嘉兴：上海（最近枢纽）
  huhehaote: 'HET', '呼和浩特': 'HET',
  leshan: 'CTU', '乐山': 'CTU',                     // 乐山：成都
  taian: 'TNA', '泰安': 'TNA',                      // 泰安：济南
  jining: 'TNA', '济宁': 'TNA',                     // 济宁：济南
  jinzhong: 'TYN', '晋中': 'TYN',                   // 晋中：太原
  kaifeng: 'CGO', '开封': 'CGO',                    // 开封：郑州
  foshan: 'CAN', '佛山': 'CAN',                     // 佛山：广州
  zhaoqing: 'CAN', '肇庆': 'CAN',                   // 肇庆：广州
  yueyang: 'CSX', '岳阳': 'CSX'                     // 岳阳：长沙
};

/**
 * Klook 门票：景点弹窗里「Book tickets on Klook」用。
 * ⚠️ poiName 必须是**英文名**（调用方从英文语言包按 itemKey 取）：
 * Klook 站内只有英文 POI 库，喂法语/日语名基本搜不到结果。
 * 目标地址里已经有一次编码（query=Tiananmen%20Square），外层再整体编码一次，
 * tp.media 解一层后正好还原成带参数的 Klook 搜索页。
 */
export const getKlookUrl = (poiName: string) => {
  const klookTarget = `https://www.klook.com/en-US/search/result/?query=${q(poiName)}`;
  return KL_TP_BASE + encodeURIComponent(klookTarget);
};

// ── Welcome Pickups（接送机）────────────────────────────────────
//
// Welcome Pickups（接送机）走 Travelpayouts 的 tp.media 套壳，
// campaign_id / p 是广告主维度（Klook 137 / Welcome 627）。
// 下面的 BASE 已填真实值；若哪天被清空，会退化成「裸目标地址 + marker 参数」，链接仍可用。
export const TP_WELCOME_MARKER = '804219';

/**
 * Welcome Pickups 的 tp.media 套壳（marker / trs 已经写在里面，别拆开）：
 *   · campaign_id / p 是广告主维度，与 Klook 不同
 *   · 多带一个 sub_id=web，用来区分站点来源
 * 目标地址整条 encodeURIComponent 后接到 `u=` 后面，与 Klook 同一套做法。
 */
const WELCOME_TP_BASE =
  'https://tp.media/r?campaign_id=627&marker=804219&p=8919&sub_id=web&trs=599337&u=';

/** 占位符一律视为「未配置」，不拼任何追踪参数，链接仍然可用 */
const isConfigured = (v: string) => Boolean(v) && !v.startsWith('YOUR_');

/**
 * 有 tp.media 套壳就按 Klook 那套整体编码；没有但有 marker 就退化成
 * `?marker=`（不计佣但能看出流量来源）；两者都没有则返回裸链接。
 */
function affiliateLink(target: string, base: string, marker: string): string {
  if (base && isConfigured(marker)) return base + encodeURIComponent(target);
  if (!isConfigured(marker)) return target;
  const sep = target.includes('?') ? '&' : '?';
  return `${target}${sep}marker=${encodeURIComponent(marker)}`;
}

/**
 * Welcome Pickups 接送机。
 * 落地页用首页而不是 `/{city}/`：他们只覆盖全球部分城市，中文城市拼音拼出来的路径
 * 大概率 404；首页进去后按城市搜索，转化路径反而更短。
 */
export const getWelcomePickupsUrl = (cityName: string) => {
  const city = String(cityName || '').trim();
  // ?city= 只是给落地页的提示参数（对方站不认也无害），别拼成 /{city}/ 路径
  const target = city
    ? `https://www.welcomepickups.com/?city=${q(city)}`
    : 'https://www.welcomepickups.com/';
  return affiliateLink(target, WELCOME_TP_BASE, TP_WELCOME_MARKER);
};

/** 旧 Booking 酒店链接：只在 USE_BOOKING_AFFILIATE=true 时启用 */
const getLegacyBookingHotelUrl = (cityName: string) =>
  `https://www.booking.com/searchresults.html?ss=${q(cityName)}${aid()}`;

/**
 * 酒店：Trip.com 酒店列表只认数字 city ID。
 * getHotelUrl('Beijing' / 'bj' / '北京') 都会解析成 city=1；
 * 解析不到时退回 Trip.com 酒店首页，避免落到空白搜索页。
 */
export const getHotelUrl = (city: string) => {
  if (USE_BOOKING_AFFILIATE) return getLegacyBookingHotelUrl(city);

  const id = tripCityIdOf(city);
  const base = id ? `https://www.trip.com/hotels/list?city=${id}` : 'https://www.trip.com/hotels/';
  return withTripParams(base);
};

/**
 * Trip.com 玩乐/门票搜索：FAQ「景点实名预约」里引导用户订带导游的套餐。
 * 真实落地页 https://www.trip.com/things-to-do/list?keyword=<英文景点名>（已实测能出结果）；
 * 统一走 withTripParams 追加 allianceid & sid（配了 env 才拼）。
 * 景点名务必传英文：Trip.com 英文站用英文 POI 检索。
 */
export const getTripToursUrl = (poiName: string) =>
  withTripParams(`https://www.trip.com/things-to-do/list?keyword=${q(poiName)}`);

/** 从 "Shanghai Pudong (PVG) / Hongqiao (SHA)" 这类字符串里抽出所有 IATA 三字码 */
function extractAirportCodes(airport: string): string[] {
  return Array.from(String(airport || '').matchAll(/\(([A-Z]{3})\)/g)).map((m) => m[1]);
}

/**
 * 机票：多级降级，确保任何城市都能拿到有效落地页，绝不 404。
 *
 * ① 重点城市目的地落地页（北京/上海/成都/西安/深圳，code 为 IATA 城市码，覆盖多机场）；
 * ② 主机场覆盖表：近邻跨城城市用本城主码（大理 DLU / 丽江 LJG），无机场城市→最近枢纽单码；
 * ③ 城市码表：多机场城市用 IATA 城市码覆盖全部机场；
 * ④ 从 city-travel-info 的 airport 字符串提取三字码（取第一个，含 "use Hangzhou (HGH)" 的枢纽码）；
 * ⑤ 终极兜底：Trip.com 航班首页（已验证有效，不 404）。
 * ⚠️ acity 只传**单个**代码：Trip.com 不支持逗号多机场，周边机场由其原生 "Airports near xxx" 模块推荐。
 *    上面四层已覆盖全部 全量城市，此分支仅在数据异常时触发。
 *
 * @param city 城市英文名 / 中文名 / 内部 cityId 均可
 */
export const getFlightUrl = (city: string) => {
  const raw = String(city || '').trim();
  const key = tripCityKeyOf(raw);

  // ① 重点城市落地页
  const landing = FLIGHT_LANDING[raw] || FLIGHT_LANDING[raw.toLowerCase()];
  if (landing) {
    return withTripParams(`https://www.trip.com/flights/to-${landing.slug}/airfares-${landing.code}`);
  }

  // ② 主机场覆盖（单码）：近邻跨城城市用本城主码，无机场城市用最近枢纽
  const primary =
    PRIMARY_AIRPORT[raw] ||
    PRIMARY_AIRPORT[raw.toLowerCase()] ||
    (key && PRIMARY_AIRPORT[key]);
  if (primary) {
    return withTripParams(`https://www.trip.com/flights?acity=${primary}`);
  }

  // ③ 城市码（多机场城市用城市码覆盖全部机场）
  const cityCode =
    CITY_AIRPORT_CODE[raw] ||
    CITY_AIRPORT_CODE[raw.toLowerCase()] ||
    (key && CITY_AIRPORT_CODE[key]);
  if (cityCode) {
    return withTripParams(`https://www.trip.com/flights?acity=${cityCode}`);
  }

  // ④ 从 airport 字符串提取三字码（含 "use Hangzhou (HGH)" 的枢纽码）
  const airport = key
    ? (CITY_TRAVEL_INFO as Record<string, { airport?: string }>)[key]?.airport
    : '';
  const codes = extractAirportCodes(airport || '');
  if (codes.length) {
    // 多机场城市的 airport 字符串会提取出多个码；只取第一个（Trip.com 不支持 acity 多值）
    return withTripParams(`https://www.trip.com/flights?acity=${codes[0]}`);
  }

  // ⑤ 终极兜底：Trip.com 航班首页（已验证有效，不 404；上面四层已覆盖全部 全量城市）
  return withTripParams('https://www.trip.com/flights/');
};

/**
 * 高铁：Trip.com 同时给出出发站 + 到达站时预填最稳；只有到达站也可搜。
 * 站名用英文/拼音（外国游客在 Trip.com 英文站按英文站名检索）。
 * @param cityName 到达城市英文名（如 "Xi'an"）
 * @param fromCity 可选出发城市英文名（如 "Beijing"），给出后拼出发站参数
 */
export const getTrainUrl = (cityName: string, fromCity?: string) => {
  const arrival = String(cityName || '').trim();
  if (!arrival) return withTripParams('https://www.trip.com/trains/');
  let base = `https://www.trip.com/trains/china/list?arrivalStation=${q(arrival)}&displayArrivalStation=${q(arrival)}`;
  const from = String(fromCity || '').trim();
  if (from) {
    base += `&departureStation=${q(from)}&displayDepartureStation=${q(from)}`;
  }
  return withTripParams(base);
};

/** 兼容旧调用：默认按机票落地 */
export const getTripUrl = getFlightUrl;
