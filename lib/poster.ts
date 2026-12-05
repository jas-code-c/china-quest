// lib/poster.ts —— Canvas 海报 / 城市勋章生成
//
// 为什么手写 Canvas 而不是引入 html-to-image：
//   · 输出尺寸必须精确（1080×1920 / 800×800），DOM 截图受设备像素比、字体、滚动影响，容易糊；
//   · 海报只用文字 + 图形，手绘一遍比多引 40KB 依赖更可控，也不会有 CORS 图片污染画布的问题；
//   · 生成过程完全离线（不请求接口），用户点一下就能下载。
//
// 只在浏览器调用（use client 组件里），服务端渲染时不要 import 执行。

import { badgeIconOf, iconBox, normalizePath } from '@/data/city-badge-icons';
import { CATEGORY_NAME_EN, CATEGORY_RING_EN, type CategoryTier } from '@/data/category-badge-tiers';
import type { Dim } from './level';

const INK = '#0B1F2E';
const GOLD = '#D4A843';
const CREAM = '#F6EFDF';
const SEAL = '#8C2F26';
const GLAZE = '#2B5B84';

const SERIF = '"Songti SC","Noto Serif SC","Source Han Serif SC",Georgia,"Times New Roman",serif';
const SANS = '"Helvetica Neue","Segoe UI",Arial,"PingFang SC","Noto Sans SC",sans-serif';

function roundRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  const rr = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rr, y);
  ctx.arcTo(x + w, y, x + w, y + h, rr);
  ctx.arcTo(x + w, y + h, x, y + h, rr);
  ctx.arcTo(x, y + h, x, y, rr);
  ctx.arcTo(x, y, x + w, y, rr);
  ctx.closePath();
}

function tracked(ctx: CanvasRenderingContext2D, text: string, x: number, y: number, spacing: number) {
  const chars = [...text];
  const widths = chars.map((c) => ctx.measureText(c).width);
  const total = widths.reduce((a, b) => a + b, 0) + spacing * (chars.length - 1);
  let cx = x - total / 2;
  ctx.textAlign = 'left';
  chars.forEach((c, i) => {
    ctx.fillText(c, cx, y);
    cx += widths[i] + spacing;
  });
  ctx.textAlign = 'center';
}

/** 等待字体就绪，避免首帧用兜底字体排版导致文字宽度错位 */
async function ready() {
  try {
    if (typeof document !== 'undefined' && document.fonts?.ready) await document.fonts.ready;
  } catch {
    /* 老浏览器没有 FontFaceSet，直接画 */
  }
}

function fitFont(ctx: CanvasRenderingContext2D, text: string, maxWidth: number, start: number, family: string, weight = '700') {
  let size = start;
  for (let i = 0; i < 40; i++) {
    ctx.font = `${weight} ${size}px ${family}`;
    if (ctx.measureText(text).width <= maxWidth || size <= 24) break;
    size -= Math.max(2, Math.round(size * 0.06));
  }
  return size;
}

export interface PosterRadar {
  label: string;
  value: number;
  ratio: number; // 0..1
}

export interface PosterOptions {
  cities: number;
  score: number;
  levelLabel: string;
  levelIndex: number; // 1..5
  tierTotal: number;
  radar: PosterRadar[];
  slogan: string;
  date: string;
  labels: {
    eyebrow: string; // MY TRAVEL POSTER
    cities: string; // Cities explored
    badge: string; // My level
    radar: string; // Four dimensions
    score: string;
    site: string;
  };
}

