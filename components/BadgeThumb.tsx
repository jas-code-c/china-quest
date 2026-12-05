// components/BadgeThumb.tsx —— 城市勋章缩略图（橱窗 / 卡片角标 / 拦截弹窗共用）
//
// 三档视觉：
//   locked   = 灰色未解锁（打卡 0 条）
//   explored = 彩色但无微光（打卡 ≥1 条，基础解锁）
//   mastered = 烫金 + 呼吸微光（100% 全收集）
// 直接复用 data/city-badge-icons 的 path，和 Canvas 生成的是同一套素材。

import { badgeIconOf, iconBox, normalizePath } from '@/data/city-badge-icons';

export type BadgeThumbTier = 'locked' | 'explored' | 'mastered';

export default function BadgeThumb({
  cityId,
  tier = 'locked',
  /** 兼容旧调用：true 等价于 mastered */
  unlocked,
  className = ''
}: {
  cityId: string;
  tier?: BadgeThumbTier;
  unlocked?: boolean;
  className?: string;
}) {
  const level: BadgeThumbTier = unlocked ? 'mastered' : tier;
  const isLocked = level === 'locked';
  const isMastered = level === 'mastered';

  const icon = badgeIconOf(cityId);
  const box = iconBox(icon);
  const paths = icon.body.map(normalizePath);
  const shadePaths = (icon.shade || []).map(normalizePath);
  const cutPaths = (icon.cut || []).map(normalizePath);
  const gid = `bt-${cityId}-${level}`.replace(/[^a-zA-Z0-9_-]/g, '');
  const shadeGid = `bts-${cityId}-${level}`.replace(/[^a-zA-Z0-9_-]/g, '');
  // 线描素材（weight>0）：补一圈同色描边，避免 40px 缩略图里细线糊掉
  const weight = Number(icon.weight) || 0;
  const strokeW = weight ? (weight * Math.max(box.w, box.h)) / 268 : undefined;

  // 素材下半被截断（如黔东南银饰）：只画上半 + 垂直镜像补下半，避免下半缺失。
  const axis = Number(icon.mirrorAxis ?? box.y + box.h / 2);
  const mirrorId = `btm-${cityId}`.replace(/[^a-zA-Z0-9_-]/g, '');
  const topClipId = `${mirrorId}-top`;
  const botClipId = `${mirrorId}-bot`;
  /** 同一批 path 画一遍（mirrorTop 时画两遍：上半原位 + 下半镜像） */
  const glyph = (list: { d: string; rule: 'nonzero' | 'evenodd' }[], prefix: string) => (
    <>
      {icon.mirrorTop ? (
        <>
          <g clipPath={`url(#${topClipId})`}>
            {list.map((p, i) => (
              <path key={`${prefix}-t-${i}`} d={p.d} fillRule={p.rule} />
            ))}
          </g>
          <g clipPath={`url(#${botClipId})`} transform={`translate(0 ${2 * axis}) scale(1 -1)`}>
            {list.map((p, i) => (
              <path key={`${prefix}-b-${i}`} d={p.d} fillRule={p.rule} />
            ))}
          </g>
        </>
      ) : (
        list.map((p, i) => (
          <path key={`${prefix}-${i}`} d={p.d} fillRule={p.rule} />
        ))
      )}
    </>
  );

  return (
    <span className={className}>
      <svg viewBox={box.viewBox} className="h-full w-full" aria-hidden="true" focusable="false">
        {icon.mirrorTop ? (
          <defs>
            <clipPath id={topClipId}>
              <rect x={box.x} y={box.y} width={box.w} height={Math.max(0, axis - box.y)} />
            </clipPath>
            <clipPath id={botClipId}>
              <rect x={box.x} y={axis} width={box.w} height={Math.max(0, box.y + box.h - axis)} />
            </clipPath>
          </defs>
        ) : null}
        {!isLocked ? (
          <defs>
            <linearGradient id={gid} x1="0" y1={box.y} x2="0" y2={box.y + box.h} gradientUnits="userSpaceOnUse">
              {isMastered ? (
                <>
                  <stop offset="0%" stopColor="#FFF2CC" />
                  <stop offset="45%" stopColor="#E9C97F" />
                  <stop offset="100%" stopColor="#B0812F" />
                </>
              ) : (
                <>
                  <stop offset="0%" stopColor="#E9D9B4" />
                  <stop offset="50%" stopColor="#C6A768" />
                  <stop offset="100%" stopColor="#987746" />
                </>
              )}
            </linearGradient>
            {shadePaths.length ? (
              <linearGradient id={shadeGid} x1="0" y1={box.y} x2="0" y2={box.y + box.h} gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#C9962F" />
                <stop offset="45%" stopColor="#9A6E22" />
                <stop offset="80%" stopColor="#805618" />
                <stop offset="100%" stopColor="#A97A27" />
              </linearGradient>
            ) : null}
          </defs>
        ) : null}
        <g
          fill={isLocked ? '#B7B3AC' : `url(#${gid})`}
          opacity={isLocked ? 0.9 : 1}
          stroke={weight ? (isLocked ? '#B7B3AC' : `url(#${gid})`) : undefined}
          strokeWidth={strokeW}
          strokeLinejoin="round"
          strokeLinecap="round"
        >
          {glyph(paths, 'body')}
        </g>
        {shadePaths.length ? (
          <g fill={isLocked ? '#9E9A93' : `url(#${shadeGid})`} opacity={isLocked ? 0.9 : 1}>
            {glyph(shadePaths, 'shade')}
          </g>
        ) : null}
        {cutPaths.length ? (
          <g fill={isLocked ? '#E7E3DA' : isMastered ? '#102733' : '#1B333F'}>
            {glyph(cutPaths, 'cut')}
          </g>
        ) : null}
      </svg>
    </span>
  );
}
