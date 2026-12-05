'use client';

// components/LevelBadge.tsx —— Web 成就页的动态等级徽章
//
// 五档五套「材质 + 线稿」：木(叶) / 石(山) / 银(盾) / 玉(环) / 金(冠)。
// 背后一层 tt-halo 呼吸光晕；hover 时徽章轻微旋转，由父级 group 触发。

import { levelStyle, type BadgeGlyph } from '@/lib/level-style';

function Glyph({ kind, color }: { kind: BadgeGlyph; color: string }) {
  const common = { fill: 'none', stroke: color, strokeWidth: 2.1, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const };
  if (kind === 'leaf') {
    return (
      <g {...common}>
        <path d="M24 34c-8-2-12-8-11-16 8 0 14 3 16 10" />
        <path d="M24 34c1-8 5-13 12-16 1 8-3 14-12 16z" />
        <path d="M24 34v5" />
      </g>
    );
  }
  if (kind === 'mountain') {
    return (
      <g {...common}>
        <path d="M11 33l9-14 6 8 4-6 8 12z" />
        <path d="M17 24l3 4 3-3" />
      </g>
    );
  }
  if (kind === 'shield') {
    return (
      <g {...common}>
        <path d="M24 12l10 4v8c0 7-4 11-10 14-6-3-10-7-10-14v-8z" />
        <path d="M19 25l4 4 7-8" />
      </g>
    );
  }
  if (kind === 'jade') {
    return (
      <g {...common}>
        <circle cx="24" cy="24" r="10" />
        <circle cx="24" cy="24" r="4.5" />
        <path d="M24 14v4M34 24h-4M24 34v-4M14 24h4" />
      </g>
    );
  }
  return (
    <g {...common}>
      <path d="M13 32l-2-13 8 6 5-10 5 10 8-6-2 13z" />
      <path d="M13 32h22M17 36h14" />
      <circle cx="24" cy="26" r="1.6" fill={color} stroke="none" />
    </g>
  );
}

export default function LevelBadge({
  tier,
  size = 64,
  halo = false,
  className = ''
}: {
  tier: number;
  size?: number;
  halo?: boolean;
  className?: string;
}) {
  const s = levelStyle(tier);
  return (
    <span
      className={'relative inline-flex shrink-0 items-center justify-center ' + className}
      style={{ width: size, height: size }}
      aria-hidden="true"
    >
      {halo ? (
        <span
          className="tt-halo absolute inset-[-18%] rounded-full blur-xl"
          style={{ background: s.glow }}
        />
      ) : null}
      <svg
        viewBox="0 0 48 48"
        width={size}
        height={size}
        className="relative transition-transform duration-500 ease-out group-hover:rotate-12"
      >
        <defs>
          <radialGradient id={`lvl-face-${s.tier}`} cx="35%" cy="28%" r="80%">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="100%" stopColor={s.soft} />
          </radialGradient>
        </defs>
        <circle cx="24" cy="24" r="22" fill={`url(#lvl-face-${s.tier})`} stroke={s.color} strokeWidth="1.6" />
        <circle cx="24" cy="24" r="18.5" fill="none" stroke={s.color} strokeOpacity="0.35" strokeWidth="0.8" strokeDasharray="2 3" />
        <Glyph kind={s.glyph} color={s.color} />
        {/* 底部档位圆点：与材质线稿叠加，远看也能一眼数出等级 */}
        {Array.from({ length: 5 }).map((_, i) => (
          <circle
            key={i}
            cx={24 - 8 + i * 4}
            cy="41"
            r="1.1"
            fill={i < s.tier ? s.color : 'none'}
            stroke={s.color}
            strokeOpacity={i < s.tier ? 1 : 0.35}
          />
        ))}
      </svg>
    </span>
  );
}