/** 1080×1920 竖版手机壁纸比例 */
export async function renderTravelPoster(o: PosterOptions): Promise<HTMLCanvasElement> {
  await ready();
  const W = 1080;
  const H = 1920;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');
  if (!ctx) return canvas;

  // ── 背景：墨蓝渐变 + 右上暖光 ──────────────────────────────
  const bg = ctx.createLinearGradient(0, 0, W, H);
  bg.addColorStop(0, '#0B1F2E');
  bg.addColorStop(0.55, '#10293C');
  bg.addColorStop(1, '#0A1A27');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  const glow = ctx.createRadialGradient(W * 0.82, H * 0.16, 0, W * 0.82, H * 0.16, 620);
  glow.addColorStop(0, 'rgba(212,168,67,0.22)');
  glow.addColorStop(1, 'rgba(212,168,67,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, W, H);

  // 细网格：让大面积深色不显得空
  ctx.strokeStyle = 'rgba(255,255,255,0.045)';
  ctx.lineWidth = 1;
  for (let x = 0; x <= W; x += 54) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, H);
    ctx.stroke();
  }
  for (let y = 0; y <= H; y += 54) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(W, y);
    ctx.stroke();
  }

  // 金色内框
  ctx.strokeStyle = 'rgba(212,168,67,0.38)';
  ctx.lineWidth = 2;
  ctx.strokeRect(38, 38, W - 76, H - 76);

  // ── 顶部：Logo + 日期 ────────────────────────────────────
  const logoX = 96;
  const logoY = 132;
  ctx.strokeStyle = GOLD;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(logoX, logoY, 26, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = GOLD;
  ctx.beginPath();
  ctx.arc(logoX, logoY, 9, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#F3EADA';
  ctx.font = `600 30px ${SANS}`;
  ctx.textAlign = 'left';
  ctx.fillText('CHINA QUEST', logoX + 46, logoY + 11);
  ctx.textAlign = 'right';
  ctx.fillStyle = 'rgba(243,234,218,0.6)';
  ctx.font = `400 24px ${SANS}`;
  ctx.fillText(o.date, W - 96, logoY + 9);
  ctx.textAlign = 'center';

  // ── eyebrow ─────────────────────────────────────────────
  ctx.fillStyle = 'rgba(212,168,67,0.9)';
  ctx.font = `600 24px ${SANS}`;
  tracked(ctx, o.labels.eyebrow.toUpperCase(), W / 2, 300, 9);

  // ── 城市数（主视觉）──────────────────────────────────────
  const num = String(o.cities);
  const numSize = fitFont(ctx, num, 660, 300, SANS, '800');
  ctx.font = `800 ${numSize}px ${SANS}`;
  ctx.fillStyle = '#FFFFFF';
  ctx.textAlign = 'center';
  ctx.fillText(num, W / 2, 600);

  // 数字下的金线
  const lineW = 180;
  const lg = ctx.createLinearGradient(W / 2 - lineW, 0, W / 2 + lineW, 0);
  lg.addColorStop(0, 'rgba(212,168,67,0)');
  lg.addColorStop(0.5, GOLD);
  lg.addColorStop(1, 'rgba(212,168,67,0)');
  ctx.fillStyle = lg;
  ctx.fillRect(W / 2 - lineW, 646, lineW * 2, 3);

  ctx.fillStyle = 'rgba(243,234,218,0.86)';
  ctx.font = `600 34px ${SANS}`;
  tracked(ctx, o.labels.cities.toUpperCase(), W / 2, 718, 7);

  // ── 等级徽章 ────────────────────────────────────────────
  const bx = W / 2;
  const by = 910;
  const br = 100;

  const ringGlow = ctx.createRadialGradient(bx, by, br * 0.4, bx, by, br + 30);
  ringGlow.addColorStop(0, 'rgba(212,168,67,0.28)');
  ringGlow.addColorStop(1, 'rgba(212,168,67,0)');
  ctx.fillStyle = ringGlow;
  ctx.beginPath();
  ctx.arc(bx, by, br + 34, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = 'rgba(255,255,255,0.05)';
  ctx.beginPath();
  ctx.arc(bx, by, br, 0, Math.PI * 2);
  ctx.fill();

  // 五档进度环（levelIndex / tierTotal）
  const seg = (Math.PI * 2) / Math.max(1, o.tierTotal);
  ctx.lineWidth = 10;
  ctx.lineCap = 'round';
  for (let i = 0; i < o.tierTotal; i++) {
    const from = -Math.PI / 2 + i * seg + seg * 0.12;
    const to = -Math.PI / 2 + (i + 1) * seg - seg * 0.12;
    ctx.strokeStyle = i < o.levelIndex ? GOLD : 'rgba(255,255,255,0.16)';
    ctx.beginPath();
    ctx.arc(bx, by, br, from, to);
    ctx.stroke();
  }

  ctx.fillStyle = '#FFFFFF';
  ctx.font = `700 82px ${SERIF}`;
  ctx.fillText(`Lv.${o.levelIndex}`, bx, by + 18);
  ctx.fillStyle = 'rgba(243,234,218,0.62)';
  ctx.font = `500 21px ${SANS}`;
  tracked(ctx, o.labels.badge.toUpperCase(), bx, by + 60, 5);

  ctx.fillStyle = GOLD;
  const lvSize = fitFont(ctx, o.levelLabel, 620, 46, SERIF, '700');
  ctx.font = `700 ${lvSize}px ${SERIF}`;
  ctx.fillText(o.levelLabel, bx, by + 180);

  // ── 雷达缩略图 ──────────────────────────────────────────
  const rx = W / 2;
  const ry = 1390;
  const R = 124;
  const pts = o.radar.slice(0, 4);
  const angleOf = (i: number) => -Math.PI / 2 + (i * Math.PI * 2) / Math.max(1, pts.length);

  // 网格
  for (let ring = 1; ring <= 4; ring++) {
    const rr = (R * ring) / 4;
    ctx.beginPath();
    pts.forEach((_, i) => {
      const a = angleOf(i);
      const px = rx + Math.cos(a) * rr;
      const py = ry + Math.sin(a) * rr;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    });
    ctx.closePath();
    ctx.strokeStyle = 'rgba(255,255,255,0.14)';
    ctx.lineWidth = 1.5;
    ctx.stroke();
  }
  // 轴线
  pts.forEach((_, i) => {
    const a = angleOf(i);
    ctx.beginPath();
    ctx.moveTo(rx, ry);
    ctx.lineTo(rx + Math.cos(a) * R, ry + Math.sin(a) * R);
    ctx.strokeStyle = 'rgba(255,255,255,0.12)';
    ctx.lineWidth = 1;
    ctx.stroke();
  });

  // 数据面
  if (pts.length >= 3) {
    ctx.beginPath();
    pts.forEach((p, i) => {
      const a = angleOf(i);
      const ratio = Math.max(0.1, Math.min(1, p.ratio));
      const px = rx + Math.cos(a) * R * ratio;
      const py = ry + Math.sin(a) * R * ratio;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    });
    ctx.closePath();
    const area = ctx.createLinearGradient(rx - R, ry - R, rx + R, ry + R);
    area.addColorStop(0, 'rgba(212,168,67,0.55)');
    area.addColorStop(1, 'rgba(43,91,132,0.75)');
    ctx.fillStyle = area;
    ctx.fill();
    ctx.strokeStyle = GOLD;
    ctx.lineWidth = 3;
    ctx.stroke();

    // 顶点
    pts.forEach((p, i) => {
      const a = angleOf(i);
      const ratio = Math.max(0.1, Math.min(1, p.ratio));
      ctx.beginPath();
      ctx.arc(rx + Math.cos(a) * R * ratio, ry + Math.sin(a) * R * ratio, 6, 0, Math.PI * 2);
      ctx.fillStyle = '#FFF3D6';
      ctx.fill();
    });
  }

  // 轴标签 + 数值
  pts.forEach((p, i) => {
    const a = angleOf(i);
    const lx = rx + Math.cos(a) * (R + 52);
    const ly = ry + Math.sin(a) * (R + 52);
    ctx.fillStyle = 'rgba(243,234,218,0.7)';
    ctx.font = `500 24px ${SANS}`;
    ctx.textAlign = 'center';
    const label = p.label.length > 12 ? p.label.slice(0, 12) : p.label;
    ctx.fillText(label, lx, ly);
    ctx.fillStyle = '#FFFFFF';
    ctx.font = `700 30px ${SANS}`;
    ctx.fillText(String(p.value), lx, ly + 28);
  });

  // ── 品牌水印：斜向大字（低透明度，压在雷达下方但不挡数据）──
  ctx.save();
  ctx.translate(W / 2, 1235);
  ctx.rotate(-0.2);
  ctx.fillStyle = 'rgba(255,255,255,0.085)';
  ctx.font = `800 76px ${SANS}`;
  ctx.textAlign = 'center';
  ctx.fillText('JOINCHINAQUEST.COM', 0, 0);
  ctx.restore();

  // ── Slogan ──────────────────────────────────────────────
  ctx.fillStyle = 'rgba(255,255,255,0.18)';
  ctx.fillRect(W / 2 - 60, 1646, 120, 2);

  const words = o.slogan.split(/\s+/);
  const lines: string[] = [];
  let cur = '';
  ctx.font = `italic 700 66px ${SERIF}`;
  for (const w of words) {
    const next = cur ? `${cur} ${w}` : w;
    if (ctx.measureText(next).width > W - 220 && cur) {
      lines.push(cur);
      cur = w;
    } else {
      cur = next;
    }
  }
  if (cur) lines.push(cur);
  ctx.fillStyle = '#F7F1E3';
  ctx.textAlign = 'center';
  lines.slice(0, 2).forEach((l, i) => {
    const size = fitFont(ctx, l, W - 220, 66, SERIF, '700');
    ctx.font = `italic 700 ${size}px ${SERIF}`;
    ctx.fillText(l, W / 2, 1712 + i * 76);
  });

  // ── 底部：分数 + 域名 ───────────────────────────────────
  ctx.fillStyle = 'rgba(212,168,67,0.92)';
  ctx.font = `600 28px ${SANS}`;
  ctx.fillText(`${o.labels.score} ${o.score.toLocaleString()}`, W / 2, 1832);

  ctx.fillStyle = 'rgba(212,168,67,0.88)';
  ctx.font = `700 32px ${SANS}`;
  tracked(ctx, o.labels.site.toUpperCase(), W / 2, 1874, 3);
  ctx.textAlign = 'center';

  ctx.textAlign = 'left';
  return canvas;
}

/** 徽章等级：explored = 打卡任意 1 条即解锁；mastered = 该城 100% 全收集 */
export type BadgeTier = 'explored' | 'mastered';

export interface BadgeOptions {
  /** 城市 id（bj / beijing / …），用于取地标剪影 */
  cityId: string;
  /** 城市英文名（勋章主标题，大写展示） */
  cityEn: string;
  /** 当前语言城市名（英文页会与 cityEn 相同，相同则不重复显示） */
  cityLocal?: string;
  /** 完成日期 YYYY-MM-DD → 渲染成 EXPLORED IN … / MASTERED IN … */
  date: string;
  /** 已打卡条目数 / 该城总条目数（只在没传 tier 时用于推断等级） */
  checked?: number;
  entries?: number;
  /** 显式等级；优先级高于 checked/entries 推断 */
  tier?: BadgeTier;
}

const MONTHS = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];

/** 渐进式奖励：基础解锁 1 星，大师解锁 3 星 */
export function badgeStarsOf(tier: BadgeTier): number {
  return tier === 'mastered' ? 3 : 1;
}

/** 从打卡数推断等级：任一条即 explored，全部打卡才 mastered */
export function badgeTierOf(checked: number, total: number): BadgeTier {
  const c = Number(checked) || 0;
  const n = Number(total) || 0;
  return n > 0 && c >= n ? 'mastered' : 'explored';
}

/** 沿圆弧排字（顶部弧线，从左到右），用于 CHINA QUEST · EXPLORER */
function arcText(
  ctx: CanvasRenderingContext2D,
  text: string,
  cx: number,
  cy: number,
  radius: number,
  centerAngle: number,
  spread: number,
  flip = false
) {
  // 底部弧上的字要正着读：字符逆序 + 旋转 a-90°，否则会上下颠倒
  const chars = flip ? [...text].reverse() : [...text];
  const widths = chars.map((c) => ctx.measureText(c).width);
  const totalW = widths.reduce((a, b) => a + b, 0) + (chars.length - 1) * 6;
  const totalAngle = spread;
  const anglePerPx = totalAngle / Math.max(1, totalW);
  let travelled = -totalW / 2;

  chars.forEach((c, i) => {
    const w = widths[i];
    const mid = travelled + w / 2;
    const a = centerAngle + mid * anglePerPx;
    ctx.save();
    ctx.translate(cx + Math.cos(a) * radius, cy + Math.sin(a) * radius);
    // 顶部：字脚朝圆心（a+90°）；底部：字头朝圆心（a-90°）
    ctx.rotate(flip ? a - Math.PI / 2 : a + Math.PI / 2);
    ctx.fillText(c, 0, 0);
    ctx.restore();
    travelled += w + 6;
  });
}

/** 五角星：外半径 r、内半径 r*0.44，金色渐变 */
function drawStar(ctx: CanvasRenderingContext2D, x: number, y: number, r: number) {
  const inner = r * 0.44;
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const radius = i % 2 === 0 ? r : inner;
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    const px = x + Math.cos(a) * radius;
    const py = y + Math.sin(a) * radius;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  const g = ctx.createLinearGradient(x - r, y - r, x + r, y + r);
  g.addColorStop(0, '#FBE7B4');
  g.addColorStop(0.45, '#E2B45C');
  g.addColorStop(1, '#A97B29');
  ctx.fillStyle = g;
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,246,222,0.55)';
  ctx.lineWidth = 1.4;
  ctx.stroke();
}

