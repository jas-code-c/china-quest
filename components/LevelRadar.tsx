'use client';

// components/LevelRadar.tsx —— 四维能力雷达图（纯 SVG，无第三方库）
//
// 自适应策略：
//   · 外层固定 aspect-square + max-width，容器等比缩放；
//   · SVG 用 viewBox="0 0 200 200" + w-full h-full，矢量放大不糊；
//   · 轴标签用 HTML 绝对定位贴在四边（而不是画在 SVG 里），
//     这样德语/俄语等长单词会自动换行，不会撑破或重叠。
import { Dim } from '@/lib/level';

interface RadarPoint {
  dim: Dim;
  value: number;
  max: number;
  ratio: number;
}

const CX = 100;
const CY = 100;
const R = 76; // 数据半径（预留外边距给网格刻度）

/** 四轴方向：上 / 右 / 下 / 左 */
const ANGLES = [-90, 0, 90, 180];

function pointAt(index: number, ratio: number) {
  const angle = (ANGLES[index] * Math.PI) / 180;
  return {
    x: CX + Math.cos(angle) * R * ratio,
    y: CY + Math.sin(angle) * R * ratio
  };
}

function polygon(ratio: number) {
  return ANGLES.map((_, i) => {
    const p = pointAt(i, ratio);
    return `${p.x.toFixed(2)},${p.y.toFixed(2)}`;
  }).join(' ');
}

export default function LevelRadar({
  data,
  labels,
  color = '#2B5B84'
}: {
  data: RadarPoint[];
  labels: Record<Dim, string>;
  color?: string;
}) {
  const safe = data.length === 4 ? data : [];
  const dataPoints = safe
    .map((d, i) => {
      const p = pointAt(i, d.ratio);
      return `${p.x.toFixed(2)},${p.y.toFixed(2)}`;
    })
    .join(' ');

  return (
    <div className="relative mx-auto aspect-square w-full max-w-[270px] sm:max-w-[320px]">
      <svg viewBox="0 0 200 200" className="h-full w-full" role="img" aria-label="radar">
        {/* 背景网格：4 圈 */}
        {[0.25, 0.5, 0.75, 1].map((r) => (
          <polygon
            key={r}
            points={polygon(r)}
            fill="none"
            stroke="#D8CDB8"
            strokeWidth={r === 1 ? 1.2 : 0.9}
          />
        ))}

        {/* 四轴 */}
        {ANGLES.map((a, i) => {
          const p = pointAt(i, 1);
          return (
            <line key={a} x1={CX} y1={CY} x2={p.x} y2={p.y} stroke="#D8CDB8" strokeWidth={0.9} />
          );
        })}

        {/* 数据面 */}
        {dataPoints ? (
          <>
            <polygon points={dataPoints} fill={color} fillOpacity={0.16} stroke={color} strokeWidth={1.8} strokeLinejoin="round" />
            {safe.map((d, i) => {
              const p = pointAt(i, d.ratio);
              return <circle key={d.dim} cx={p.x} cy={p.y} r={2.6} fill={color} />;
            })}
          </>
        ) : null}
      </svg>

      {/* 轴标签：HTML 定位，长词可换行 */}
      {safe.map((d, i) => {
        const pos = ['top', 'right', 'bottom', 'left'][i];
        const cls =
          pos === 'top'
            ? 'left-1/2 top-0 -translate-x-1/2 -translate-y-[2px] text-center'
            : pos === 'bottom'
              ? 'left-1/2 bottom-0 -translate-x-1/2 translate-y-[2px] text-center'
              : pos === 'right'
                ? 'right-0 top-1/2 -translate-y-1/2 translate-x-[2px] text-right'
                : 'left-0 top-1/2 -translate-y-1/2 -translate-x-[2px] text-left';
        return (
          <div key={d.dim} className={`absolute max-w-[38%] leading-tight ${cls}`}>
            <span className="block text-[11px] font-semibold text-ink">{labels[d.dim]}</span>
            <span className="block text-[11px] tabular-nums text-gray-400">{d.value}</span>
          </div>
        );
      })}
    </div>
  );
}
