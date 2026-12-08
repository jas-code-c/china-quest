// lib/affiliate-go.ts —— 客户端唯一可见的联盟入口构造器
// 真实联盟域名只存在于服务端 lib/affiliates.ts，不得在客户端 import。

export type AffiliateTarget = 'hotel' | 'flight' | 'train' | 'tripTours' | 'klook' | 'welcome';

/** 生成站内跳转地址；真实 URL 由 /api/go 在服务端拼装后 302 */
export function goHref(
  target: AffiliateTarget,
  item: string,
  from?: string
): string {
  const params = new URLSearchParams({ target, item: String(item || '') });
  if (from) params.set('from', String(from));
  return `/api/go?${params.toString()}`;
}
