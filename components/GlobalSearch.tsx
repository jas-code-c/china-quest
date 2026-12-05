'use client';

// components/GlobalSearch.tsx —— 全站 POI / 城市搜索（Cmd+K / Ctrl+K）
//
// 索引在 public/search-index.json（构建期由 scripts/build-search-index.mjs 生成），
// Fuse.js 与索引都只在首次打开弹窗时加载，不进首屏 bundle。
// 命中 POI → /route/<cityId>?highlight=<itemKey>；命中城市 → /route/<cityId>。
//
// Header 搜索图标已删除（2026-11 重构）：本组件只保留 Cmd+K 监听 + 非首页浮层。
// 首页的搜索已与左侧面板合并：Cmd+K 在首页不再弹这个浮层，
// 而是把焦点交给左侧搜索框（同一条索引，结果也含美食/景点），只有非首页才回落到弹窗。

import { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { useLocale, useTranslations } from 'next-intl';
import { useRouter } from 'next/navigation';
import { Search, X, MapPin } from 'lucide-react';
import { entryCity, entryLabel, usePoiSearch, type SearchEntry } from '@/lib/poi-search';
import type { Dim } from '@/lib/level';
import { DIM_STYLE } from '@/lib/dimension-style';
import { DIM_ICON } from './DimIcon';
import ModalCloseButton from './ModalCloseButton';

/**
 * 首页左侧搜索框是否接管本次搜索：存在就派发事件让 HomeSplit 切到「探索」并聚焦，
 * 返回 true 表示调用方不要再弹浮层。
 */
function focusHomeSearch(): boolean {
  if (typeof document === 'undefined') return false;
  if (!document.getElementById('home-search-input')) return false;
  window.dispatchEvent(new CustomEvent('tt-focus-home-search'));
  return true;
}

export default function GlobalSearch({ totalCities }: { totalCities: number }) {
  const t = useTranslations();
  const locale = useLocale();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<SearchEntry[]>([]);
  const [active, setActive] = useState(0);
  const poi = usePoiSearch();
  const inputRef = useRef<HTMLInputElement>(null);

  const close = useCallback(() => {
    setOpen(false);
    setQuery('');
    setResults([]);
  }, []);

  useEffect(() => setMounted(true), []);

  // Cmd+K / Ctrl+K 全局唤起
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        // 首页：交给左侧搜索框（与左侧面板搜索已合并）；其它页面才弹浮层
        if (focusHomeSearch()) return;
        setOpen((v) => !v);
      }
    };
    const onOpen = () => {
      if (!focusHomeSearch()) setOpen(true);
    };
    window.addEventListener('keydown', onKey);
    window.addEventListener('tt-open-search', onOpen);
    return () => {
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('tt-open-search', onOpen);
    };
  }, []);

  useEffect(() => {
    if (!open) return;
    void poi.load();
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    // 全局 Esc：焦点即使离开输入框也能关闭浮层
    const onEsc = (e: KeyboardEvent) => { if (e.key === 'Escape') close(); };
    document.addEventListener('keydown', onEsc);
    const timer = window.setTimeout(() => inputRef.current?.focus(), 40);
    return () => {
      document.body.style.overflow = prev;
      document.removeEventListener('keydown', onEsc);
      window.clearTimeout(timer);
    };
  }, [open, poi.load, close]);

  useEffect(() => {
    if (!poi.ready || !query.trim()) {
      setResults([]);
      return;
    }
    setResults(poi.search(query, 12));
    setActive(0);
  }, [query, poi.ready, poi.search]);

  const go = useCallback(
    (entry: SearchEntry) => {
      const base = `/${locale}/route/${entry.cityId}`;
      router.push(entry.kind === 'poi' ? `${base}?highlight=${encodeURIComponent(entry.id)}` : base);
      close();
    },
    [locale, router, close]
  );

  const onInputKey = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Escape') {
      e.preventDefault();
      close();
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActive((i) => Math.min(i + 1, results.length - 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActive((i) => Math.max(i - 1, 0));
    } else if (e.key === 'Enter' && results[active]) {
      e.preventDefault();
      go(results[active]);
    }
  };

  const labelOf = (e: SearchEntry) => entryLabel(e, locale);
  const cityOf = (e: SearchEntry) => entryCity(e, locale);

  const IconOf = ({ entry }: { entry: SearchEntry }) => {
    if (entry.kind === 'city') return <MapPin size={15} strokeWidth={1.9} />;
    const DimIcon = DIM_ICON[entry.type as Dim];
    return DimIcon ? <DimIcon size={15} /> : <MapPin size={15} strokeWidth={1.9} />;
  };

  return (
    <>
      {mounted && open
        ? createPortal(
            <div className="fixed inset-0 z-[1600] flex items-start justify-center px-4 pt-[11vh]">
              <button
                type="button"
                aria-label={t('item_detail_close')}
                onClick={close}
                className="absolute inset-0 h-full w-full cursor-default bg-black/45 backdrop-blur-[2px]"
              />
              <div
                role="dialog"
                aria-modal="true"
                aria-label={t('gsearch_placeholder')}
                className="relative w-full max-w-[90vw] max-h-[90dvh] overflow-hidden rounded-2xl sm:max-w-xl bg-white shadow-2xl"
              >
                <div className="flex items-center gap-2 border-b border-black/[0.06] px-4 py-3">
                  <Search size={18} strokeWidth={1.9} className="shrink-0 text-glaze" aria-hidden="true" />
                  <input
                    ref={inputRef}
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    onKeyDown={onInputKey}
                    placeholder={t('gsearch_placeholder')}
                    aria-label={t('gsearch_placeholder')}
                    className="min-w-0 flex-1 bg-transparent text-sm text-ink outline-none placeholder:text-gray-400"
                  />
                  {query ? (
                    <button
                      type="button"
                      onClick={() => setQuery('')}
                      aria-label={t('item_detail_close')}
                      className="shrink-0 rounded-full p-1 text-gray-400 transition hover:bg-gray-100 hover:text-ink"
                    >
                      <X size={15} aria-hidden="true" />
                    </button>
                  ) : null}
                  <ModalCloseButton onClose={close} className="-me-1 shrink-0" />
                </div>

                <div className="max-h-[58vh] overflow-y-auto p-2">
                  {!query.trim() ? (
                    <p className="px-3 py-8 text-center text-xs text-gray-400">{t('gsearch_hint', { cities: totalCities, routes: totalCities })}</p>
                  ) : results.length ? (
                    <ul>
                      {results.map((entry, i) => (
                        <li key={`${entry.kind}-${entry.id}`}>
                          <button
                            type="button"
                            onMouseEnter={() => setActive(i)}
                            onClick={() => go(entry)}
                            className={
                              'flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-start transition ' +
                              (i === active ? 'bg-glaze/[0.08]' : 'hover:bg-gray-50')
                            }
                          >
                            <span
                              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg"
                              style={{
                                color: entry.type === 'city' ? '#2B5B84' : DIM_STYLE[entry.type as Dim]?.color || '#2B5B84',
                                backgroundColor:
                                  entry.type === 'city'
                                    ? '#E8F0F6'
                                    : DIM_STYLE[entry.type as Dim]?.soft || '#E8F0F6'
                              }}
                            >
                              <IconOf entry={entry} />
                            </span>
                            <span className="min-w-0 flex-1">
                              <span className="block truncate text-[13px] font-semibold text-ink">
                                {labelOf(entry)}
                              </span>
                              <span className="block truncate text-[11px] text-gray-400" dir="ltr">
                                {cityOf(entry)}
                                {entry.kind === 'poi' ? ` · Day ${entry.day}` : ''}
                              </span>
                            </span>
                            <span className="shrink-0 text-[10px] font-medium text-gray-400">
                              {entry.kind === 'city' ? t('cities') : t(entry.type as any)}
                            </span>
                          </button>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="px-3 py-8 text-center text-xs text-gray-400">{t('gsearch_empty')}</p>
                  )}
                </div>

                <div className="border-t border-black/[0.05] px-4 py-2 text-center text-[10px] text-gray-400">
                  {t('gsearch_keys')}
                </div>
              </div>
            </div>,
            document.body
          )
        : null}
    </>
  );
}
