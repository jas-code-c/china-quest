'use client';

import { useRef } from 'react';
import type { AnchorHTMLAttributes, KeyboardEvent, MouseEvent } from 'react';
import {
  getFlightUrl,
  getHotelUrl,
  getKlookUrl,
  getTrainUrl,
  getTripToursUrl,
  getWelcomePickupsUrl
} from '@/lib/affiliates';

type Program = 'hotel' | 'flight' | 'train' | 'tripTours' | 'klook' | 'welcome';
type Props = AnchorHTMLAttributes<HTMLAnchorElement> & {
  /** 客户端组件内部直接算好的 URL（不要从服务端页面传，否则会进 RSC payload） */
  href?: string;
  /** 服务端页面请用 program+query，真实 URL 在浏览器端才拼 */
  program?: Program;
  query?: string;
};

const OPEN_DELAY_MS = 400;

/**
 * 真人行为校验：
 * 1. 事件必须来自浏览器真实输入（isTrusted），dispatchEvent 伪造的一律拒绝；
 * 2. 鼠标/触摸坐标必须落在真实视口内；
 * 3. 键盘触发（Enter/Space）没有坐标，单独按 isTrusted 放行。
 */
function isHumanPointer(e: MouseEvent<HTMLAnchorElement>): boolean {
  if (!e.isTrusted) return false;
  // 键盘 Enter 产生的 click：detail=0 且坐标为 0
  if (e.detail === 0 && e.clientX === 0 && e.clientY === 0) return true;
  if (!Number.isFinite(e.clientX) || !Number.isFinite(e.clientY)) return false;
  return (
    e.clientX >= 0 &&
    e.clientY >= 0 &&
    e.clientX <= window.innerWidth &&
    e.clientY <= window.innerHeight
  );
}

/** 只在客户端拼真实 URL；服务端页面不得把 href 作为 prop 传来（会进 RSC payload） */
function buildAffiliateUrl(program?: Program, query = ''): string {
  switch (program) {
    case 'hotel':
      return getHotelUrl(query);
    case 'flight':
      return getFlightUrl(query);
    case 'train':
      return getTrainUrl(query);
    case 'tripTours':
      return getTripToursUrl(query);
    case 'klook':
      return getKlookUrl(query);
    case 'welcome':
      return getWelcomePickupsUrl(query);
    default:
      return '#';
  }
}

/**
 * 联盟链接终极防误点：
 * - SSR / 渲染期 DOM 里永远只有 href="#"，真实 tp.media 地址不写入任何属性；
 * - 只有可信的人类输入才进入 400ms 延迟跳转；
 * - 机器 dispatchEvent / 视口外坐标 / 无 JS 引擎一律拿不到联盟 URL。
 */
export default function AffiliateLink({ href, program, query, children, onClick, onKeyDown, ...props }: Props) {
  const opening = useRef(false);

  const target = href || buildAffiliateUrl(program, query);

  const openAffiliate = () => {
    if (opening.current) return;
    opening.current = true;
    window.setTimeout(() => {
      const win = window.open(target, '_blank', 'noopener,noreferrer');
      // 弹窗被浏览器拦截时退化为同窗跳转，保证真人不会点不动
      if (!win) window.location.href = target;
      opening.current = false;
    }, OPEN_DELAY_MS);
  };

  return (
    <a
      {...props}
      href="#"
      data-affiliate="1"
      onClick={(e: MouseEvent<HTMLAnchorElement>) => {
        onClick?.(e);
        // 左键 / Ctrl+click / Cmd+click 全部走自己的延迟打开，绝不让浏览器直接拿 href
        e.preventDefault();
        if (!isHumanPointer(e)) return;
        openAffiliate();
      }}
      onAuxClick={(e: MouseEvent<HTMLAnchorElement>) => {
        // 中键新标签页也走同一条路径，且同样要过真人校验
        e.preventDefault();
        if (e.button !== 1 || !isHumanPointer(e)) return;
        openAffiliate();
      }}
      onKeyDown={(e: KeyboardEvent<HTMLAnchorElement>) => {
        onKeyDown?.(e);
        if (e.key !== 'Enter' && e.key !== ' ') return;
        e.preventDefault();
        // 键盘事件没有坐标，只认浏览器真实输入
        if (!e.isTrusted) return;
        openAffiliate();
      }}
    >
      {children}
    </a>
  );
}
