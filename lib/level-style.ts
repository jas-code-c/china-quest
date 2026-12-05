// lib/level-style.ts —— Web 端成就系统的视觉映射（与 lib/level.ts 的 5 档一一对应）
//
// 等级顺序沿用小程序：木 → 石 → 银 → 玉 → 金。
// 每档独立色板 + 独立 SVG 线稿，避免「只是换个颜色」的廉价感。
// 这里只放视觉常量，文案仍走 next-intl 的 level_badge_1..5。

export type BadgeGlyph = 'leaf' | 'mountain' | 'shield' | 'jade' | 'crown';

export interface LevelStyle {
  /** 1..5，对应 getOverallLevel().index + 1 */
  tier: number;
  /** 主色（徽章描边 / 进度条） */
  color: string;
  /** 浅色填充 */
  soft: string;
  /** 光晕色 */
  glow: string;
  /** 材质名（仅用于开发辨识，不直接展示，避免多语种负担） */
  material: string;
  glyph: BadgeGlyph;
}

export const LEVEL_STYLES: LevelStyle[] = [
  { tier: 1, color: '#4E7C5A', soft: '#E7F1E8', glow: 'rgba(78,124,90,0.30)', material: 'Wood', glyph: 'leaf' },
  { tier: 2, color: '#6B7A86', soft: '#ECF0F2', glow: 'rgba(107,122,134,0.30)', material: 'Stone', glyph: 'mountain' },
  { tier: 3, color: '#8C9AA8', soft: '#F1F4F7', glow: 'rgba(140,154,168,0.34)', material: 'Silver', glyph: 'shield' },
  { tier: 4, color: '#2E9E86', soft: '#E4F5F0', glow: 'rgba(46,158,134,0.34)', material: 'Jade', glyph: 'jade' },
  { tier: 5, color: '#C79B37', soft: '#FAF1DC', glow: 'rgba(199,155,55,0.42)', material: 'Gold', glyph: 'crown' }
];

export function levelStyle(tier: number): LevelStyle {
  return LEVEL_STYLES[Math.max(0, Math.min(LEVEL_STYLES.length - 1, (tier || 1) - 1))];
}
