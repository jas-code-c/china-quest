// lib/scroll.ts —— 只滚动「左栏内部」，不动整个页面
//
// 为什么不用 el.scrollIntoView()：
// 它会把**所有**可滚动祖先一起滚，包括 window。首页在 lg 下左栏是独立滚动容器，
// 但 body 因为下面还有 footer 仍然可滚；用 scrollIntoView 会顺带把整页拉下去
// （地图点个城市，页脚突然出现，体验极差）。

export function scrollIntoCenter(el: HTMLElement | null, behavior: ScrollBehavior = 'smooth') {
  if (!el || typeof window === 'undefined') return;

  const box = el.closest('section') as HTMLElement | null;
  const scrollable = !!box && box.scrollHeight > box.clientHeight + 4;

  if (!scrollable || !box) {
    // 移动端：section 不滚动，交给页面正常滚动
    el.scrollIntoView({ block: 'center', behavior });
    return;
  }

  const boxRect = box.getBoundingClientRect();
  const elRect = el.getBoundingClientRect();
  const delta = elRect.top - boxRect.top - (box.clientHeight - elRect.height) / 2;
  box.scrollTo({ top: box.scrollTop + delta, behavior });
}
