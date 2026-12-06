'use client';

import type { AnchorHTMLAttributes, KeyboardEvent, MouseEvent } from 'react';

type Props = AnchorHTMLAttributes<HTMLAnchorElement> & { href: string };

/**
 * 联盟链接：SSR / 爬虫看到的只是占位 href，真实 tp.media 地址只在用户主动交互时写入 DOM。
 * 这样搜索引擎与扫描器无法从 HTML 里拿到联盟 URL，避免产生虚假 click。
 */
export default function AffiliateLink({ href, children, onClick, onKeyDown, ...props }: Props) {
  const activate = (el: HTMLAnchorElement) => {
    if (el.getAttribute('href') !== href) el.setAttribute('href', href);
  };

  return (
    <a
      {...props}
      href="#"
      data-affiliate="1"
      onPointerDown={(e) => activate(e.currentTarget)}
      onMouseDown={(e) => activate(e.currentTarget)}
      onAuxClick={(e) => activate(e.currentTarget)}
      onClick={(e: MouseEvent<HTMLAnchorElement>) => {
        activate(e.currentTarget);
        onClick?.(e);
      }}
      onKeyDown={(e: KeyboardEvent<HTMLAnchorElement>) => {
        if (e.key === 'Enter' || e.key === ' ') activate(e.currentTarget);
        onKeyDown?.(e);
      }}
    >
      {children}
    </a>
  );
}
