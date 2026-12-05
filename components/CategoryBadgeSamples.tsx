'use client';

// components/CategoryBadgeSamples.tsx —— /check-in-challenge 落地页的「类别成就勋章」示例
//
// 与 Profile「类别荣誉册」同一套素材：缩略图直接调 lib/poster.ts 的 renderCategoryBadge，
// 页面看到的就是用户解锁后下载到的样子。三张固定示例：
//   美食 Gold(3★) / 景点 Silver(2★) / 文化 Bronze(1★)
//
// 文案全部由服务端 pick 后作为 props 下发：客户端绝不 import utils/i18n（17 份词库会进 bundle）。

import { useEffect, useState } from 'react';
import { canvasToBlob, renderCategoryBadge } from '@/lib/poster';
import type { Dim } from '@/lib/level';
import type { CategoryTier } from '@/data/category-badge-tiers';

type Sample = {
  dim: Dim;
  tier: CategoryTier;
  name: string;
  tierLabel: string;
  stars: number;
  color: string;
};

/** 单个勋章缩略图：Canvas 现渲 → objectURL；卸载回收，渲染失败留骨架不阻塞 */
function SampleMedal({ dim, tier }: { dim: Dim; tier: CategoryTier }) {
  const [url, setUrl] = useState('');

  useEffect(() => {
    let alive = true;
    let objectUrl = '';
    void (async () => {
      try {
        const c = await renderCategoryBadge(dim, tier);
        const blob = await canvasToBlob(c);
        if (!alive) return;
        if (blob) {
          objectUrl = URL.createObjectURL(blob);
          setUrl(objectUrl);
        } else {
          setUrl(c.toDataURL('image/png'));
        }
      } catch {
        /* 渲染失败保持骨架 */
      }
    })();
    return () => {
      alive = false;
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [dim, tier]);

  if (!url) {
    return <span className="block aspect-square w-full animate-pulse rounded-full bg-[#E7DFCE]" />;
  }
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={url} alt="" aria-hidden="true" className="block aspect-square w-full rounded-full object-cover" />;
}

export default function CategoryBadgeSamples({
  title,
  subtitle,
  note,
  foodName,
  attractionName,
  cultureName,
  gold,
  silver,
  bronze,
  badge
}: {
  title: string;
  subtitle: string;
  note: string;
  foodName: string;
  attractionName: string;
  cultureName: string;
  gold: string;
  silver: string;
  bronze: string;
  badge: string;
}) {
  const samples: Sample[] = [
    { dim: 'food', tier: 'gold', name: foodName, tierLabel: gold, stars: 3, color: '#D97736' },
    { dim: 'attractions', tier: 'silver', name: attractionName, tierLabel: silver, stars: 2, color: '#2B5B84' },
    { dim: 'culture', tier: 'bronze', name: cultureName, tierLabel: bronze, stars: 1, color: '#7B5E9B' }
  ];

  return (
    <section className="mt-16 border-t border-[#E7DFCE] pt-12">
      <div className="mx-auto max-w-2xl text-center">
        <h2 className="text-2xl font-bold text-ink">{title}</h2>
        <p className="mt-2 text-[13.5px] leading-relaxed text-gray-500">{subtitle}</p>
      </div>

      <div className="mt-7 grid gap-4 sm:grid-cols-3">
        {samples.map((s) => (
          <figure
            key={s.dim}
            className="relative overflow-hidden rounded-2xl border border-[#E7DFCE] bg-[#FBF8F0] p-5 text-center shadow-sm"
          >
            <div
              className="relative mx-auto flex h-32 w-32 items-center justify-center rounded-full"
              style={{
                background: 'radial-gradient(circle at 50% 32%, #1B3B4E 0%, #102733 62%, #091722 100%)',
                boxShadow: 'inset 0 0 0 3px #C79A45, inset 0 0 0 6px #0D1B24, 0 8px 18px rgba(11,31,46,0.28)'
              }}
            >
              <span
                aria-hidden="true"
                className="absolute inset-[10px] rounded-full border border-[#D4A843]/35"
              />
              <span className="block w-[76%]">
                <SampleMedal dim={s.dim} tier={s.tier} />
              </span>
            </div>
            <figcaption className="relative mt-4">
              <span className="block text-[10px] font-semibold uppercase tracking-[0.2em] text-gray-400">
                CHINA QUEST · {badge}
              </span>
              <span className="mt-1 block text-base font-bold text-ink">{s.name}</span>
              <span className="mt-0.5 block text-[11.5px] font-semibold" style={{ color: s.color }}>
                {s.tierLabel} · {'★'.repeat(s.stars)}
              </span>
            </figcaption>
          </figure>
        ))}
      </div>

      <p className="mx-auto mt-4 max-w-2xl text-center text-[11.5px] leading-relaxed text-gray-400">
        {note}
      </p>
    </section>
  );
}
