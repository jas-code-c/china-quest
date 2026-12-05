'use client';

// lib/poi-search.ts —— POI / 城市搜索的共享索引层
//
// 为什么抽出来：全局搜索弹窗（GlobalSearch）和左侧面板搜索框（ExplorePanel）
// 现在共用同一套索引与查询逻辑，避免「两处搜索口径不一致」。
//
// 加载策略没变：/search-index.json + Fuse.js 都只在**用户真正开始搜**时按需加载，
// 不进首页首屏 bundle（首页 LCP 敏感）。

import { useCallback, useRef, useState } from 'react';

export interface SearchEntry {
  kind: 'poi' | 'city';
  id: string;
  cityId: string;
  cz: string;
  ce: string;
  cp: string;
  zh: string;
  en: string;
  py: string;
  pyc: string;
  type: string;
  group: string;
  day: number;
}

export function usePoiSearch() {
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);
  const fuseRef = useRef<any>(null);
  const loadingRef = useRef(false);

  /** 首次调用时拉索引 + 动态 import fuse.js；并发调用只会真的加载一次 */
  const load = useCallback(async () => {
    if (fuseRef.current || loadingRef.current) return;
    loadingRef.current = true;
    try {
      const [res, mod] = await Promise.all([
        fetch('/search-index.json').then((r) => r.json()),
        import('fuse.js')
      ]);
      const Fuse = (mod as any).default || mod;
      fuseRef.current = new Fuse(res.entries || [], {
        keys: [
          { name: 'zh', weight: 0.5 },
          { name: 'en', weight: 0.45 },
          { name: 'py', weight: 0.35 },
          { name: 'pyc', weight: 0.35 },
          { name: 'cz', weight: 0.2 },
          { name: 'ce', weight: 0.2 },
          { name: 'cp', weight: 0.15 }
        ],
        threshold: 0.38,
        ignoreLocation: true,
        includeScore: true,
        minMatchCharLength: 1
      });
      setReady(true);
    } catch (e) {
      console.warn('[poi-search] 索引加载失败：', e);
      setFailed(true);
    } finally {
      loadingRef.current = false;
    }
  }, []);

  const search = useCallback((q: string, limit = 12): SearchEntry[] => {
    const query = String(q || '').trim();
    if (!fuseRef.current || !query) return [];
    const hits = fuseRef.current.search(query, { limit }) as Array<{ item: SearchEntry }>;
    return hits.map((h) => h.item);
  }, []);

  return { ready, failed, load, search };
}

/** 语言相关的展示名：中文页用中文，其余语种优先英文 */
export function entryLabel(e: SearchEntry, locale: string): string {
  return locale.startsWith('zh') ? e.zh || e.cz : e.en || e.ce;
}

export function entryCity(e: SearchEntry, locale: string): string {
  return locale.startsWith('zh') ? e.cz : e.ce;
}
