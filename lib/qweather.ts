// lib/qweather.ts —— 服务端：代理和风天气 + 地理编码（GeoAPI）
// 仅供 Server Component / API Route 使用（依赖 process.env 与 fetch）。
// Node 18+ 自带 fetch，且自动处理 gzip，无需 zlib。

const KEY = process.env.QWEATHER_API_KEY || process.env.WEATHER_API_KEY || '';

// BASE URL 优先级：
//   1) QWEATHER_API_HOST（仅域名，如 km2k5r76v8.re.qweatherapi.com 或 api.qweather.com）
//   2) 完整 QWEATHER_BASE（兼容老配置）
//   3) 默认免费开发版 devapi.qweather.com
const API_HOST = process.env.QWEATHER_API_HOST || '';
const BASE = API_HOST
  ? `https://${API_HOST}/v7/weather`
  : (process.env.QWEATHER_BASE || 'https://devapi.qweather.com/v7/weather');

const GEO = 'https://geoapi.qweather.com/v2/city/lookup';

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
function mapType(code: any): string {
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
const geoCache = new Map<string, { ts: number; data: any }>();
const WEEK = 10 * 60 * 1000;
const DAY = 24 * 60 * 60 * 1000;

export type WeatherType = 'clear' | 'cloudy' | 'overcast' | 'rain' | 'thunderstorm' | 'snow' | 'fog';

export async function getWeather(locationId: string, lang = 'en') {
  if (!KEY) {
    // 关键诊断：没配 Key 时明确打印到终端
    console.error('[qweather] ❌ 未配置 QWEATHER_API_KEY，无法请求天气。请在项目根目录 .env.local 填写真实 Key 后重启 dev。');
    return { ok: false as const, error: 'missing QWEATHER_API_KEY env' };
  }
  const qlang = LANG_MAP[lang] || 'en';
  const cacheKey = locationId + '|' + qlang;
  const cached = weatherCache.get(cacheKey);
  if (cached && Date.now() - cached.ts < WEEK) return cached.data;

  const nowUrl = `${BASE}/now?location=${encodeURIComponent(locationId)}&key=${KEY}&lang=${qlang}`;
  const d7Url = `${BASE}/7d?location=${encodeURIComponent(locationId)}&key=${KEY}&lang=${qlang}`;

  try {
    const [nowRes, d7Res] = await Promise.all([fetch(nowUrl), fetch(d7Url)]);
    const nowJson: any = await nowRes.json();
    const d7Json: any = await d7Res.json();
    if (nowJson.code !== '200' || d7Json.code !== '200') {
      // 详尽诊断：把和风返回的具体报文打到终端，方便排查
      console.error('[qweather] ❌ 和风返回非 200，报文如下：', {
        locationId,
        nowCode: nowJson.code,
        d7Code: d7Json.code,
        nowJson,
        d7Json
      });
      return { ok: false as const, error: `qweather code=${nowJson.code || d7Json.code}` };
    }
    const now = nowJson.now || {};
    const daily = (d7Json.daily || []).slice(0, 7).map((d: any) => ({
      date: d.fxDate,
      text: d.textDay || '',
      type: mapType(d.iconDay),
      tempMax: Number(d.tempMax),
      tempMin: Number(d.tempMin)
    }));
    const data = {
      ok: true as const,
      today: {
        text: now.text || (daily[0] && daily[0].text) || '',
        temp: now.temp === undefined ? undefined : Number(now.temp),
        type: mapType(now.icon),
        tempMax: daily[0] ? daily[0].tempMax : undefined,
        tempMin: daily[0] ? daily[0].tempMin : undefined
      },
      forecast: daily
    };
    weatherCache.set(cacheKey, { ts: Date.now(), data });
    return data;
  } catch (e: any) {
    // 详尽诊断：本地无网 / 超时 / DNS 失败等
    console.error('[qweather] ❌ 请求和风天气异常（可能本地无外网 / 超时 / DNS 失败）：', e?.message || e);
    return { ok: false as const, error: e.message || 'fetch failed' };
  }
}

export async function geoLookup(name: string): Promise<{ lat: number; lon: number } | null> {
  if (!KEY || !name) return null;
  const cached = geoCache.get(name);
  if (cached && Date.now() - cached.ts < DAY) return cached.data;
  const url = `${GEO}?location=${encodeURIComponent(name)}&key=${KEY}`;
  try {
    const res = await fetch(url);
    const json: any = await res.json();
    if (json.code !== '200' || !json.location || !json.location.length) {
      console.error('[qweather] ❌ GeoAPI 返回非 200 或无结果：', { name, code: json.code, json });
      return null;
    }
    const loc = json.location[0];
    const data = { lat: Number(loc.lat), lon: Number(loc.lon) };
    geoCache.set(name, { ts: Date.now(), data });
    return data;
  } catch (e: any) {
    console.error('[qweather] ❌ GeoAPI 请求异常：', e?.message || e);
    return null;
  }
}
