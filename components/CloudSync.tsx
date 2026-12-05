'use client';

// components/CloudSync.tsx —— 登录后的全局并集合并（不挂在 /my-trip 也要生效）
//
// 为什么单独一个组件：打卡合并原来在 useCheckins（首页有），行程合并只在 /my-trip 打开时跑。
// 用户可能在任意页面点登录，此时两边的本地数据都不会上传。挂在这里后：
//   登录态出现 → 打卡 + 行程各做一次「本地 ∪ 云端」，并把本地新增回推，最后广播事件。
// 两个 reconcile 都有单飞锁，和页面内的调用不会重复执行。

import { useEffect } from 'react';
import { useAuthUser } from '@/lib/cloudbase';
import { reconcileCheckins } from '@/lib/checkins';
import { readTrips } from '@/lib/my-trips';
import { reconcileTrips } from '@/lib/trips-cloud';

export default function CloudSync() {
  const user = useAuthUser();

  useEffect(() => {
    if (!user) return;
    let cancelled = false;
    (async () => {
      try {
        await Promise.all([reconcileCheckins(), reconcileTrips(readTrips())]);
        if (cancelled) return;
        // 合并结果已写回 localStorage；再广播一次，确保所有订阅者刷新
        window.dispatchEvent(new CustomEvent('tt-checkin-change'));
        window.dispatchEvent(new CustomEvent('tt-trips-updated'));
      } catch (err) {
        console.warn('[CloudSync] 登录合并失败，保留本地数据：', err);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [user?.uid]);

  return null;
}
