'use client';

// components/RouteCityPhoto.tsx —— 详情页标题区的「城市实景」小图（紧凑副视觉）
//
// 复用首页 CityCover 的同款数据源 lib/city-images（Wikimedia 地标首图）。
// 仅桌面显示（hidden sm:block）：w-32 h-20 横长方形，rounded-2xl，压一层极淡暗色渐变。
// Wikimedia 图必须 unoptimized 直连（next/image 优化器对其返回 500）；
// 加载失败回退区域渐变 + 城市首字，绝无红屏/破图。

import Image from 'next/image';
import { useState } from 'react';
import { gradientOf, proxiedImageOf } from '@/lib/city-images';

export default function RouteCityPhoto({
  cityId,
  cityName,
  region
}: {
  cityId: string;
  cityName: string;
  region?: string;
}) {
  const [failed, setFailed] = useState(false);
  const photo = proxiedImageOf(cityId);
  const gradient = gradientOf(cityId, region);
  const showPhoto = !!photo && !failed;

  return (
    <div
      className="relative hidden h-20 w-32 shrink-0 overflow-hidden rounded-2xl ring-1 ring-black/5 sm:block"
      style={{ backgroundImage: gradient }}
      aria-hidden="true"
    >
      {showPhoto && photo ? (
        <Image
          src={photo}
          alt=""
          fill
          unoptimized
          sizes="128px"
          loading="lazy"
          className="object-cover"
          onError={() => setFailed(true)}
        />
      ) : null}
      {/* 极淡暗色渐变：让小图质感更沉稳，不抢文字 */}
      <div className="absolute inset-0 bg-gradient-to-t from-black/25 to-transparent" />
      {!showPhoto ? (
        <span className="absolute inset-0 flex items-center justify-center text-2xl font-black text-white/40">
          {cityName.slice(0, 1)}
        </span>
      ) : null}
    </div>
  );
}
