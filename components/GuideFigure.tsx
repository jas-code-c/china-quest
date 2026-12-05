'use client';

// components/GuideFigure.tsx —— 长页截图：点击放大 + 古铜金高亮框 + 放大镜插图
//
// 关键点：Lightbox 渲染的是「图片 + 全部高亮/徽标/气泡」的同一套图层，
// 不是裸 image.src —— 放大后仍能看清被圈出来的区域。

import { useEffect, useState } from 'react';
import Image from 'next/image';
import { createPortal } from 'react-dom';
import { X, ZoomIn } from 'lucide-react';
import { useTranslations } from 'next-intl';

export interface GuideHotspot {
  n: number;
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface GuideInset {
  src: string;
  alt: string;
  x: number;
  y: number;
  w: number;
  n: number;
  width?: number;
  height?: number;
}

export interface GuideTap {
  x: number;
  y: number;
}

type OpenState = { kind: 'main' } | { kind: 'inset'; inset: GuideInset };

function Overlay({
  hotspots,
  tap,
  tapLabel,
  lightbox
}: {
  hotspots: GuideHotspot[];
  tap?: GuideTap;
  tapLabel: string;
  lightbox?: boolean;
}) {
  return (
    <div className={'pointer-events-none absolute inset-0 ' + (lightbox ? 'z-20' : 'z-20')} aria-hidden="true">
      {hotspots.map((h, i) => (
        <span
          key={`${h.n}-${i}`}
          className="tt-guide-hotspot"
          style={{ left: `${h.x}%`, top: `${h.y}%`, width: `${h.w}%`, height: `${h.h}%` }}
        >
          <span className="tt-guide-badge">{h.n}</span>
        </span>
      ))}
      {tap ? (
        <span className="tt-guide-tap" style={{ left: `${tap.x}%`, top: `${tap.y}%` }}>
          {tapLabel}
          <span className="tt-guide-tap-arrow" />
        </span>
      ) : null}
    </div>
  );
}

function FigureCanvas({
  src,
  alt,
  width,
  height,
  hotspots,
  insets,
  tap,
  tapLabel,
  zoomLabel,
  priority,
  lightbox,
  onOpen
}: {
  src: string;
  alt: string;
  width: number;
  height: number;
  hotspots: GuideHotspot[];
  insets: GuideInset[];
  tap?: GuideTap;
  tapLabel: string;
  zoomLabel: string;
  priority?: boolean;
  lightbox?: boolean;
  onOpen?: (state: OpenState) => void;
}) {
  return (
    <div
      className={
        lightbox
          ? 'tt-guide-lightbox relative inline-block max-h-[88vh] max-w-[92vw]'
          : 'relative'
      }
    >
      <Image
        src={src}
        alt={alt}
        width={width}
        height={height}
        priority={priority}
        sizes={lightbox ? '92vw' : '(max-width: 1024px) 100vw, 560px'}
        className={
          lightbox
            ? 'block h-auto max-h-[88vh] w-auto max-w-[92vw] rounded-xl object-contain shadow-2xl'
            : 'h-auto w-full'
        }
      />

      {!lightbox && onOpen ? (
        <button
          type="button"
          onClick={() => onOpen({ kind: 'main' })}
          aria-label={zoomLabel}
          className="absolute inset-0 z-10 cursor-zoom-in focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-glaze/50"
        />
      ) : null}

      <Overlay hotspots={hotspots} tap={tap} tapLabel={tapLabel} lightbox={lightbox} />

      {insets.map((ins) =>
        lightbox ? (
          <span
            key={ins.src}
            style={{ left: `${ins.x}%`, top: `${ins.y}%`, width: `${ins.w}%` }}
            className="absolute z-30 rounded-lg border-2 border-[#D4A843] bg-white shadow-[0_10px_30px_rgba(13,27,38,0.28)]"
          >
            <span className="block overflow-hidden rounded-md">
              <Image
                src={ins.src}
                alt={ins.alt}
                width={ins.width || 600}
                height={ins.height || 260}
                className="h-auto w-full"
              />
            </span>
            <span className="tt-guide-badge absolute -start-2 -top-2">{ins.n}</span>
          </span>
        ) : (
          <button
            key={ins.src}
            type="button"
            onClick={() => onOpen?.({ kind: 'inset', inset: ins })}
            style={{ left: `${ins.x}%`, top: `${ins.y}%`, width: `${ins.w}%` }}
            className="absolute z-30 rounded-lg border-2 border-[#D4A843] bg-white text-start shadow-[0_10px_30px_rgba(13,27,38,0.28)] transition hover:-translate-y-0.5 hover:shadow-[0_14px_36px_rgba(13,27,38,0.34)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-glaze/50"
            aria-label={zoomLabel}
          >
            <span className="block overflow-hidden rounded-md">
              <Image
                src={ins.src}
                alt={ins.alt}
                width={ins.width || 600}
                height={ins.height || 260}
                className="h-auto w-full"
              />
            </span>
            <span className="tt-guide-badge absolute -start-2 -top-2">{ins.n}</span>
          </button>
        )
      )}

      {!lightbox ? (
        <span className="pointer-events-none absolute bottom-2 end-2 z-20 inline-flex items-center gap-1 rounded-full bg-black/55 px-2 py-1 text-[10px] font-medium text-white">
          <ZoomIn size={11} strokeWidth={2} aria-hidden="true" />
        </span>
      ) : null}
    </div>
  );
}

export default function GuideFigure({
  src,
  alt,
  width = 1440,
  height = 900,
  hotspots = [],
  insets = [],
  tap,
  priority = false
}: {
  src: string;
  alt: string;
  width?: number;
  height?: number;
  hotspots?: GuideHotspot[];
  insets?: GuideInset[];
  tap?: GuideTap;
  priority?: boolean;
}) {
  const t = useTranslations();
  const [open, setOpen] = useState<OpenState | null>(null);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(null);
    };
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener('keydown', onKey);
    };
  }, [open]);

  return (
    <>
      <figure className="overflow-hidden rounded-2xl bg-white shadow-xl ring-1 ring-black/[0.06]">
        <FigureCanvas
          src={src}
          alt={alt}
          width={width}
          height={height}
          hotspots={hotspots}
          insets={insets}
          tap={tap}
          tapLabel={t('hiw_tap_here')}
          zoomLabel={t('hiw_zoom')}
          priority={priority}
          onOpen={setOpen}
        />
      </figure>

      {open
        ? createPortal(
            <div
              className="fixed inset-0 z-[1700] flex items-center justify-center overflow-auto bg-[#07131d]/90 p-4 backdrop-blur-sm"
              role="dialog"
              aria-modal="true"
              aria-label={t('hiw_zoom')}
              onMouseDown={(e) => {
                if (e.target === e.currentTarget) setOpen(null);
              }}
            >
              <button
                type="button"
                onClick={() => setOpen(null)}
                aria-label={t('guide_close')}
                className="fixed end-4 top-4 z-10 flex h-10 w-10 items-center justify-center rounded-full bg-white/10 text-white transition hover:bg-white/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/60"
              >
                <X size={20} strokeWidth={2} aria-hidden="true" />
              </button>

              {open.kind === 'main' ? (
                <FigureCanvas
                  src={src}
                  alt={alt}
                  width={width}
                  height={height}
                  hotspots={hotspots}
                  insets={insets}
                  tap={tap}
                  tapLabel={t('hiw_tap_here')}
                  zoomLabel={t('hiw_zoom')}
                  lightbox
                />
              ) : (
                <div className="tt-guide-lightbox relative inline-block max-h-[88vh] max-w-[92vw]">
                  <Image
                    src={open.inset.src}
                    alt={open.inset.alt}
                    width={open.inset.width || 600}
                    height={open.inset.height || 260}
                    className="block h-auto max-h-[88vh] w-auto max-w-[92vw] rounded-xl object-contain shadow-2xl"
                  />
                  <span className="tt-guide-badge absolute -start-3 -top-3">{open.inset.n}</span>
                </div>
              )}
            </div>,
            document.body
          )
        : null}
    </>
  );
}
