'use client';

import { useEffect, useMemo, useState } from 'react';
import { useTranslations } from 'next-intl';
import type { CityOption } from '@/components/CitySelector';
import type { Trip } from '@/lib/my-trips';
import { stableTextCompare } from '@/lib/sort-utils';
import ModalCloseButton from './ModalCloseButton';
import { MultiCityIcon } from './NavIcons';

const MIN_CITIES = 2;
const MAX_CITIES = 6;
const MAX_DAYS = 21;
const REGION_ORDER = ['huabei', 'dongbei', 'huadong', 'huazhong', 'huanan', 'xinan', 'xibei'];

/** 原生多城串联入口：勾 2~6 城 → 输入天数 → 后端贪心 TSP 生成行程 */
export default function MultiCityPlanner({
  open,
  cities,
  locale,
  initialCities,
  initialDays,
  onClose,
  onCreated
}: {
  open: boolean;
  cities: CityOption[];
  locale: string;
  /** 从 guide / 外链预填，如 bj,xian,chengdu,shanghai + 21 天 */
  initialCities?: string[];
  initialDays?: number;
  onClose: () => void;
  onCreated: (trip: Trip) => void;
}) {
  const t = useTranslations();
  const [selected, setSelected] = useState<string[]>([]);
  const [query, setQuery] = useState('');
  const [days, setDays] = useState(10);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  // 预填只在“打开面板”时接管一次，之后用户手动改选不被 URL 覆盖
  const initialKey = (initialCities || []).join(',');
  useEffect(() => {
    if (!open) return;
    const valid = (initialCities || []).filter((id) => cities.some((c) => c.id === id)).slice(0, MAX_CITIES);
    if (valid.length >= MIN_CITIES) {
      setSelected(valid);
      const nextDays = Number.isFinite(initialDays) ? Math.round(initialDays as number) : 0;
      if (nextDays >= valid.length) setDays(Math.min(MAX_DAYS, nextDays));
    }
    setError('');
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = '';
    };
  }, [open, initialKey]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (days < selected.length) setDays(Math.max(MIN_CITIES, selected.length));
  }, [selected.length, days]);

  const groups = useMemo(() => {
    const q = query.trim().toLowerCase();
    const hit = cities.filter(
      (c) =>
        !q ||
        [c.city, c.cityZh, c.cityEn, c.pinyin].filter(Boolean).some((v) => String(v).toLowerCase().includes(q))
    );
    const rank = (r: string) => {
      const i = REGION_ORDER.indexOf(String(r || ''));
      return i < 0 ? REGION_ORDER.length : i;
    };
    const sorted = [...hit].sort(
      (a, b) =>
        rank(a.region) - rank(b.region) ||
        stableTextCompare(String(a.pinyin || a.cityEn || a.city), String(b.pinyin || b.cityEn || b.city))
    );
    const out: Array<[string, CityOption[]]> = [];
    for (const c of sorted) {
      const region = String(c.region || 'other');
      const last = out[out.length - 1];
      if (last && last[0] === region) last[1].push(c);
      else out.push([region, [c]]);
    }
    return out;
  }, [cities, query]);

  const toggle = (id: string) => {
    setError('');
    setSelected((prev) => {
      if (prev.includes(id)) return prev.filter((x) => x !== id);
      if (prev.length >= MAX_CITIES) return prev;
      return [...prev, id];
    });
  };

  const generate = async () => {
    if (selected.length < MIN_CITIES || selected.length > MAX_CITIES) {
      setError(t('multi_city_error'));
      return;
    }
    if (days < selected.length || days > MAX_DAYS) {
      setError(t('multi_city_error'));
      return;
    }
    setBusy(true);
    setError('');
    try {
      const res = await fetch('/api/multi-city-plan', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ cityIds: selected, totalDays: days, locale })
      });
      const data = await res.json();
      if (!res.ok || !data?.trip) throw new Error(data?.error || 'Failed to build route');
      onCreated(data.trip as Trip);
    } catch (e) {
      setError(e instanceof Error ? e.message : t('multi_city_error'));
    } finally {
      setBusy(false);
    }
  };

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[80] flex items-center justify-center bg-[#0B1F2E]/55 px-4 py-6 backdrop-blur-sm">
      <div
        role="dialog"
        aria-modal="true"
        aria-label={t('multi_city_button')}
        className="tt-modal-panel relative z-[1400] flex max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl bg-[#FBF9F5] p-5 pt-9 shadow-2xl"
      >
        <ModalCloseButton onClose={onClose} className="absolute end-3 top-3" />

        <div className="shrink-0">
          <p className="text-[10px] font-semibold uppercase tracking-[0.24em] text-[#A89154]">China Quest</p>
          <div className="mt-1 flex items-center gap-2">
            <MultiCityIcon className="h-5 w-5 shrink-0 text-[#B0812F]" />
            <h2 className="font-serif-cn text-xl font-semibold text-ink">{t('multi_city_button')}</h2>
          </div>
          <p className="mt-1 text-[12px] leading-5 text-gray-500">{t('multi_city_intro')}</p>
        </div>

        {/* 已选城市 + 天数 */}
        <div className="mt-4 shrink-0 rounded-xl border border-[#E4D5B2] bg-white/80 p-3">
          <div className="flex flex-wrap items-center gap-2">
            {selected.length ? (
              selected.map((id) => {
                const c = cities.find((x) => x.id === id);
                return (
                  <span
                    key={id}
                    className="inline-flex items-center gap-1 rounded-full bg-glaze/10 px-2.5 py-1 text-[12px] font-medium text-glaze"
                  >
                    {c?.city || id}
                    <button
                      type="button"
                      onClick={() => toggle(id)}
                      aria-label={`Remove ${c?.city || id}`}
                      className="text-glaze/60 transition hover:text-red-500"
                    >
                      ×
                    </button>
                  </span>
                );
              })
            ) : (
              <span className="text-[12px] text-gray-400">{t('multi_city_empty')}</span>
            )}
          </div>

          <div className="mt-3 flex flex-wrap items-center gap-3 border-t border-[#E4D5B2]/60 pt-3">
            <label className="flex items-center gap-2 text-[12px] font-medium text-gray-600">
              {t('multi_city_total_days')}
              <input
                type="number"
                min={Math.max(MIN_CITIES, selected.length)}
                max={MAX_DAYS}
                value={days}
                onChange={(e) => setDays(Number(e.target.value) || 1)}
                className="w-16 rounded-lg border border-gray-200 bg-white px-2 py-1.5 text-sm text-ink outline-none focus:border-glaze/50"
              />
            </label>
            <span className="text-[11px] text-gray-400">
              {selected.length}/{MAX_CITIES} · {t('multi_city_days_hint')}
            </span>
            <button
              type="button"
              onClick={generate}
              disabled={busy || selected.length < MIN_CITIES}
              className="ms-auto rounded-full bg-glaze px-5 py-2 text-[12.5px] font-semibold text-white transition hover:bg-glaze-dark disabled:cursor-not-allowed disabled:opacity-45"
            >
              {busy ? t('multi_city_building') : t('multi_city_generate')}
            </button>
          </div>
        </div>

        {error ? <p className="mt-2 text-[11px] text-red-600">{error}</p> : null}

        {/* 城市选择 */}
        <div className="mt-3 flex min-h-0 flex-1 flex-col">
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t('multi_city_search')}
            className="w-full shrink-0 rounded-lg border border-gray-200 bg-white px-3 py-2 text-[12.5px] text-ink outline-none focus:border-glaze/50"
          />
          <div className="no-scrollbar mt-2 grid min-h-0 flex-1 grid-cols-2 gap-1.5 overflow-y-auto pe-1 sm:grid-cols-3">
            {groups.flatMap(([region, list]) => [
              <div
                key={`h-${region}`}
                className="col-span-full flex items-center gap-2 pb-0.5 pt-2 text-[10px] font-semibold uppercase tracking-[0.14em] text-[#A89154] first:pt-0"
              >
                <span>{region === 'other' ? 'Other' : t(`region_${region}` as any)}</span>
                <span className="h-px flex-1 bg-[#E4D5B2]/70" />
              </div>,
              ...list.map((c) => {
                const active = selected.includes(c.id);
                const full = selected.length >= MAX_CITIES && !active;
                return (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => toggle(c.id)}
                    disabled={full}
                    aria-pressed={active}
                    className={
                      'flex items-center gap-2 rounded-lg border px-2 py-1.5 text-start text-[12px] transition ' +
                      (active
                        ? 'border-[#D4A843] bg-[#FBF3DD] text-[#8A6A25]'
                        : 'border-gray-200 bg-white text-gray-600 hover:border-glaze/40 hover:bg-glaze/5') +
                      (full ? ' cursor-not-allowed opacity-40' : '')
                    }
                  >
                    <span
                      aria-hidden="true"
                      className={
                        'flex h-4 w-4 shrink-0 items-center justify-center rounded-full border text-[9px] ' +
                        (active ? 'border-[#D4A843] bg-[#D4A843] text-white' : 'border-gray-300 text-transparent')
                      }
                    >
                      ✓
                    </span>
                    <span className="min-w-0 flex-1 truncate">{c.city}</span>
                    <span className="shrink-0 text-[10px] text-gray-400">{c.pinyin}</span>
                  </button>
                );
              })
            ])}
          </div>
        </div>
      </div>
    </div>
  );
}
