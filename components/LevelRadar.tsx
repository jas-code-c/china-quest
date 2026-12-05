'use client';

// components/LevelRadar.tsx —— 四维能力雷达图（ECharts，替代旧纯 SVG 折线）
//
// 视觉：半透明渐变填充 + 网格微光 + 圆点描边；轴标签继续用 HTML 绝对定位，
// 这样德语/俄语等长词能自动换行，不会被 ECharts 画在画布里裁掉。
// 性能：echarts 与模块在 effect 里按需 import，不进首屏 bundle。

import { useEffect, useState } from 'react';
import dynamic from 'next/dynamic';
import type { Dim } from '@/lib/level';
import { DIM_STYLE } from '@/lib/dimension-style';
import { DimIcon } from './DimIcon';

const ReactEChartsCore = dynamic(() => import('echarts-for-react/lib/core'), { ssr: false });

interface RadarPoint {
  dim: Dim;
  value: number;
  max: number;
  ratio: number;
}

const AXES = ['top', 'right', 'bottom', 'left'];

export default function LevelRadar({
  data,
  labels,
  color = '#2B5B84'
}: {
  data: RadarPoint[];
  labels: Record<Dim, string>;
  color?: string;
}) {
  const [ec, setEc] = useState<any>(null);
  const safe = data.length === 4 ? data : [];

  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        const [core, charts, comps, renderers] = await Promise.all([
          import('echarts/core'),
          import('echarts/charts'),
          import('echarts/components'),
          import('echarts/renderers')
        ]);
        if (!alive) return;
        core.use([charts.RadarChart, comps.RadarComponent, comps.TooltipComponent, renderers.CanvasRenderer]);
        setEc(core);
      } catch (e) {
        console.warn('[LevelRadar] ECharts 加载失败：', e);
      }
    })();
    return () => {
      alive = false;
    };
  }, []);

  const option = ec
    ? {
        backgroundColor: 'transparent',
        animationDuration: 900,
        tooltip: {
          trigger: 'item',
          backgroundColor: 'rgba(255,255,255,0.96)',
          borderColor: 'rgba(43,91,132,0.18)',
          padding: [7, 10],
          textStyle: { color: '#1f2d3d', fontSize: 11 },
          formatter: () =>
            safe
              .map((d) => `${labels[d.dim]} <b>${d.value}/${d.max}</b>`)
              .join('<br/>')
        },
        radar: {
          center: ['50%', '52%'],
          radius: '66%',
          shape: 'polygon',
          splitNumber: 4,
          indicator: safe.map((d) => ({ name: labels[d.dim], max: Math.max(1, d.max) })),
          axisName: { show: false },
          axisLine: { lineStyle: { color: 'rgba(43,91,132,0.20)' } },
          splitLine: {
            // 四档网格分别带一点维度色，远看有微光层次而不是一片灰
            lineStyle: {
              color: [
                'rgba(43,91,132,0.10)',
                'rgba(212,168,67,0.12)',
                'rgba(217,119,54,0.14)',
                'rgba(123,94,155,0.16)'
              ]
            }
          },
          splitArea: {
            areaStyle: { color: ['rgba(249,247,242,0.75)', 'rgba(255,255,255,0.55)'] }
          }
        },
        series: [
          {
            type: 'radar',
            symbol: 'circle',
            symbolSize: 5,
            lineStyle: { color: DIM_STYLE.cities.color, width: 2 },
            itemStyle: { color: '#FFFFFF', borderColor: DIM_STYLE.cities.color, borderWidth: 2 },
            // 品牌渐变：轴顶釉蓝 → 轴底古铜金，四色顶点由 graphic 再单独点亮
            areaStyle: {
              color: new ec.graphic.LinearGradient(0, 0, 0, 1, [
                { offset: 0, color: 'rgba(43,91,132,0.40)' },
                { offset: 1, color: 'rgba(212,168,67,0.14)' }
              ])
            },
            emphasis: { lineStyle: { width: 3 }, areaStyle: { opacity: 0.42 } },
            data: [{ value: safe.map((d) => Math.round(d.ratio * d.max * 100) / 100), name: 'progress' }]
          }
        ],
        // 四个顶点用各维度专属色点亮（ECharts graphic，跟随容器百分比缩放）
        graphic: safe.map((d, i) => {
          const rad = ([-90, 0, 90, 180][i] * Math.PI) / 180;
          const x = 50 + Math.cos(rad) * 33 * d.ratio;
          const y = 52 + Math.sin(rad) * 33 * d.ratio;
          const c = DIM_STYLE[d.dim].color;
          return {
            type: 'circle',
            id: 'dim-' + d.dim,
            left: `${x}%`,
            top: `${y}%`,
            shape: { cx: 0, cy: 0, r: 6 },
            style: { fill: c, stroke: '#FFFFFF', lineWidth: 2, shadowBlur: 8, shadowColor: c },
            silent: true,
            z: 10
          };
        })
      }
    : null;

  return (
    <div className="relative mx-auto aspect-square w-full max-w-[300px] sm:max-w-[360px]">
      {ec && option ? (
        <ReactEChartsCore
          echarts={ec}
          option={option}
          notMerge={false}
          lazyUpdate
          style={{ height: '100%', width: '100%' }}
          opts={{ renderer: 'canvas' }}
        />
      ) : (
        <div className="flex h-full w-full animate-pulse items-center justify-center rounded-full bg-glaze/[0.04] text-xs text-gray-400" />
      )}

      {/* 轴标签：HTML 定位，长词可换行（ECharts 画布里的文字不行） */}
      {safe.map((d, i) => {
        const pos = AXES[i];
        const cls =
          pos === 'top'
            ? 'left-1/2 top-0 -translate-x-1/2 -translate-y-1 text-center'
            : pos === 'bottom'
              ? 'left-1/2 bottom-0 -translate-x-1/2 translate-y-1 text-center'
              : pos === 'right'
                ? 'right-0 top-1/2 -translate-y-1/2 translate-x-1 text-right'
                : 'left-0 top-1/2 -translate-y-1/2 -translate-x-1 text-left';
        return (
          <div key={d.dim} className={`pointer-events-none absolute max-w-[34%] leading-tight ${cls}`}>
            <span
              className={
                'flex items-center gap-1 text-[11px] font-semibold text-ink ' +
                (pos === 'right' ? 'justify-end' : pos === 'left' ? 'justify-start' : 'justify-center')
              }
            >
              <span className="inline-flex shrink-0" style={{ color: DIM_STYLE[d.dim].color }}>
                <DimIcon dim={d.dim} size={12} />
              </span>
              <span className="truncate">{labels[d.dim]}</span>
            </span>
            <span className="block text-[11px] tabular-nums text-gray-400" dir="ltr">
              {d.value}/{d.max}
            </span>
          </div>
        );
      })}
    </div>
  );
}
