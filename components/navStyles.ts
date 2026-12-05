// components/navStyles.ts —— Header / Footer 导航入口的唯一样式来源
//
// 为什么抽出来：改版前「我的行程」是实心釉蓝胶囊、FAQ 是描边胶囊、
// 使用指南是独立 28px 圆形图标按钮、页脚又是 12px 文字 + emoji，
// 四处各写一套 class，尺寸/字号/颜色/对齐全对不上。
//
// 现在只有两套形态，Header 与 Footer 各用一套，新增入口直接复用：
//   · NAV_PILL_SOLID / NAV_PILL_OUTLINE —— Header 的胶囊入口
//   · FOOTER_LINK                        —— 页脚的一排文字链接
//
// ── 断点是怎么定下来的（17 语种实测 scrollWidth，别凭感觉改成 sm）────────
// Header 一行要塞下「品牌 186px + 5 个胶囊 + 登录 + 语言切换」：
//   · 5 个文字胶囊最窄 en(509px)，最长 vi(656px)、ms(637px)、ru(605px)；
//   · 1024 视口可用 992px：vi = 656 + 186 + 图标登录 34 + 地球 44 ≈ 936 → 放得下；
//   · 但登录按钮若同时带文字（+64px），vi 溢出 30px、ms 溢出 11px。
// 所以断点分两档，规则简单可预期：
//   lg(1024) 起 → 5 个导航胶囊显示文字（桌面端看到完整文字组合的底线）
//   xl(1280) 起 → 登录按钮与语言切换器也显示文字（1280 下 vi 整行 ≈ 1090px，余量足）
// 低于 lg 改用移动端结构（2026-11 重构）：Header 只留一级入口「我的行程」一个图标胶囊，
// 其余 4 个入口全部收进 components/MobileNav 的汉堡抽屉——实测 390px 下
// 「品牌 122 + 搜索 33 + 5 个图标胶囊 138 + 登录头像 70 + 语言 48」已经 411px，
// 光靠压图标放不下，语言切换器还是会被顶出屏幕。
// 1024~1279 文字胶囊全部显示，若长语种（vi/ms）仍超宽，nav 自身横向可滚（no-scrollbar）。

/** 胶囊公共骨架：图标与文字垂直居中、圆角、键盘焦点环 */
const PILL_BASE =
  'flex shrink-0 items-center gap-1.5 rounded-full text-xs transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-glaze/30';

/** 次级入口（FAQ / 排行榜 / 个人中心 / 使用指南）：描边胶囊 */
export const NAV_PILL_OUTLINE = `${PILL_BASE} border border-gray-300 px-1 py-1 font-medium text-gray-600 hover:border-glaze hover:text-glaze sm:px-2 sm:py-1.5 lg:px-2.5`;

/** 一级入口（我的行程）：釉蓝实心，和次级入口拉开主次。
 *  必须保留 1px 透明边框——描边胶囊的 1px border 会让它比实心胶囊高 2px，
 *  同排高度不齐一眼就能看出来（实测 28 vs 30）。 */
export const NAV_PILL_SOLID = `${PILL_BASE} border border-transparent bg-glaze px-1 py-1 font-semibold text-white shadow-[0_2px_8px_rgba(43,91,132,0.28)] hover:bg-glaze-dark sm:px-2 sm:py-1.5 lg:px-2.5`;

/** 胶囊内文字：< lg 只留图标（节省横向空间），lg 起显示完整文字 */
export const NAV_PILL_LABEL = 'hidden whitespace-nowrap lg:inline';

/** 页脚链接：一排、同字号同色，hover 转釉蓝 */
export const FOOTER_LINK =
  'inline-flex items-center gap-1.5 whitespace-nowrap rounded-full text-sm text-gray-500 transition hover:text-glaze focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-glaze/30';

/** 胶囊 / 页脚内图标尺寸（18px 会顶高行高，16px 与 text-xs、text-sm 都协调） */
export const NAV_ICON = 'h-4 w-4 shrink-0';
