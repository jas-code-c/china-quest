'use client';

// components/LevelUpWatcher.tsx —— 全局升级监听器（挂在 layout，任何页面打卡都能弹）
//
// 之前逻辑住在 ProfileClient，导致「在详情页打卡 → 之后再进成就页」不会弹窗。
// 这里从 /api/level-stats 拿完整阈值，用纯函数实时算全局档 + 四维档，
// 监听 CheckinButton 发的 tt-checkin-user 做打卡前后快照比对，合并成一次弹窗。
//
// 【类别勋章扩展】（固定 10/30/60，与上面的动态等级阈值完全独立）：
//   · 单独比对四维原始计数（不依赖 stats，避免 stats 加载失败就不解锁）；
//   · 只在「刚好跨过」时解锁，历史存量 / 登录后云端合并不弹；
//   · localStorage 记录已弹过的勋章，绝不重复骚扰；
//   · 两类弹窗统一在这里调度：类别解锁优先，等级弹窗本轮让位，避免叠两层。

import { useEffect, useMemo, useRef, useState } from 'react';
import { countByType, useCheckins } from '@/lib/checkins';
import { diffCategoryUnlocks, markBadgesSeen, type CategoryUnlock, type DimCounts } from '@/lib/category-badges';
import {
  calcScore,
  getDimLevel,
  getOverallLevel,
  DIMENSIONS,
  type Dim,
  type LevelStats
} from '@/lib/level';
import LevelUpModal, { type LevelUpgrade } from './LevelUpModal';
import CategoryBadgeModal from './CategoryBadgeModal';

interface LevelSnapshot {
  global: number;
  dims: Record<Dim, number>;
}

let statsPromise: Promise<LevelStats> | null = null;
function loadStats(): Promise<LevelStats> {
  if (!statsPromise) statsPromise = fetch('/api/level-stats').then((r) => r.json());
  return statsPromise;
}

export default function LevelUpWatcher() {
  const checkins = useCheckins();
  const [stats, setStats] = useState<LevelStats | null>(null);
  const [upgrades, setUpgrades] = useState<LevelUpgrade[]>([]);
  const [catUnlocks, setCatUnlocks] = useState<CategoryUnlock[]>([]);
  const snapshotRef = useRef<LevelSnapshot | null>(null);
  const pendingRef = useRef(false);
  const checkedAtRef = useRef(0);
  const modalOpenRef = useRef(false);

  // 类别勋章：打卡前后的四维原始计数 + 弹窗互斥标志
  const catBeforeRef = useRef<DimCounts | null>(null);
  const catPendingRef = useRef(false);
  const catAtRef = useRef(0);
  const catOpenRef = useRef(false);

  /** 最近一次用户打卡的上下文（城市 / 条目 / 类目）。升级与类目弹窗按计数比对，
   *  但 cityId 必须能兜底反查出来，供城市徽章与问题排查使用。 */
  const lastCtxRef = useRef<{ cityId: string; itemKey: string; type: string; checkedAt: number } | null>(
    null
  );

  useEffect(() => {
    let alive = true;
    loadStats()
      .then((s) => {
        if (alive) setStats(s);
      })
      .catch((e) => console.warn('[LevelUpWatcher] 等级阈值加载失败：', e));
    return () => {
      alive = false;
    };
  }, []);

  const counts = useMemo<DimCounts>(() => countByType(checkins).counts, [checkins]);

  const snapshot = useMemo<LevelSnapshot | null>(() => {
    if (!stats) return null;
    const overall = getOverallLevel(calcScore(counts), stats);
    const dims = DIMENSIONS.map((dim) => getDimLevel(dim, counts[dim], stats));
    return {
      global: overall.index + 1,
      dims: Object.fromEntries(dims.map((d) => [d.dim, d.tier])) as Record<Dim, number>
    };
  }, [counts, stats]);

  useEffect(() => {
    const onUserCheckin = (e: Event) => {
      const d = (e as CustomEvent).detail as
        | { cityId?: string; itemKey?: string; type?: string; checkedAt?: number }
        | undefined;

      // cityId 兜底：事件没带城市时，用 itemKey（route_<cityId>_<type>_<n>）反查
      let cityId = d?.cityId || '';
      if (!cityId && d?.itemKey) {
        const m = String(d.itemKey).match(/^route_(.+?)_(attr|food|cul|shop|tech)_\d+$/);
        if (m) cityId = m[1];
      }
      const at = d?.checkedAt || Date.now();
      lastCtxRef.current = { cityId, itemKey: d?.itemKey || '', type: d?.type || '', checkedAt: at };

      // 事件触发时 useCheckins 还没重渲染，ref 里是打卡前的档位 / 计数
      pendingRef.current = true;
      checkedAtRef.current = at;
      catBeforeRef.current = { ...counts };
      catPendingRef.current = true;
      catAtRef.current = at;
    };
    window.addEventListener('tt-checkin-user', onUserCheckin);
    return () => window.removeEventListener('tt-checkin-user', onUserCheckin);
  }, [counts]);

  // ① 类别勋章（固定阈值）—— 先判定，命中则占住弹窗位
  useEffect(() => {
    if (!catPendingRef.current) return;
    catPendingRef.current = false;
    const before = catBeforeRef.current;
    catBeforeRef.current = null;
    if (!before || Date.now() - catAtRef.current >= 10000 || catOpenRef.current) return;
    const unlocks = diffCategoryUnlocks(before, counts);
    if (!unlocks.length) return;
    catOpenRef.current = true;
    markBadgesSeen(unlocks);
    setCatUnlocks(unlocks);
  }, [counts]);

  // ② 动态等级（全局档 / 四维档）—— 类别弹窗开着时本轮让位
  useEffect(() => {
    if (!snapshot) return;
    const before = snapshotRef.current;
    if (!before || !pendingRef.current) {
      snapshotRef.current = snapshot;
      return;
    }

    pendingRef.current = false;
    const inWindow = Date.now() - checkedAtRef.current < 10000;
    snapshotRef.current = snapshot;
    if (!inWindow || modalOpenRef.current || catOpenRef.current) return;

    const next: LevelUpgrade[] = [];
    if (snapshot.global > before.global) next.push({ kind: 'global', tier: snapshot.global });
    for (const dim of DIMENSIONS) {
      const was = before.dims[dim] || 1;
      const now = snapshot.dims[dim] || 1;
      if (now > was) next.push({ kind: 'dim', dim, tier: now });
    }
    if (next.length) {
      modalOpenRef.current = true;
      setUpgrades(next);
    }
  }, [snapshot]);

  const close = () => {
    modalOpenRef.current = false;
    setUpgrades([]);
  };
  const closeCategory = () => {
    catOpenRef.current = false;
    setCatUnlocks([]);
  };

  if (catUnlocks.length) {
    return <CategoryBadgeModal unlocks={catUnlocks} counts={counts} unlocked onClose={closeCategory} />;
  }
  return upgrades.length ? <LevelUpModal upgrades={upgrades} onClose={close} /> : null;
}
