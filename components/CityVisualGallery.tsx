'use client';

import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { useTranslations } from 'next-intl';
import ModalCloseButton from '@/components/ModalCloseButton';

export type CityGalleryItem = {
  src: string;
  labelKey: 'pref_nature' | 'pref_food' | 'pref_culture';
};

/**
 * 城市详情页静态三联画：固定 3 张竖图，无轮播/无滑动组件。
 * 桌面 3 列、移动 1 列；三张不全时整块不渲染（由调用方先过滤）。
 */
export default function CityVisualGallery({
  images,
  city
}: {
  images?: CityGalleryItem[];
  city: string;
}) {
  const t = useTranslations();
  const [active, setActive] = useState<number | null>(null);

  // 三张齐全才展示，避免半截画廊破坏首屏节奏
  const items = images && images.length === 3 ? images : [];

  useEffect(() => {
    if (active === null) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setActive(null);
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', onKey);
    };
  }, [active]);

  if (!items.length) return null;

  const activeItem = active !== null ? items[active] : null;

  return (
    <>
      <section aria-label="City Visual Gallery" data-city-gallery className="mb-8">
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          {items.map((item, index) => {
            const label = t(item.labelKey);
            return (
              <button
                key={item.src}
                type="button"
                onClick={() => setActive(index)}
                aria-label={`${label}: ${city}`}
                className="group relative block w-full overflow-hidden rounded-xl bg-[#F7F1E5] text-left shadow-[0_8px_24px_rgba(24,56,77,0.10)] ring-1 ring-black/5 transition duration-300 hover:-translate-y-0.5 hover:shadow-[0_14px_34px_rgba(24,56,77,0.18)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-glaze/60"
              >
                <div className="aspect-[2/3] overflow-hidden rounded-xl">
                  <img
                    src={item.src}
                    alt={`${label} in ${city}`}
                    loading="lazy"
                    decoding="async"
                    className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
                  />
                </div>
                <span className="absolute start-3 top-3 inline-flex items-center rounded-full bg-white/90 px-2.5 py-1 text-[10px] font-extrabold uppercase leading-none tracking-[0.16em] text-[#2B5B84] shadow-sm ring-1 ring-black/5 backdrop-blur-md">
                  {label}
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {activeItem
        ? createPortal(
            <div
              role="dialog"
              aria-modal="true"
              aria-label={`${t(activeItem.labelKey)}: ${city}`}
              className="fixed inset-0 z-[1700] flex items-center justify-center p-4 backdrop-blur-md sm:p-8"
              style={{ backgroundColor: 'rgba(7, 26, 37, 0.94)' }}
              onClick={() => setActive(null)}
            >
              <div className="relative max-h-full max-w-full" onClick={(e) => e.stopPropagation()}>
                <img
                  src={activeItem.src}
                  alt={`${t(activeItem.labelKey)} in ${city}`}
                  className="block max-h-[90dvh] max-w-[92vw] rounded-2xl object-contain shadow-2xl ring-1 ring-white/15"
                />
                <ModalCloseButton
                  onClose={() => setActive(null)}
                  onDark
                  className="absolute end-3 top-3"
                />
              </div>
            </div>,
            document.body
          )
        : null}
    </>
  );
}
