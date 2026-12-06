'use client';

// lib/anonymous-id.ts —— 访客永久匿名身份（Web Crypto UUID）
// 只用于排行榜匿名分数与打卡 originId，不包含任何个人信息。

const KEY = 'travel_trace_anon_uuid';

/** 生成/读取本浏览器永久匿名 UUID；SSR 与非安全上下文返回空串 */
export function getAnonymousUuid(): string {
  if (typeof window === 'undefined') return '';
  try {
    const existing = window.localStorage.getItem(KEY);
    if (existing) return existing;
    const uuid =
      typeof window.crypto?.randomUUID === 'function'
        ? window.crypto.randomUUID()
        : `${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}-${Math.random().toString(36).slice(2)}`;
    window.localStorage.setItem(KEY, uuid);
    return uuid;
  } catch {
    return '';
  }
}

/** 认领成功后清除匿名身份，避免下次登录重复认领 */
export function clearAnonymousUuid(): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.removeItem(KEY);
  } catch {
    /* ignore */
  }
}
