'use client';

// lib/toast.ts —— 极简全局提示：事件驱动，任何组件都能触发，由 <ToastHost /> 统一渲染。
//
// 为什么不用状态库：提示是「一次性事件」，放进 Context 会让整棵树重渲染；
// 用 CustomEvent + 单点渲染，调用方零成本。

export interface ToastAction {
  label: string;
  /** 站内绝对路径（含语种前缀），例如 /zh/my-trip?trip=trip_xxx */
  href?: string;
  /** 不跳转、改为派发全局事件（如 tt-open-signin） */
  event?: string;
}

export interface ToastDetail {
  id: number;
  message: string;
  /** 毫秒，默认 4200；带 action 时会被拉长到至少 7s，给用户点按钮的时间 */
  duration?: number;
  action?: ToastAction;
}

const EVENT = 'tt-toast';
let seq = 0;

export function showToast(message: string, duration = 4200, action?: ToastAction) {
  if (typeof window === 'undefined' || !message) return;
  const detail: ToastDetail = {
    id: ++seq,
    message,
    duration: action ? Math.max(duration, 7000) : duration,
    ...(action ? { action } : {})
  };
  window.dispatchEvent(new CustomEvent<ToastDetail>(EVENT, { detail }));
}

export const TOAST_EVENT = EVENT;
