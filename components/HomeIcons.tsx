// components/HomeIcons.tsx —— 首页用的线性图标（统一走 lucide-react）
//
// 为什么不用彩色 Emoji：🌍 / 🏆 / 🔍 由各平台自带字体渲染，颜色、笔触、基线都不受控，
// 在釉蓝 + 宣纸的中式视觉里非常跳，且无法跟随 `text-*` 变色。
//
// 这里与 `NavIcons.tsx`（Header / Footer 唯一图标来源）保持同源：
//   同一套 lucide 图形、同样 strokeWidth=1.8、同样 h-4 w-4 默认尺寸，
//   颜色一律 `currentColor`，由外层 `text-stone-400` / `text-glaze` 控制。
import { Compass, Footprints, Search } from 'lucide-react';

type IconProps = {
  /** 类名控制尺寸与颜色，默认 16px */
  className?: string;
};

const DEFAULT_SIZE = 'h-4 w-4';

/** 探索与计划：指南针（呼应品牌「司南」） */
export function ExploreIcon({ className = DEFAULT_SIZE }: IconProps) {
  return <Compass className={className} strokeWidth={1.8} aria-hidden="true" />;
}

/** 足迹与打卡：脚印（呼应 Footprints & Stamps） */
export function StampsIcon({ className = DEFAULT_SIZE }: IconProps) {
  return <Footprints className={className} strokeWidth={1.8} aria-hidden="true" />;
}

/** 搜索框：放大镜（替掉原来的 🔍 Emoji） */
export function SearchIcon({ className = DEFAULT_SIZE }: IconProps) {
  return <Search className={className} strokeWidth={1.8} aria-hidden="true" />;
}
