'use client';

import { useEffect, useRef, useState } from 'react';
import type { BadgeThumbTier } from './BadgeThumb';

/**
 * 城市专属徽章：只加载预导出的静态 SVG（真实地标 path 在 public/badges），
 * 不把巨型 path 内联进首页 HTML。加载期间显示骨架，只有 cityId 匹配失败时才用通用兜底。
 */
export default function BadgeSvg({
  cityId,
  tier = 'locked',
  className = '',
  eager = false
}: {
  cityId: string;
  tier?: BadgeThumbTier;
  className?: string;
  eager?: boolean;
}) {
  const safeId = String(cityId || '').replace(/[^a-zA-Z0-9_-]/g, '');
  // 路线数据里北京用 bj，徽章素材库用 beijing；其余 109 城 ID 完全一致
  const badgeId = safeId === 'bj' ? 'beijing' : safeId;
  const main = `/badges/${badgeId || '__generic__'}-${tier}.svg`;
  const fallback = `/badges/__generic__-${tier}.svg`;
  const imgRef = useRef<HTMLImageElement>(null);
  const [src, setSrc] = useState(main);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    setSrc(main);
    setReady(false);
  }, [main]);

  // SSR/缓存命中时图片可能在 React 挂载前就 complete，onLoad 不会触发
  useEffect(() => {
    if (imgRef.current?.complete && imgRef.current.naturalWidth > 0) setReady(true);
  }, [src]);

  return (
    <span className={'relative block overflow-hidden ' + className}>
      {!ready ? (
        <span
          aria-hidden="true"
          className="absolute inset-1 animate-pulse rounded-full bg-white/10"
        />
      ) : null}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        ref={imgRef}
        src={src}
        alt=""
        aria-hidden="true"
        loading={eager ? 'eager' : 'lazy'}
        decoding="async"
        onLoad={() => setReady(true)}
        onError={() => {
          if (src !== fallback) setSrc(fallback);
          else setReady(true);
        }}
        className={'relative h-full w-full object-contain transition-opacity duration-200 ' + (ready ? 'opacity-100' : 'opacity-0')}
      />
    </span>
  );
}
