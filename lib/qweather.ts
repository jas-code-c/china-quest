// lib/qweather.ts —— 服务端：代理和风天气
// 仅供 Server Component / API Route 使用（依赖 process.env 与 fetch）。
// Node 18+ 自带 fetch，且自动处理 gzip，无需 zlib。
// 注：地图坐标已改为静态预置（data/cities.js），不再需要 GeoAPI 地理编码。

const KEY = process.env.QWEATHER_API_KEY || process.env.WEATHER_API_KEY || '';

// BASE URL 优先级：
//   1) QWEATHER_API_HOST（仅域名，如 km2k5r76v8.re.qweatherapi.com 或 api.qweather.com）
//   2) 完整 QWEATHER_BASE（兼容老配置）
//   3) 默认免费开发版 devapi.qweather.com
const API_HOST = process.env.QWEATHER_API_HOST || '';
const BASE = API_HOST
  ? `https://${API_HOST}/v7/weather`
  : (process.env.QWEATHER_BASE || 'https://devapi.qweather.com/v7/weather');

// locale → 和风 lang 参数
// 和风支持的语言在此列出；id / ms / nl 不支持，统一回退 en（见 app/api/weather/route.ts）
const LANG_MAP: Record<string, string> = {
  zh: 'zh',
  en: 'en',
  ja: 'ja',
  ko: 'ko',
  fr: 'fr',
  de: 'de',
  es: 'es',
  ru: 'ru',
  ar: 'ar',
  pt: 'pt',
  it: 'it',
  th: 'th',
  vi: 'vi',
  tr: 'tr'
};

/** 和风支持的语言白名单；不在名单内一律回退 en，避免接口报错 */
export const QWEATHER_LANGS: string[] = Object.keys(LANG_MAP);

/** 把任意 locale 归一成和风接受的 lang（zh-CN / tr-TR 等带地区码的也能命中） */
export function weatherLang(lang: string | null | undefined): string {
  const code = String(lang || '').toLowerCase().slice(0, 2);
  return QWEATHER_LANGS.includes(code) ? code : 'en';
}

// 和风天气 icon 数字码 → 7 态（与小程序 mapWeatherCodeToType 对齐）
function mapType(code: any): WeatherType {
  const c = Number(code);
  const thunder = [302, 303, 304, 385, 386, 387, 388, 389, 390, 391, 392, 393, 394, 395, 396, 397, 398, 399];
  if (c === 100 || c === 103 || c === 150 || c === 153) return 'clear';
  if (c === 101 || c === 102 || c === 151 || c === 152 || c === 154) return 'cloudy';
  if (c === 104) return 'overcast';
  if (thunder.indexOf(c) >= 0) return 'thunderstorm';
  if (c >= 300 && c < 400) return 'rain';
  if (c >= 400 && c < 500) return 'snow';
  if (c >= 500 && c < 600) return 'fog';
  return 'cloudy';
}

const weatherCache = new Map<string, { ts: number; data: any }>();
const WEEK = 10 * 60 * 1000;

export type WeatherType = 'clear' | 'cloudy' | 'overcast' | 'rain' | 'thunderstorm' | 'snow' | 'fog';

export async function getWeather(
  locationId: string,
  opts: { allowFetch?: boolean } = {}
) {
  if (!KEY) {
    // 关键诊断：没配 Key 时明确打印到终端
    console.error('[qweather] ❌ 未配置 QWEATHER_API_KEY，无法请求天气。请在项目根目录 .env.local 填写真实 Key 后重启 dev。');
    return { ok: false as const, error: 'missing QWEATHER_API_KEY env' };
  }
  // 天气文案走本地语言包（weather-text.ts），接口的 lang 对展示零影响，
  // 故统一用一个 canonical lang 拉取，把「城市×语种」的缓存键合并为「每城市 1 个」，
  // 直接消除 17 语种的 17× 回源倍数（lang 参数已从前端与路由彻底移除）。
  const qlang = 'en';
  const cacheKey = locationId; // 城市级缓存，不再按 lang 拆分
  const cached = weatherCache.get(cacheKey);
  if (cached && Date.now() - cached.ts < WEEK) return cached.data;
  // 爬虫/机器人：绝不回源和风，只复用本实例内存缓存；未命中由调用方发兜底
  if (opts.allowFetch === false) return { ok: false as const, error: 'bot-skip' };

  // ⚠️ 只请求 7 天预报：/now 的实时温度在「6 小时边缘缓存」下必然滞后，
  // 统一改用 daily[0] 的当日高低温，避免展示一个明显过时的「当前温度」。
  const d7Url = `${BASE}/7d?location=${encodeURIComponent(locationId)}&key=${KEY}&lang=${qlang}`;

  try {
    // next.revalidate:21600 —— 同一城市 6 小时内复用 Next 数据缓存。
    // ⚠️ 不要再加 cache:'force-cache'：Next 报 "only one should be specified"（2026-12 实测），
    // revalidate 本身就代表 force-cache + 6h 过期。
    const d7Res = await fetch(d7Url, { next: { revalidate: 21600 } });
    const d7Json: any = await d7Res.json();
    if (d7Json.code !== '200') {
      console.error('[qweather] ❌ 和风 7d 返回非 200，报文如下：', {
        locationId,
        d7Code: d7Json.code,
        d7Json
      });
      return { ok: false as const, error: `qweather code=${d7Json.code}` };
    }

    // 完整 daily：保留 fxDate / textDay / iconDay / tempMax / tempMin，并附带映射后的 type
    const daily = (d7Json.daily || []).slice(0, 7).map((d: any) => ({
      fxDate: d.fxDate,
      textDay: d.textDay || '',
      iconDay: d.iconDay || '',
      tempMax: Number(d.tempMax),
      tempMin: Number(d.tempMin),
      type: mapType(d.iconDay)
    }));

    const first = daily[0];
    const data = {
      ok: true as const,
      // 今日 = daily[0]（不再有实时温度 temp 字段）
      today: {
        text: (first && first.textDay) || '',
        type: (first && first.type) || 'cloudy',
        tempMax: first ? first.tempMax : undefined,
        tempMin: first ? first.tempMin : undefined
      },
      // 完整 7 天：WeatherCard 唯一读取的列表字段；
      // 旧的 forecast 副本已删除，减少约 30% 响应体积
      daily
    };
    weatherCache.set(cacheKey, { ts: Date.now(), data });
    return data;
  } catch (e: any) {
    // 详尽诊断：本地无网 / 超时 / DNS 失败等
    console.error('[qweather] ❌ 请求和风天气异常（可能本地无外网 / 超时 / DNS 失败）：', e?.message || e);
    return { ok: false as const, error: e.message || 'fetch failed' };
  }
}
