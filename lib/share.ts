// lib/share.ts —— 分享意图 URL（不依赖任何第三方 SDK）
//
// 只用官方 web intent，两个函数各 1 行：
//   · X / Twitter：text + url
//   · Facebook：只吃 url（缩略图与标题走页面自己的 OG 标签），可选 quote
// 这样不需要为两个链接引入 40KB 的分享组件库，也不会被第三方脚本拖慢首屏。

export function xIntent(text: string, url: string): string {
  return `https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}&url=${encodeURIComponent(url)}`;
}

export function facebookIntent(url: string, quote?: string): string {
  const base = `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`;
  return quote ? `${base}&quote=${encodeURIComponent(quote)}` : base;
}
