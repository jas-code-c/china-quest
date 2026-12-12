'use client';

// lib/cloudbase.ts —— 腾讯云开发（CloudBase）Web SDK 封装
//
// 设计要点（重要）：
//   1) **绝不在服务端执行**：SDK 只在浏览器可用，所以全部通过 `await import()` 动态引入，
//      模块顶层不 import SDK，SSR 时这里只是一堆不会被调用的函数 —— 彻底避免 SSR 报错。
//   2) **未配置即降级**：NEXT_PUBLIC_CLOUDBASE_ENV_ID 缺失或仍是占位符时，
//      isCloudBaseConfigured() 返回 false，所有调用方自动退回纯本地 localStorage 模式，
//      打卡功能完全不受影响。
//   3) **永不抛错给 UI**：对外方法内部 try/catch，失败一律返回 null / false，
//      由调用方决定降级，页面不会白屏。
import { useEffect, useState } from 'react';

/** .env.local 里的占位值，一并视作「未配置」 */
const PLACEHOLDERS = ['', 'your_env_id', 'your-env-id', 'undefined', 'null'];

export const ENV_ID = (process.env.NEXT_PUBLIC_CLOUDBASE_ENV_ID || '').trim();

/** 是否已正确配置 CloudBase 环境 ID */
export function isCloudBaseConfigured(): boolean {
  return !PLACEHOLDERS.includes(ENV_ID.toLowerCase());
}

// ---- SDK 单例（懒加载）----
type AnyApp = any;

let appPromise: Promise<AnyApp | null> | null = null;

/**
 * 获取 SDK app 实例（懒加载单例）。
 * 未配置 / 非浏览器 / 加载失败时返回 null。
 */
export async function getCloudbaseApp(): Promise<AnyApp | null> {
  if (typeof window === 'undefined') return null;
  if (!isCloudBaseConfigured()) return null;
  if (appPromise) return appPromise;

  appPromise = (async () => {
    try {
      // 动态引入：只有真正在浏览器里调用时才会加载 SDK 代码
      const mod = await import('@cloudbase/js-sdk');
      const cloudbase = (mod as any).default ?? mod;
      const app = cloudbase.init({ env: ENV_ID });
      return app;
    } catch (err) {
      console.warn('[cloudbase] SDK 初始化失败，已降级为本地模式：', err);
      appPromise = null; // 允许下次重试
      return null;
    }
  })();

  return appPromise;
}

/** 获取 auth 实例；不可用时返回 null */
export async function getAuth(): Promise<any | null> {
  const app = await getCloudbaseApp();
  if (!app) return null;
  try {
    return app.auth({ persistence: 'local' });
  } catch (err) {
    console.warn('[cloudbase] 获取 auth 失败：', err);
    return null;
  }
}

/** 获取数据库实例；不可用时返回 null */
export async function getDB(): Promise<any | null> {
  const app = await getCloudbaseApp();
  if (!app) return null;
  try {
    return app.database();
  } catch (err) {
    console.warn('[cloudbase] 获取 database 失败：', err);
    return null;
  }
}

// ---- 登录态（内存 + 事件广播，避免到处引 SDK）----

export interface AuthUser {
  uid: string;
  email: string;
}

const AUTH_EVENT = 'tt-auth-change';
const AUTH_READY_EVENT = 'tt-auth-ready';
let cachedUser: AuthUser | null = null;
let authReady = false;

export function getCachedUser(): AuthUser | null {
  return cachedUser;
}

export function setCachedUser(user: AuthUser | null) {
  cachedUser = user;
  authReady = true;
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(AUTH_EVENT));
    window.dispatchEvent(new CustomEvent(AUTH_READY_EVENT));
  }
}

/** 登录态是否已检查完（未登录也算检查完），供评论区决定是否发请求 */
export function isAuthReady(): boolean {
  return authReady;
}

export function useAuthReady(): boolean {
  const [ready, setReady] = useState(authReady);
  useEffect(() => {
    setReady(authReady);
    const onReady = () => setReady(true);
    window.addEventListener(AUTH_READY_EVENT, onReady);
    return () => window.removeEventListener(AUTH_READY_EVENT, onReady);
  }, []);
  return ready;
}

/** 从 ILoginState / auth 实例里尽力解析出用户信息 */
export function normalizeUser(input: any): AuthUser | null {
  if (!input) return null;
  const u = input.user ?? input;
  const uid = u?.uid ?? u?.user_id ?? u?._id ?? u?.sub;
  const email = u?.email ?? u?.user_metadata?.email ?? u?.email_address;
  if (!uid && !email) return null;
  return { uid: String(uid ?? email), email: String(email ?? '') };
}

/** 订阅登录态变化，返回当前用户（SSR 阶段恒为 null，避免 hydration mismatch） */
export function useAuthUser(): AuthUser | null {
  const [user, setUser] = useState<AuthUser | null>(null);
  useEffect(() => {
    setUser(cachedUser);
    const onChange = () => setUser(cachedUser);
    window.addEventListener(AUTH_EVENT, onChange);
    return () => window.removeEventListener(AUTH_EVENT, onChange);
  }, []);
  return user;
}

/** 主动刷新一次登录态（页面加载时调用，恢复持久化会话） */
export async function refreshAuthUser(): Promise<AuthUser | null> {
  if (typeof window === 'undefined' || !isCloudBaseConfigured()) {
    authReady = true;
    if (typeof window !== 'undefined') window.dispatchEvent(new CustomEvent(AUTH_READY_EVENT));
    return null;
  }
  try {
    const auth = await getAuth();
    if (!auth) return null;
    const state = await auth.getLoginState();
    const user = normalizeUser(state);
    setCachedUser(user);
    return user;
  } catch {
    setCachedUser(null);
    return null;
  }
}
