'use client';

import { useCallback, useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { useTranslations } from 'next-intl';
import { locationIdOf } from '@/data/cities';
import type { WeatherType } from '@/lib/qweather';
import { weatherTextOf } from '@/lib/weather-text';

const EMOJI: Record<WeatherType, string> = {
  clear: '☀️',
  cloudy: '⛅',
  overcast: '☁️',
  rain: '🌧️',
  thunderstorm: '⛈️',
  snow: '❄️',
  fog: '🌫️'
};

interface WeatherData {
  today: { text: string; temp?: number; type: WeatherType; tempMax?: number; tempMin?: number };
  forecast: Array<{ date: string; text: string; type: WeatherType; tempMax: number; tempMin: number }>;
}

// 把和风日期（fxDate，如 2026-10-27）映射为周几 key（周一=1 … 周日=7，与小程序 weather_week_* 对齐）
function weekdayKey(dateStr: string): string {
  const d = new Date(dateStr);
  const jsDay = d.getDay(); // 0=Sun … 6=Sat
  const mapped = jsDay === 0 ? 7 : jsDay;
  return `weather_week_${mapped}`;
}

export default function WeatherCard({
  cityId,
  lang,
  cityName
}: {
  cityId: string;
  lang: string;
  cityName?: string;
}) {
  const t = useTranslations();
  const [data, setData] = useState<WeatherData | null>(null);
  const [err, setErr] = useState(false);
  const [open, setOpen] = useState(false);
  // Portal 只能在客户端挂载后渲染，避免 SSR/Hydration 期间访问 document
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    const loc = locationIdOf(cityId);
    if (!loc) {
      setErr(true);
      return;
    }
    let cancel = false;
    fetch(`/api/weather?location=${encodeURIComponent(loc)}&lang=${encodeURIComponent(lang)}`)
      .then((r) => r.json())
      .then((d) => {
        if (cancel) return;
        if (d && d.ok) setData(d);
        else setErr(true);
      })
      .catch(() => {
        if (!cancel) setErr(true);
      });
    return () => {
      cancel = true;
    };
  }, [cityId, lang]);

  const close = useCallback(() => setOpen(false), []);

  // 弹窗打开时：Esc 关闭 + 锁定 body 滚动（补偿滚动条宽度，避免页面横向跳动）
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') close();
    };
    document.addEventListener('keydown', onKeyDown);

    const body = document.body;
    const prevOverflow = body.style.overflow;
    const prevPaddingRight = body.style.paddingRight;
    const scrollbarWidth = window.innerWidth - document.documentElement.clientWidth;
    body.style.overflow = 'hidden';
    if (scrollbarWidth > 0) body.style.paddingRight = `${scrollbarWidth}px`;

    return () => {
      document.removeEventListener('keydown', onKeyDown);
      body.style.overflow = prevOverflow;
      body.style.paddingRight = prevPaddingRight;
    };
  }, [open, close]);

  // 兜底：无网 / 无 Key / 请求失败 / 加载中 —— 静态图标 + --°，不可点击
  if (err || !data) {
    return (
      <span className="inline-flex items-center gap-1.5 text-sm text-gray-400">
        <span className="text-lg leading-none">☁️</span>
        <span className="font-semibold">--°</span>
      </span>
    );
  }

  const today = data.today;

  // 文案统一按 type 映射语言包（和风只支持 14 种语言，id/ms/nl 拿到的 text 是英文）；
  // 只有 type 落不进 7 态时，才降级用接口原文
  const weatherText = (type: WeatherType | string, text: string) => weatherTextOf(type, text, t);

  // 弹窗本体：通过 Portal 挂到 body，彻底脱离卡片的 overflow-hidden / transform，
  // 避免 fixed 定位被「有 transform 的祖先」当成包含块，从而出现抖动、闪烁、点不中。
  const modal = (
    <div
      className="fixed inset-0 z-[9999] flex items-end justify-center sm:items-center"
      role="dialog"
      aria-modal="true"
      aria-label={t('web_weather')}
      onClick={close}
    >
      {/* 遮罩：点击任意空白处直接关闭 */}
      <div className="absolute inset-0 bg-black/40" aria-hidden="true" />

      {/* 面板：内部点击不关闭、不穿透 */}
      <div
        className="relative z-10 max-h-[85vh] w-full max-w-md overflow-hidden rounded-t-2xl bg-white shadow-2xl rtl:text-right"
        onClick={(e) => e.stopPropagation()}
      >
        {/* 头部：釉蓝底 —— 城市名 + 今日实况 */}
        <div className="bg-glaze px-5 py-4 text-white">
          <div className="flex items-start justify-between">
            <div>
              <div className="text-xs uppercase tracking-wide text-white/70">{t('web_weather')}</div>
              <div className="text-lg font-semibold">{cityName || ''}</div>
            </div>
            <button
              type="button"
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                close();
              }}
              className="rounded-full p-1 text-white/80 transition hover:bg-white/20 hover:text-white"
              aria-label="Close"
            >
              ✕
            </button>
          </div>
          <div className="mt-2 flex items-end gap-3">
            <span className="text-4xl leading-none">{EMOJI[today.type] || '·'}</span>
            <span className="text-3xl font-bold">
              {today.temp !== undefined ? `${Math.round(Number(today.temp))}°` : '--°'}
            </span>
            <span className="pb-1 text-white/90">{weatherText(today.type, today.text)}</span>
          </div>
        </div>

        {/* 7 天预报列表 */}
        <div className="max-h-72 overflow-y-auto px-2 py-2">
          {data.forecast.map((d, i) => {
            const label =
              i === 0 ? t('weather_today') : i === 1 ? t('weather_tomorrow') : t(weekdayKey(d.date));
            return (
              <div
                key={d.date}
                className="flex items-center justify-between rounded-lg px-3 py-2.5 odd:bg-gray-50"
              >
                <div className="flex items-center gap-2">
                  <span className="text-xl leading-none">{EMOJI[d.type] || '·'}</span>
                  <span className="w-14 text-sm font-medium text-ink">{label}</span>
                  <span className="text-xs text-gray-500">{weatherText(d.type, d.text)}</span>
                </div>
                <div className="flex items-center gap-2 text-sm">
                  <span className="font-semibold text-ink">{Math.round(d.tempMax)}°</span>
                  <span className="text-gray-400">{Math.round(d.tempMin)}°</span>
                </div>
              </div>
            );
          })}
        </div>

        {/* 底部提示 */}
        <div className="border-t border-gray-100 px-4 py-2 text-center text-[11px] text-gray-400">
          {t('weather_refer')}
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* 触发器：有数据时整块可点击打开详情面板（阻止冒泡，避免触发外层卡片跳转） */}
      <button
        type="button"
        onClick={(e) => {
          e.preventDefault();
          e.stopPropagation();
          setOpen(true);
        }}
        className="inline-flex items-center gap-1.5 rounded-lg px-1.5 py-1 text-sm text-ink transition hover:bg-gray-100"
        title={t('web_weather')}
      >
        <span className="text-lg leading-none">{EMOJI[today.type] || '·'}</span>
        {today.temp !== undefined ? (
          <span className="font-semibold">{Math.round(Number(today.temp))}°</span>
        ) : null}
        <span className="text-gray-500 text-xs">{weatherText(today.type, today.text)}</span>
      </button>

      {mounted && open ? createPortal(modal, document.body) : null}
    </>
  );
}
