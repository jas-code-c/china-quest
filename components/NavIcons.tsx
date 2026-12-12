// components/NavIcons.tsx —— 全站导航图标（唯一来源）
//
// 为什么要单独抽一份：Header 与 Footer 的入口图标必须「同款同尺寸」。
// 改版前 Header 是手写 SVG、排行榜是 🏆 emoji、页脚又混着 🧭/❓/✈️ emoji，
// 三套图标放在一起正是「风格不统一」的根因。
//
// 现在统一走 `lucide-react`（ISC License, https://lucide.dev），
// 与 LanguageSwitcher 里已用的 Globe / Check / ChevronDown 同源：
//   Compass（使用指南） / CircleHelp（常见问题） / Trophy（排行榜）
//   Send（我的行程） / User（个人中心）
// 尺寸由 className 控制，颜色继承父级 currentColor，描边统一 1.8 / 1.7。
import { CircleHelp, Compass, Send, Trophy, User, Waypoints } from 'lucide-react';

type IconProps = {
  /** 类名控制尺寸，默认 16px（h-4 w-4），与 text-xs 胶囊高度相称 */
  className?: string;
};

const DEFAULT_SIZE = 'h-4 w-4';

/** 使用指南 / 品牌罗盘同源图形 */
export function CompassIcon({ className = DEFAULT_SIZE }: IconProps) {
  return <Compass className={className} strokeWidth={1.8} aria-hidden="true" />;
}

/** 多城串联：路标节点，与 Compass 区分 */
export function MultiCityIcon({ className = DEFAULT_SIZE }: IconProps) {
  return <Waypoints className={className} strokeWidth={1.8} aria-hidden="true" />;
}

/** 常见问题：问号外圈，与罗盘外圆明显区分 */
export function HelpIcon({ className = DEFAULT_SIZE }: IconProps) {
  return <CircleHelp className={className} strokeWidth={1.7} aria-hidden="true" />;
}

/** 城市排行榜（替掉原来的 🏆 emoji） */
export function TrophyIcon({ className = DEFAULT_SIZE }: IconProps) {
  return <Trophy className={className} strokeWidth={1.7} aria-hidden="true" />;
}

/** 我的行程：纸飞机 */
export function SendIcon({ className = DEFAULT_SIZE }: IconProps) {
  return <Send className={className} strokeWidth={1.8} aria-hidden="true" />;
}

/** 个人中心 */
export function UserIcon({ className = DEFAULT_SIZE }: IconProps) {
  return <User className={className} strokeWidth={1.7} aria-hidden="true" />;
}
