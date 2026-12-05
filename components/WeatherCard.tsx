'use client';

import { useCallback, useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { useTranslations } from 'next-intl';
import { ChevronDown } from 'lucide-react';
import { locationIdOf } from '@/data/cities';
import type { WeatherType } from '@/lib/qweather';
import { weatherTextOf } from '@/lib/weather-text';
import ModalCloseButton from './ModalCloseButton';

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
  today: { text: string; type: WeatherType; tempMax?: number; tempMin?: number };
  /** 完整 7 天：fxDate / textDay / iconDay / tempMax / tempMin / type */
  daily?: Array<{
    fxDate: string;
    textDay: string;
    iconDay: string;
    tempMax: number;
    tempMin: number;
    type: WeatherType;
  }>;
}

// 把和风日期（fxDate，如 2026-10-27）映射为周几 key（周一=1 … 周日=7，与小程序 weather_week_* 对齐）
// ⚠️ 不要用 new Date('YYYY-MM-DD')：它按 UTC 解析，UTC-x 时区会把星期算早一天。
// 这里按「本地日期」构造，保证星期与下方 MM-DD 日期一致。
function weekdayKey(dateStr: string): string {
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(dateStr || '');
  const d = m
    ? new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]))
    : new Date(dateStr);
  const jsDay = d.getDay(); // 0=Sun … 6=Sat
  const mapped = jsDay === 0 ? 7 : jsDay;
  return `weather_week_${mapped}`;
}

/** YYYY-MM-DD → MM-DD（纯字符串截取，避免时区把日期挪一天） */
function mmdd(dateStr: string): string {
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(dateStr || '');
  return m ? `${m[2]}-${m[3]}` : '';
}

/** 当日温度范围：默认「8° ~ 18°」；compact=true 时「8°~18°」（窄容器用） */
function tempRange(min?: number, max?: number, compact = false): string {
  const a = Number(min);
  const b = Number(max);
  if (!Number.isFinite(a) || !Number.isFinite(b)) return '--°';
  return `${Math.round(a)}°${compact ? '~' : ' ~ '}${Math.round(b)}°`;
}

export default function WeatherCard({
  cityId,
  cityName
}: {
  cityId: string;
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
    // 服务端 12 小时长缓存（fetch revalidate + s-maxage）。URL 不带 lang：天气文案走本地语言包，
    // 每城市只回源一次，边缘缓存也收敛为「每城市 1 份」，不再按 17 语种裂成 17 份。
    fetch(`/api/weather?location=${encodeURIComponent(loc)}`)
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
  }, [cityId]);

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

  // 7 天列表：daily 是唯一数据源（forecast 重复副本已从 API 移除）
  const days = (data.daily || []).map((d: any) => ({
    date: d.fxDate || '',
    text: d.textDay || '',
    type: d.type as WeatherType,
    tempMax: d.tempMax,
    tempMin: d.tempMin
  }));

  // 文案统一按 type 映射语言包（和风只支持 14 种语言，id/ms/nl 拿到的 text 是英文）；
  // 只有 type 落不进 7 态时，才降级用接口原文
  const weatherText = (type: WeatherType | string, text: string) => weatherTextOf(type, text, t);

  // 弹窗本体：通过 Portal 挂到 body，彻底脱离卡片的 overflow-hidden / transform，
  // 避免 fixed 定位被「有 transform 的祖先」当成包含块，从而出现抖动、闪烁、点不中。
  const modal = (
    <div
      className="fixed inset-0 z-[1500] flex items-end justify-center sm:items-center"
      role="dialog"
      aria-modal="true"
      aria-label={t('web_weather')}
      onClick={close}
    >
      {/* 遮罩：点击任意空白处直接关闭 */}
      <div className="absolute inset-0 bg-black/40" aria-hidden="true" />

      {/* 面板：内部点击不关闭、不穿透 */}
      <div
        className="relative z-10 max-h-[90dvh] w-full max-w-[90vw] sm:max-w-md overflow-hidden rounded-t-2xl bg-white shadow-2xl rtl:text-right"
        onClick={(e) => e.stopPropagation()}
      >
        {/* 头部：釉蓝底 —— 城市名 + 今日实况 */}
        <div className="bg-glaze px-5 py-4 text-white">
          <div className="flex items-start justify-between">
            <div>
              <div className="text-xs uppercase tracking-wide text-white/70">{t('web_weather')}</div>
              <div className="text-lg font-semibold">{cityName || ''}</div>
            </div>
            <ModalCloseButton onClose={close} onDark className="-me-1 -mt-1" />
          </div>
          <div className="mt-2 flex items-end gap-3">
            <span className="text-4xl leading-none">{EMOJI[today.type] || '·'}</span>
            <span dir="ltr" className="text-3xl font-bold tabular-nums">
              {tempRange(today.tempMin, today.tempMax)}
            </span>
            <span className="pb-1 text-white/90">{weatherText(today.type, today.text)}</span>
          </div>
        </div>

        {/* 7 天预报列表 */}
        <div className="max-h-72 overflow-y-auto px-2 py-2">
          {days.map((d, i) => {
            const label =
              i === 0 ? t('weather_today') : i === 1 ? t('weather_tomorrow') : t(weekdayKey(d.date));
            return (
              <div
                key={d.date}
                className="flex items-center justify-between gap-3 rounded-lg px-3 py-2.5 odd:bg-gray-50"
              >
                <div className="flex min-w-0 items-center gap-2">
                  <span className="text-xl leading-none">{EMOJI[d.type] || '·'}</span>
                  <span className="flex min-w-0 flex-col">
                    <span className="text-sm font-medium leading-tight text-ink">{label}</span>
                    <span dir="ltr" className="text-[11px] leading-tight text-gray-400 tabular-nums">
                      {mmdd(d.date)}
                    </span>
                  </span>
                  <span className="truncate text-xs text-gray-500">{weatherText(d.type, d.text)}</span>
                </div>
                <span dir="ltr" className="shrink-0 text-sm font-semibold text-ink tabular-nums">
                  {tempRange(d.tempMin, d.tempMax)}
                </span>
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
        className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg px-1.5 py-1 text-sm text-ink ring-1 ring-transparent transition hover:bg-white hover:shadow-md hover:ring-black/5"
        title={t('web_weather')}
      >
        <span className="text-lg leading-none">{EMOJI[today.type] || '·'}</span>
        {today.tempMin !== undefined && today.tempMax !== undefined ? (
          <span dir="ltr" className="font-semibold tabular-nums">
            {tempRange(today.tempMin, today.tempMax, true)}
          </span>
        ) : null}
        <span className="text-gray-500 text-xs">{weatherText(today.type, today.text)}</span>
        {/* 告诉用户整张卡可展开：文字 + 箭头，窄屏下文字可藏，箭头仍在 */}
        <span className="hidden text-[10px] text-gray-400 sm:inline">{t('weather_forecast_hint')}</span>
        <ChevronDown className="h-3.5 w-3.5 text-gray-400" strokeWidth={1.8} aria-hidden="true" />
      </button>

      {mounted && open ? createPortal(modal, document.body) : null}
    </>
  );
}