/**
 * 城市专属电子勋章：800×800
 *
 * 视觉目标：能直接发 Instagram 的「战利品」，不是橡皮图章。
 *   · 底：深色天鹅绒 + 珐琅圆盘（轻微纸纹颗粒）
 *   · 圈：多层古铜金金属环，带高光、内凹与投影厚度
 *   · 中：城市地标剪影（Path2D），烫金渐变 + 错位浮雕
 *   · 字：环上 CHINA QUEST · EXPLORER，底部 BEIJING / 星级 / MASTERED IN NOV 2026
 */
export async function renderCityBadge(o: BadgeOptions): Promise<HTMLCanvasElement> {
  await ready();
  const S = 800;
  const cx = S / 2;
  const cy = S / 2;
  const canvas = document.createElement('canvas');
  canvas.width = S;
  canvas.height = S;
  const ctx = canvas.getContext('2d');
  if (!ctx) return canvas;

  // ── 0. 天鹅绒底：深墨蓝 + 中心微光 + 暗角 ────────────────
  const velvet = ctx.createRadialGradient(cx, cy * 0.86, 40, cx, cy, S * 0.78);
  velvet.addColorStop(0, '#16303F');
  velvet.addColorStop(0.55, '#0C1B26');
  velvet.addColorStop(1, '#050B12');
  ctx.fillStyle = velvet;
  ctx.fillRect(0, 0, S, S);

  // 细颗粒（固定种子，避免每次重绘噪点跳动）
  let seed = 20261121;
  const rnd = () => {
    seed = (seed * 1664525 + 1013904223) % 4294967296;
    return seed / 4294967296;
  };
  ctx.fillStyle = 'rgba(255,255,255,0.05)';
  for (let i = 0; i < 900; i++) {
    const a = rnd() * Math.PI * 2;
    const rr = Math.sqrt(rnd()) * 392;
    const x = cx + Math.cos(a) * rr;
    const y = cy + Math.sin(a) * rr;
    ctx.fillRect(x, y, 1.4, 1.4);
  }

  // ── 1. 金属外环（三层：厚度投影 / 渐变金环 / 内凹暗边）────
  const R_OUT = 366;
  const R_RING_IN = 330;

  // 1a 落地厚度
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.75)';
  ctx.shadowBlur = 34;
  ctx.shadowOffsetY = 12;
  ctx.beginPath();
  ctx.arc(cx, cy + 6, R_OUT, 0, Math.PI * 2);
  ctx.fillStyle = '#0A1219';
  ctx.fill();
  ctx.restore();

  // 1b 金色环体（斜向渐变模拟金属反光）
  const metal = ctx.createLinearGradient(cx - R_OUT, cy - R_OUT, cx + R_OUT, cy + R_OUT);
  metal.addColorStop(0, '#F7E3AE');
  metal.addColorStop(0.14, '#CDA24E');
  metal.addColorStop(0.3, '#8A6524');
  metal.addColorStop(0.46, '#E9CB82');
  metal.addColorStop(0.6, '#B98C36');
  metal.addColorStop(0.76, '#F2DCA4');
  metal.addColorStop(0.9, '#8E6825');
  metal.addColorStop(1, '#5C4318');
  ctx.beginPath();
  ctx.arc(cx, cy, R_OUT, 0, Math.PI * 2);
  ctx.fillStyle = metal;
  ctx.fill();

  // 1c 环上细车线（两道，模拟车床纹）
  ctx.strokeStyle = 'rgba(60,42,14,0.45)';
  ctx.lineWidth = 1.6;
  [R_OUT - 8, R_OUT - 22].forEach((r) => {
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.stroke();
  });
  ctx.strokeStyle = 'rgba(255,244,214,0.45)';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.arc(cx, cy, R_OUT - 15, 0, Math.PI * 2);
  ctx.stroke();

  // 1d 内凹：暗边 + 亮边（浮雕感）
  ctx.beginPath();
  ctx.arc(cx, cy, R_RING_IN + 8, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(40,26,8,0.55)';
  ctx.fill();
  ctx.beginPath();
  ctx.arc(cx, cy, R_RING_IN + 3, 0, Math.PI * 2);
  ctx.strokeStyle = 'rgba(255,240,205,0.5)';
  ctx.lineWidth = 2;
  ctx.stroke();

  // 1e 四颗铆钉
  [45, 135, 225, 315].forEach((deg) => {
    const a = (deg * Math.PI) / 180;
    const x = cx + Math.cos(a) * (R_OUT - 15);
    const y = cy + Math.sin(a) * (R_OUT - 15);
    const rivet = ctx.createRadialGradient(x - 2, y - 2, 1, x, y, 7);
    rivet.addColorStop(0, '#FFF3CE');
    rivet.addColorStop(0.6, '#C79A45');
    rivet.addColorStop(1, '#6B4A16');
    ctx.beginPath();
    ctx.arc(x, y, 6.5, 0, Math.PI * 2);
    ctx.fillStyle = rivet;
    ctx.fill();
  });

  // ── 2. 珐琅盘（深蓝渐变 + 边缘压暗）──────────────────────
  const R_FACE = R_RING_IN;
  const enamel = ctx.createRadialGradient(cx, cy - 70, 30, cx, cy, R_FACE);
  enamel.addColorStop(0, '#1B3B4E');
  enamel.addColorStop(0.62, '#102733');
  enamel.addColorStop(1, '#091722');
  ctx.beginPath();
  ctx.arc(cx, cy, R_FACE, 0, Math.PI * 2);
  ctx.fillStyle = enamel;
  ctx.fill();

  // 边缘内阴影
  const innerShade = ctx.createRadialGradient(cx, cy, R_FACE * 0.72, cx, cy, R_FACE);
  innerShade.addColorStop(0, 'rgba(0,0,0,0)');
  innerShade.addColorStop(1, 'rgba(0,0,0,0.55)');
  ctx.beginPath();
  ctx.arc(cx, cy, R_FACE, 0, Math.PI * 2);
  ctx.fillStyle = innerShade;
  ctx.fill();

  // 极细金线（珐琅盘内沿）
  ctx.beginPath();
  ctx.arc(cx, cy, R_FACE - 8, 0, Math.PI * 2);
  ctx.strokeStyle = 'rgba(212,168,67,0.4)';
  ctx.lineWidth = 1.2;
  ctx.stroke();

  // ── 3. 环上弧形字 ───────────────────────────────────────
  ctx.fillStyle = 'rgba(243,226,186,0.82)';
  ctx.font = `600 21px ${SANS}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  arcText(ctx, 'CHINA QUEST · EXPLORER', cx, cy, R_FACE - 30, -Math.PI / 2, Math.PI * 0.76);

  // 底部弧形小字（域名，淡化）
  ctx.fillStyle = 'rgba(212,168,67,0.5)';
  ctx.font = `500 15px ${SANS}`;
  arcText(ctx, 'JOINCHINAQUEST.COM', cx, cy, R_FACE - 26, Math.PI / 2, Math.PI * 0.46, true);
  ctx.textBaseline = 'alphabetic';

  // ── 4. 地标剪影（烫金 + 浮雕）───────────────────────────
  const icon = badgeIconOf(o.cityId);
  const ICON = 268;
  const iconTop = cy - 178;

  // 兼容任意 viewBox（手写素材是 100×100，Iconfont 多半是 1024×1024）：
  // 等比缩放到 ICON 见方并居中，素材本身不需要手工改比例。
  const box = iconBox(icon);
  const unit = ICON / Math.max(box.w, box.h);
  /** 1 设备像素 = 多少素材单位：浮雕偏移按设备像素算，否则大 viewBox 时偏移会被缩小到看不见 */
  const px = 1 / unit;

  const bodyPaths = icon.body.map(normalizePath);
  const cutPaths = (icon.cut || []).map(normalizePath);

  // 同规则的多个子路径合并成一条再填：
  // 逐个 fill 会在重叠处叠两次 alpha，浮雕高光也会沿每座峰/每只耳朵各描一遍（出现内缝）。
  const rules = new Set(bodyPaths.map((p) => p.rule));
  // splitFill：多个独立物件相互重叠时，合并填充会让方向相反的轮廓在重叠区互相抵消出缺口
  // （丽江双水车轮实测），这类图标改逐条填充。默认行为不变。
  const uniform = rules.size === 1 && !icon.splitFill;
  const fillRule = (uniform ? [...rules][0] : 'nonzero') as CanvasFillRule;
  const merged = new Path2D();
  bodyPaths.forEach((p) => merged.addPath(new Path2D(p.d)));
  const fillBody = () => {
    if (uniform) ctx.fill(merged, fillRule);
    else bodyPaths.forEach((p) => ctx.fill(new Path2D(p.d), p.rule));
  };

  // 线描素材（weight>0）浮雕要收敛：细线只有 3px 宽，3px 的投影位移会整根吃掉金色
  const weight = Number(icon.weight) || 0;
  const relief = weight > 0 ? 0.4 : 1;
  const shadePaths = (icon.shade || []).map(normalizePath);

  /** 完整绘制一遍地标（含浮雕 / 烫金 / 暗部 / 镂刻）。mirrorTop 时会被调用两次：上半原位 + 下半镜像。 */
  const paintGlyph = () => {
    // 4a 投影（模糊 + 下沉，营造离开盘面的厚度）
    ctx.save();
    ctx.translate(3 * px * relief, 4 * px * relief);
    ctx.fillStyle = 'rgba(0,0,0,0.55)';
    ctx.shadowColor = 'rgba(0,0,0,0.65)';
    ctx.shadowBlur = 6 * relief;
    fillBody();
    ctx.restore();

    // 4b 右下暗边（把图形「压」出来）
    ctx.save();
    ctx.translate(1.4 * px * relief, 1.8 * px * relief);
    ctx.fillStyle = 'rgba(92,58,16,0.85)';
    fillBody();
    ctx.restore();

    // 4c 左上高光边（受光面，只露出 1px 左右的亮边）
    ctx.save();
    ctx.translate(-0.9 * px * relief, -1.1 * px * relief);
    ctx.fillStyle = 'rgba(255,249,228,0.7)';
    fillBody();
    ctx.restore();

    // 4d 烫金主体：无论素材原本什么颜色，一律覆盖成金色渐变
    const gold = ctx.createLinearGradient(0, box.y, 0, box.y + box.h);
    gold.addColorStop(0, '#FFF2CC');
    gold.addColorStop(0.26, '#F2D089');
    gold.addColorStop(0.52, '#D6A64E');
    gold.addColorStop(0.76, '#B0812F');
    gold.addColorStop(1, '#E9C97F');
    ctx.fillStyle = gold;
    fillBody();

    // 4d-1 线描加粗：白描类素材（嘉兴乌镇）细线缩到 268px 后会被下面的浮雕边吃掉，
    // 这里沿同一轮廓补一圈同色描边，把线提成金属丝。weight=0（默认）时完全跳过。
    if (weight > 0) {
      ctx.save();
      ctx.lineJoin = 'round';
      ctx.lineCap = 'round';
      ctx.lineWidth = weight * px;
      ctx.strokeStyle = gold;
      if (uniform) ctx.stroke(merged);
      else bodyPaths.forEach((p) => ctx.stroke(new Path2D(p.d)));
      ctx.restore();
    }

    // 4d-2 暗部层次：在主体烫金之上叠一层更暗的金，表现同一物件的明暗分面（如九层塔每层飞檐）。
    if (shadePaths.length) {
      const dark = ctx.createLinearGradient(0, box.y, 0, box.y + box.h);
      dark.addColorStop(0, '#C9962F');
      dark.addColorStop(0.45, '#9A6E22');
      dark.addColorStop(0.8, '#805618');
      dark.addColorStop(1, '#A97A27');
      ctx.fillStyle = dark;
      shadePaths.forEach((p) => ctx.fill(new Path2D(p.d), p.rule));
    }

    // 4e 镂刻细节：挖成珐琅底色（眼睛、门窗、水线），再描一圈暗金收边
    cutPaths.forEach((p) => {
      const cut = new Path2D(p.d);
      ctx.fillStyle = '#0D2029';
      ctx.fill(cut, p.rule);
      ctx.strokeStyle = 'rgba(212,168,67,0.32)';
      ctx.lineWidth = 0.9 * px;
      ctx.stroke(cut);
    });
  };

  ctx.save();
  ctx.translate(cx - (box.w * unit) / 2 - box.x * unit, iconTop + (ICON - box.h * unit) / 2 - box.y * unit);
  ctx.scale(unit, unit);

  if (icon.mirrorTop) {
    // 素材下半被斜线截断：只取上半原位，再垂直镜像补出下半（图案本身上下对称）。
    // 在素材坐标系里操作：axis 为镜像轴，clip 保证两半互不叠加、无中心花重影。
    const axis = Number(icon.mirrorAxis ?? box.y + box.h / 2);
    ctx.save();
    ctx.beginPath();
    ctx.rect(box.x, box.y, box.w, Math.max(0, axis - box.y));
    ctx.clip();
    paintGlyph();
    ctx.restore();

    ctx.save();
    ctx.beginPath();
    ctx.rect(box.x, axis, box.w, Math.max(0, box.y + box.h - axis));
    ctx.clip();
    ctx.translate(0, 2 * axis);
    ctx.scale(1, -1);
    paintGlyph();
    ctx.restore();
  } else {
    paintGlyph();
  }
  ctx.restore();

  // ── 5. 文字区 ───────────────────────────────────────────
  const nameEn = String(o.cityEn || '').toUpperCase();
  ctx.textAlign = 'center';
  ctx.fillStyle = '#F7EDD6';
  const nameSize = fitFont(ctx, nameEn, 430, 52, SANS, '800');
  ctx.font = `800 ${nameSize}px ${SANS}`;
  ctx.shadowColor = 'rgba(0,0,0,0.45)';
  ctx.shadowBlur = 6;
  ctx.shadowOffsetY = 2;
  tracked(ctx, nameEn, cx, cy + 150, 6);
  ctx.shadowColor = 'transparent';
  ctx.shadowBlur = 0;
  ctx.shadowOffsetY = 0;

  // 5b 等级：基础打卡 1 星，100% 全收集 3 星
  const tier: BadgeTier = o.tier || badgeTierOf(o.checked ?? 0, o.entries ?? 0);
  const mastered = tier === 'mastered';
  const stars = badgeStarsOf(tier);
  const gap = 44;
  const startX = cx - ((stars - 1) * gap) / 2;
  for (let i = 0; i < stars; i++) drawStar(ctx, startX + i * gap, cy + 200, 17);

  // 5c 达成月份（收藏品口吻，不写死日期；基础版写 EXPLORED，不写 MASTERED）
  const m = /^(\d{4})-(\d{2})/.exec(String(o.date || ''));
  const monthIdx = m ? Math.max(0, Math.min(11, Number(m[2]) - 1)) : new Date().getMonth();
  const year = m ? m[1] : String(new Date().getFullYear());
  ctx.fillStyle = mastered ? 'rgba(212,168,67,0.92)' : 'rgba(243,234,218,0.62)';
  ctx.font = `600 17px ${SANS}`;
  tracked(
    ctx,
    `${mastered ? 'MASTERED' : 'EXPLORED'} IN ${MONTHS[monthIdx]} ${year}`,
    cx,
    cy + 251,
    4.5
  );

  // 5d 不渲染本地名：勋章是收藏品，统一只保留英文主标题。
  // 此前「非英文页补一行本地名」会让澳门多出「澳门」而其他城市没有，口径不一致。
  // cityLocal 作为入参保留兼容调用方，但不再绘制。

  ctx.textAlign = 'left';
  return canvas;
}

/** canvas → PNG Blob */
export function canvasToBlob(canvas: HTMLCanvasElement): Promise<Blob | null> {
  return new Promise((resolve) => {
    try {
      canvas.toBlob((b) => resolve(b), 'image/png');
    } catch {
      resolve(null);
    }
  });
}

/** 触发浏览器下载（iOS Safari 会退化成新窗口预览，仍可长按保存） */
export async function downloadCanvas(canvas: HTMLCanvasElement, filename: string): Promise<boolean> {
  const blob = await canvasToBlob(canvas);
  if (!blob) return false;
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.rel = 'noopener';
  document.body.appendChild(a);
  a.click();
  a.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 6000);
  return true;
}

/** X / Facebook 的网页分享意图统一定义在 lib/share.ts（避免全局组件为两个链接引入画布代码） */
export { xIntent, facebookIntent } from './share';

export { GLAZE };


// ==================== 类别成就勋章（Category Badges）====================
//
// 与「城市专属勋章」并列的另一套奖励：
//   · 城市勋章 = 城市地标剪影 + 渐进式（打卡 1 条 / 100%）
//   · 类别勋章 = 统一橄榄枝外圈 + 维度核心图标 + 青铜/白银/黄金三档
//
// 四个维度图标全部 Canvas path 手绘（不引图标库），沿用本文件已有的
// 天鹅绒底 / 金属环 / 珐琅盘 / 颗粒 / 弧字 / fitFont 手法。
// 阈值与语义见 data/category-badge-tiers.ts（固定 10/30/60，与等级体系独立）。

export interface CategoryMedalPalette {
  /** 金属外圈渐变 */
  metal: string[];
  /** 珐琅盘底色渐变（内浅外深） */
  enamel: [string, string, string];
  /** 图标烫印渐变 */
  emblem: string[];
  /** 档位英文 */
  label: string;
}

/** 三档材质：古铜 / 白银 / 黄金 */
export const CATEGORY_PALETTES: Record<CategoryTier, CategoryMedalPalette> = {
  bronze: {
    metal: ['#E7B98A', '#B97A48', '#7E4A27', '#C98B5C'],
    enamel: ['#3A2A20', '#241812', '#120C08'],
    emblem: ['#F3D3B4', '#C98B5C', '#8A522B'],
    label: 'BRONZE'
  },
  silver: {
    metal: ['#F4F7FA', '#B9C4CE', '#78868F', '#D6DEE5'],
    enamel: ['#2C3942', '#1B262E', '#0C141A'],
    emblem: ['#FFFFFF', '#CFD8E0', '#8E9AA4'],
    label: 'SILVER'
  },
  gold: {
    metal: ['#FFF3CC', '#E9CB82', '#B0812F', '#F7E3AE'],
    enamel: ['#2E2A18', '#1A160C', '#0B0905'],
    emblem: ['#FFF6D8', '#F2D089', '#B0812F'],
    label: 'GOLD'
  }
};

/** 类别勋章星级：青铜 1 / 白银 2 / 黄金 3 */
export function categoryStarsOf(tier: CategoryTier): number {
  return tier === 'bronze' ? 1 : tier === 'silver' ? 2 : 3;
}

/** 可随材质变色的五角星（城市勋章的 drawStar 固定金色，这里独立一份） */
function drawMedalStar(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  r: number,
  fill: string
) {
  const inner = r * 0.44;
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const radius = i % 2 === 0 ? r : inner;
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    const px = x + Math.cos(a) * radius;
    const py = y + Math.sin(a) * radius;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
}

/** 橄榄枝（左右对称的一对），沿珐琅盘下缘环绕 */
function drawLaurel(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  r: number,
  color: string
) {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineCap = 'round';
  [-1, 1].forEach((side) => {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(side, 1);
    ctx.lineWidth = 5;
    ctx.beginPath();
    // 下端收在标题带（cy+210）之上，避免长标题（CONQUEROR 等）被枝干穿过
    ctx.moveTo(-r * 0.52, r * 0.34);
    ctx.quadraticCurveTo(-r * 0.92, -r * 0.06, -r * 0.5, -r * 0.66);
    ctx.stroke();
    // 8 片柳叶，沿主枝外凸
    for (let i = 0; i < 8; i++) {
      const t = i / 7;
      const ly = r * 0.32 - t * r * 0.98;
      const lx = -r * (0.52 - 0.32 * Math.sin(t * Math.PI));
      ctx.save();
      ctx.translate(lx, ly);
      ctx.rotate(-0.62 + t * 1.1);
      ctx.beginPath();
      ctx.ellipse(-13, 0, 15, 5.6, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    ctx.restore();
  });
  ctx.restore();
}

/** 图标的「切口色」：用珐琅底色画镂空/线条，与实心块面形成对比 */
type MedalPaint = string | CanvasGradient;

/** 美食 · 碗筷：半碗 + 底座 + 双筷斜插 */
function drawFoodEmblem(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  scale: number,
  fill: MedalPaint,
  cut: string
) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(scale, scale);
  ctx.lineCap = 'round';
  ctx.fillStyle = fill;
  ctx.strokeStyle = fill;
  ctx.beginPath();
  ctx.moveTo(-92, -6);
  ctx.quadraticCurveTo(-80, 78, 0, 82);
  ctx.quadraticCurveTo(80, 78, 92, -6);
  ctx.closePath();
  ctx.fill();
  ctx.fillRect(-46, 86, 92, 12);
  // 碗沿：用底色横切一道，不用 destination-out（避免挖穿整张画布）
  ctx.fillStyle = cut;
  ctx.fillRect(-96, -14, 192, 11);
  ctx.fillStyle = fill;
  ctx.strokeStyle = fill;
  ctx.lineWidth = 9;
  ctx.beginPath();
  ctx.moveTo(-34, -96);
  ctx.lineTo(-6, -14);
  ctx.moveTo(18, -100);
  ctx.lineTo(38, -16);
  ctx.stroke();
  ctx.restore();
}

/** 景点 · 山峰：双峰错落 + 雪盖 + 地平线 */
function drawPeakEmblem(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  scale: number,
  fill: MedalPaint,
  cut: string
) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(scale, scale);
  ctx.fillStyle = fill;
  // 左主峰
  ctx.beginPath();
  ctx.moveTo(-105, 72);
  ctx.lineTo(-32, -96);
  ctx.lineTo(38, 72);
  ctx.closePath();
  ctx.fill();
  // 右次峰（略低）
  ctx.beginPath();
  ctx.moveTo(22, 72);
  ctx.lineTo(86, -52);
  ctx.lineTo(150, 72);
  ctx.closePath();
  ctx.fill();
  // 主峰雪盖：锯齿状底色
  ctx.fillStyle = cut;
  ctx.beginPath();
  ctx.moveTo(-32, -96);
  ctx.lineTo(-57, -48);
  ctx.lineTo(-38, -58);
  ctx.lineTo(-22, -40);
  ctx.lineTo(-7, -48);
  ctx.closePath();
  ctx.fill();
  // 两峰之间的谷线，避免糊成一块
  ctx.fillRect(18, 20, 7, 52);
  // 地平线
  ctx.fillStyle = fill;
  ctx.fillRect(-110, 76, 220, 10);
  ctx.restore();
}

/** 文化 · 打开的书：左右两页 + 书脊 + 页线 */
function drawBookEmblem(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  scale: number,
  fill: MedalPaint,
  cut: string
) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(scale, scale);
  ctx.fillStyle = fill;
  // 左页
  ctx.beginPath();
  ctx.moveTo(-100, -60);
  ctx.lineTo(-6, -72);
  ctx.lineTo(-6, 66);
  ctx.lineTo(-100, 54);
  ctx.closePath();
  ctx.fill();
  // 右页
  ctx.beginPath();
  ctx.moveTo(6, -72);
  ctx.lineTo(100, -60);
  ctx.lineTo(100, 54);
  ctx.lineTo(6, 66);
  ctx.closePath();
  ctx.fill();
  // 书脊 + 三组页线（底色镂空）
  ctx.fillStyle = cut;
  ctx.fillRect(-4, -72, 8, 140);
  for (let i = 0; i < 3; i++) {
    ctx.fillRect(-86, -32 + i * 27, 62, 5);
    ctx.fillRect(24, -32 + i * 27, 62, 5);
  }
  // 书口厚度
  ctx.fillStyle = fill;
  ctx.fillRect(-104, 68, 208, 10);
  ctx.restore();
}

/** 城市 · 中式城门：飞檐屋顶 + 城墙 + 拱形门洞 */
function drawGateEmblem(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  scale: number,
  fill: MedalPaint,
  cut: string
) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(scale, scale);
  ctx.fillStyle = fill;
  // 屋脊
  ctx.fillRect(-96, -58, 192, 9);
  // 飞檐屋顶（梯形 + 两端翘角）
  ctx.beginPath();
  ctx.moveTo(-112, -14);
  ctx.lineTo(-94, -49);
  ctx.lineTo(94, -49);
  ctx.lineTo(112, -14);
  ctx.closePath();
  ctx.fill();
  // 城墙主体
  ctx.fillRect(-100, -10, 200, 86);
  // 拱形门洞（底色挖空）
  ctx.fillStyle = cut;
  ctx.beginPath();
  ctx.moveTo(-34, 76);
  ctx.lineTo(-34, 14);
  ctx.arc(0, 14, 34, Math.PI, 0);
  ctx.lineTo(34, 76);
  ctx.closePath();
  ctx.fill();
  // 台基线
  ctx.fillStyle = fill;
  ctx.fillRect(-110, 76, 220, 10);
  ctx.restore();
}

/** 按维度分派图标 */
function drawCategoryEmblem(
  ctx: CanvasRenderingContext2D,
  dim: Dim,
  cx: number,
  cy: number,
  scale: number,
  fill: MedalPaint,
  cut: string
) {
  if (dim === 'food') drawFoodEmblem(ctx, cx, cy, scale, fill, cut);
  else if (dim === 'attractions') drawPeakEmblem(ctx, cx, cy, scale, fill, cut);
  else if (dim === 'culture') drawBookEmblem(ctx, cx, cy, scale, fill, cut);
  else drawGateEmblem(ctx, cx, cy, scale, fill, cut);
}

/**
 * 渲染 800×800 类别成就勋章。
 * 与 renderCityBadge 同门：纯前端 Canvas，不请求接口，可直接下载 / 分享。
 */
export async function renderCategoryBadge(dim: Dim, tier: CategoryTier): Promise<HTMLCanvasElement> {
  const S = 800;
  const cx = S / 2;
  const cy = S / 2;
  const canvas = document.createElement('canvas');
  canvas.width = S;
  canvas.height = S;
  const ctx = canvas.getContext('2d');
  if (!ctx) return canvas;

  const p = CATEGORY_PALETTES[tier];
  const ring = CATEGORY_RING_EN[dim];
  const name = CATEGORY_NAME_EN[dim];

  // 天鹅绒底
  const velvet = ctx.createRadialGradient(cx, cy * 0.86, 40, cx, cy, S * 0.78);
  velvet.addColorStop(0, '#16303F');
  velvet.addColorStop(0.55, '#0C1B26');
  velvet.addColorStop(1, '#050B12');
  ctx.fillStyle = velvet;
  ctx.fillRect(0, 0, S, S);

  // 纸纹颗粒（固定种子，保证每次导出一致）
  let seed = 20261121;
  const rnd = () => {
    seed = (seed * 1664525 + 1013904223) % 4294967296;
    return seed / 4294967296;
  };
  ctx.fillStyle = 'rgba(255,255,255,0.05)';
  for (let i = 0; i < 900; i++) {
    const a = rnd() * Math.PI * 2;
    const rr = Math.sqrt(rnd()) * 392;
    ctx.fillRect(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr, 1.4, 1.4);
  }

  const R_OUT = 366;
  const R_RING_IN = 330;

  // 厚度投影
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.75)';
  ctx.shadowBlur = 34;
  ctx.shadowOffsetY = 12;
  ctx.beginPath();
  ctx.arc(cx, cy + 6, R_OUT, 0, Math.PI * 2);
  ctx.fillStyle = '#0A1219';
  ctx.fill();
  ctx.restore();

  // 金属外圈（三档渐变）
  const metal = ctx.createLinearGradient(cx - R_OUT, cy - R_OUT, cx + R_OUT, cy + R_OUT);
  p.metal.forEach((c, i) => metal.addColorStop(i / (p.metal.length - 1), c));
  ctx.beginPath();
  ctx.arc(cx, cy, R_OUT, 0, Math.PI * 2);
  ctx.fillStyle = metal;
  ctx.fill();
  ctx.strokeStyle = 'rgba(30,20,8,0.4)';
  ctx.lineWidth = 1.6;
  [R_OUT - 8, R_OUT - 22].forEach((r) => {
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.stroke();
  });

  // 珐琅盘
  const enamel = ctx.createRadialGradient(cx, cy - 60, 30, cx, cy, R_RING_IN);
  enamel.addColorStop(0, p.enamel[0]);
  enamel.addColorStop(0.6, p.enamel[1]);
  enamel.addColorStop(1, p.enamel[2]);
  ctx.beginPath();
  ctx.arc(cx, cy, R_RING_IN, 0, Math.PI * 2);
  ctx.fillStyle = enamel;
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,235,190,0.18)';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.arc(cx, cy, R_RING_IN - 6, 0, Math.PI * 2);
  ctx.stroke();

  // 橄榄枝
  drawLaurel(ctx, cx, cy + 40, R_RING_IN - 40, p.emblem[1]);

  // 环上弧字
  ctx.fillStyle = p.emblem[0];
  ctx.font = `600 19px ${SANS}`;
  arcText(ctx, `CHINA QUEST · ${ring}`, cx, cy, R_RING_IN - 30, -Math.PI / 2, Math.PI * 0.86);
  // 底部不再排弧字：档位已写在副标题里，再排一圈会和星标/标题挤在一起（实测重叠）。

  // 核心图标：黑色错位浮雕 + 白色高光 + 材质渐变主体
  const emblemGrad = ctx.createLinearGradient(0, cy - 140, 0, cy + 100);
  p.emblem.forEach((c, i) => emblemGrad.addColorStop(i / (p.emblem.length - 1), c));
  const cut = p.enamel[1];
  ctx.save();
  ctx.translate(3, 4);
  drawCategoryEmblem(ctx, dim, cx, cy - 34, 1.3, 'rgba(0,0,0,0.5)', cut);
  ctx.restore();
  ctx.save();
  ctx.translate(-2, -2);
  drawCategoryEmblem(ctx, dim, cx, cy - 34, 1.3, 'rgba(255,248,225,0.6)', cut);
  ctx.restore();
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy - 34, 155, 0, Math.PI * 2);
  ctx.clip();
  drawCategoryEmblem(ctx, dim, cx, cy - 34, 1.3, emblemGrad, cut);
  ctx.restore();

  // 主标题 + 副标题
  ctx.fillStyle = p.emblem[0];
  ctx.textAlign = 'center';
  const nameSize = fitFont(ctx, name, 470, 60, SERIF, '700');
  ctx.font = `700 ${nameSize}px ${SERIF}`;
  ctx.fillText(name, cx, cy + 210);
  ctx.fillStyle = p.emblem[1];
  ctx.font = `600 20px ${SANS}`;
  ctx.fillText(`${p.label} · ${ring} CATEGORY`, cx, cy + 244);

  // 装饰分隔线 + 星级（与副标题分层，不再压字）
  ctx.fillStyle = p.emblem[1];
  ctx.fillRect(cx - 60, cy + 263, 120, 2);
  const stars = categoryStarsOf(tier);
  const gap = 48;
  const sx = cx - ((stars - 1) * gap) / 2;
  for (let i = 0; i < stars; i++) {
    drawMedalStar(ctx, sx + i * gap, cy + 294, 16, p.emblem[0]);
  }

  return canvas;
}
