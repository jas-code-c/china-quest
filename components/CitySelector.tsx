'use client';

import { useEffect, useMemo, useState } from 'react';
import { useTranslations } from 'next-intl';

export interface CityOption {
  id: string;
  city: string; // 当前语种名
  cityZh: string;
  cityEn: string;
  pinyin: string;
  region: string; // huabei / huadong / ...
}

const REGION_ORDER = ['huabei', 'dongbei', 'huadong', 'huazhong', 'huanan', 'xinan', 'xibei'];
const HOT_IDS = ['bj', 'shanghai', 'xian', 'chengdu'];

/** 搜索用的归一化：去空格、转小写 */
const norm = (s: string) => String(s || '').toLowerCase().replace(/\s+/g, '');

export default function CitySelector({
  cities,
  added,
  onPick,
  onClose
}: {
  cities: CityOption[];
  added: string[];
  onPick: (cityId: string) => void;
  onClose: () => void;
}) {
  const t = useTranslations();
  const [query, setQuery] = useState('');
  const [openRegions, setOpenRegions] = useState<Set<string>>(new Set(REGION_ORDER));

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [onClose]);

  const filtered = useMemo(() => {
    const q = norm(query);
    if (!q) return cities;
    return cities.filter((c) =>
      [c.city, c.cityZh, c.cityEn, c.pinyin, c.id].some((v) => norm(v).includes(q))
    );
  }, [cities, query]);

  const groups = useMemo(() => {
    const map = new Map<string, CityOption[]>();
    for (const c of filtered) {
      const key = REGION_ORDER.includes(c.region) ? c.region : 'other';
      if (!map.has(key)) map.set(key, []);
      map.get(key)!.push(c);
    }
    const ordered = REGION_ORDER.filter((r) => map.has(r));
    if (map.has('other')) ordered.push('other');
    return ordered.map((r) => ({ code: r, list: map.get(r)! }));
  }, [filtered]);

  const hot = useMemo(() => HOT_IDS.map((id) => cities.find((c) => c.id === id)).filter(Boolean) as CityOption[], [cities]);
  const addedSet = useMemo(() => new Set(added), [added]);

  const pick = (id: string) => {
    onPick(id);
    onClose();
  };

  const regionLabel = (code: string) => {
    if (code === 'other') return t('mytrip_by_region');
    try {
      return t(`region_${code}`);
    } catch {
      return code;
    }
  };

  return (
    <div
      className="fixed inset-0 z-[1400] flex items-stretch justify-center bg-black/45 sm:items-center sm:p-4"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={t('mytrip_select_city')}
        className="flex h-full w-full flex-col overflow-hidden bg-[#FBF9F5] shadow-2xl sm:h-auto sm:max-h-[82vh] sm:max-w-2xl sm:rounded-2xl"
      >
        {/* 头部 */}
        <header className="flex shrink-0 items-center justify-between border-b border-gray-200 bg-white px-4 py-3">
          <div>
            <h2 className="text-base font-semibold text-ink">{t('mytrip_select_city')}</h2>
            <p className="mt-0.5 text-[11px] text-gray-400">{t('mytrip_add_city')} · {cities.length}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={t('mytrip_cancel')}
            className="rounded-lg p-1.5 text-gray-400 transition hover:bg-gray-100 hover:text-ink"
          >
            <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round">
              <path d="M18 6 6 18M6 6l12 12" />
            </svg>
          </button>
        </header>

        {/* 搜索 */}
        <div className="shrink-0 bg-white px-4 pb-3">
          <div className="flex items-center gap-2 rounded-xl border border-gray-200 bg-[#FBF9F5] px-3 py-2 focus-within:border-glaze/50">
            <svg viewBox="0 0 24 24" className="h-4 w-4 shrink-0 text-gray-400" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" aria-hidden="true">
              <circle cx="11" cy="11" r="7" />
              <path d="m20 20-3.5-3.5" />
            </svg>
            <input
              autoFocus
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t('mytrip_search_city')}
              className="w-full bg-transparent text-sm text-ink outline-none placeholder:text-gray-400"
            />
            {query ? (
              <button type="button" onClick={() => setQuery('')} aria-label={t('mytrip_cancel')} className="shrink-0 text-xs text-gray-400 hover:text-ink">
                ✕
              </button>
            ) : null}
          </div>
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto px-4 pb-6 pt-4">
          {/* 热门城市 */}
          {!query ? (
            <section className="mb-5">
              <h3 className="mb-2 text-[11px] font-semibold uppercase tracking-[0.16em] text-gray-400">{t('mytrip_hot_cities')}</h3>
              <div className="flex flex-wrap gap-1.5">
                {hot.map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => pick(c.id)}
                    className="rounded-full border border-glaze/25 bg-white px-3 py-1.5 text-[12px] font-medium text-glaze transition hover:bg-glaze hover:text-white"
                  >
                    {c.city}
                    {addedSet.has(c.id) ? <span className="ms-1 text-[10px] opacity-70">· {t('mytrip_city_added')}</span> : null}
                  </button>
                ))}
              </div>
            </section>
          ) : null}

          <h3 className="mb-2 text-[11px] font-semibold uppercase tracking-[0.16em] text-gray-400">
            {query ? t('mytrip_select_city') : t('mytrip_by_region')}
          </h3>

          {filtered.length === 0 ? (
            <p className="rounded-xl bg-white px-3 py-8 text-center text-sm text-gray-400">{t('mytrip_no_city')}</p>
          ) : (
            <div className="flex flex-col gap-2">
              {groups.map(({ code, list }) => {
                const open = query ? true : openRegions.has(code);
                return (
                  <section key={code} className="overflow-hidden rounded-xl border border-gray-200 bg-white">
                    <button
                      type="button"
                      onClick={() =>
                        setOpenRegions((prev) => {
                          const next = new Set(prev);
                          if (next.has(code)) next.delete(code);
                          else next.add(code);
                          return next;
                        })
                      }
                      aria-expanded={open}
                      className="flex w-full items-center justify-between px-3 py-2 text-start text-[13px] font-semibold text-ink transition hover:bg-glaze/5"
                    >
                      <span>
                        {regionLabel(code)}
                        <span className="ms-2 text-[11px] font-normal text-gray-400">{list.length}</span>
                      </span>
                      <svg viewBox="0 0 24 24" className={`h-4 w-4 text-gray-400 transition-transform ${open ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                        <path d="m6 9 6 6 6-6" />
                      </svg>
                    </button>

                    {open ? (
                      <div className="grid grid-cols-2 gap-1 border-t border-gray-100 p-2 sm:grid-cols-3">
                        {list.map((c) => (
                          <button
                            key={c.id}
                            type="button"
                            onClick={() => pick(c.id)}
                            className="flex items-center justify-between gap-1 rounded-lg px-2 py-1.5 text-start text-[12.5px] text-ink transition hover:bg-glaze/8 hover:text-glaze"
                          >
                            <span className="min-w-0 truncate">{c.city}</span>
                            {addedSet.has(c.id) ? (
                              <span className="shrink-0 rounded bg-emerald-50 px-1 py-0.5 text-[9px] text-emerald-700">{t('mytrip_city_added')}</span>
                            ) : null}
                          </button>
                        ))}
                      </div>
                    ) : null}
                  </section>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
