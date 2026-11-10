// lib/weather-text.ts —— 天气 7 态 → i18n key
// 和风返回的 text（如 Haze / Clear）只覆盖它支持的 14 种语言，
// id / ms / nl 会被 app/api/weather 回退成英文；所以文案一律按 type 走本地语言包，
// text 仅作为「type 不在 7 态内」时的降级值。

import type { WeatherType } from './qweather';

/** 与小程序 mapWeatherCodeToType 对齐的 7 种状态 */
const TYPE_KEY: Record<WeatherType, string> = {
  clear: 'weather_clear',
  cloudy: 'weather_cloudy',
  overcast: 'weather_overcast',
  rain: 'weather_rain',
  thunderstorm: 'weather_thunderstorm',
  snow: 'weather_snow',
  fog: 'weather_fog'
};

export const WEATHER_TYPES = Object.keys(TYPE_KEY) as WeatherType[];

/** 7 态内的 type 返回语言包 key；其余返回 null，由调用方降级用接口 text */
export function weatherLabelKey(type: unknown): string | null {
  if (typeof type !== 'string') return null;
  return TYPE_KEY[type as WeatherType] || null;
}

/**
 * 天气文案：type 命中 7 态 → 走语言包；否则（陌生 type / 缺字段）降级用接口原文。
 * t 由 next-intl 的 useTranslations() 传入，这里只做纯函数判断，方便单测。
 */
export function weatherTextOf(
  type: unknown,
  text: string | undefined,
  t: (key: string) => string
): string {
  const key = weatherLabelKey(type);
  return key ? t(key) : text || '';
}
