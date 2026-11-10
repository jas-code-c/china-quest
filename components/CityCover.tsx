'use client';

import Image from 'next/image';
import { useState } from 'react';
import { coverOf } from '@/lib/city-images';
import type { Route } from './types';

/**
 * 城市封面（Airbnb 风卡片顶部）
 * - 优先渲染 Unsplash 风景图（next/image，由 next.config 的 remotePatterns 放行）
 * - onError / 无图 → 退到按区域的 CSS 渐变，图中只留城市首字，绝无红屏或空白
 * - 图上一层黑色半透明渐变，保证底部白色文字始终可读
 */
export default function CityCover({
  route
}: {
  route: Pick<Route, 'cityId' | 'region' | 'city' | 'daysText'>;
}) {
  const { photo, gradient } = coverOf(route);
  const [failed, setFailed] = useState(false);
  const showPhoto = !!photo && !failed;
  // Unsplash 走 next/image 服务端优化；Wikimedia 对优化器请求返回 500（直连正常），故设为 unoptimized 直连
  const optimize = !!photo && photo.indexOf('images.unsplash.com') >= 0;

  return (
    <div
      className="relative h-[200px] w-full overflow-hidden"
      style={{ backgroundImage: gradient }}
    >
      {showPhoto && photo && (
        <Image
          src={photo}
          alt={route.city}
          fill
          unoptimized={!optimize}
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
          className="object-cover transition-transform duration-500 ease-out group-hover:scale-110"
          onError={() => setFailed(true)}
        />
      )}

      {/* 黑色半透明渐变遮罩：上淡下浓，压住图片保证文字可读 */}
      <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/20 to-transparent" />

      {/* 城市名 + 天数：白色粗体压在图片底部 */}
      <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-2 p-4">
        <div className="min-w-0">
          <div className="truncate text-xl font-extrabold leading-tight text-white drop-shadow-md">
            {route.city}
          </div>
          <div className="mt-0.5 text-sm font-medium text-white/85">{route.daysText}</div>
        </div>
        {!showPhoto && (
          <span className="shrink-0 text-3xl font-black text-white/30">{route.city.slice(0, 1)}</span>
        )}
      </div>
    </div>
  );
}
