'use client';

import AffiliateLink from '@/components/AffiliateLink';
import { useState } from 'react';
import Link from 'next/link';
import { parseFaqRich, splitBold } from '@/lib/faq-rich';
import { goHref } from '@/lib/affiliate-go';

export interface FaqItem {
  id: string;
  q: string;
  a: string;
  /** 可选：答案末尾的跳转按钮（如酒店指南的 Read Full Hotel Guide） */
  cta?: { label: string; href: string };
  /** 联盟导流链接只传 program+query，真实 URL 在客户端计算，避免 SSR HTML 泄露给爬虫 */
  links?: Array<{ label: string; program: 'klook' | 'tripTours' | 'train'; query?: string }>;
}

/**
 * GEO 要点：
 * - 语义结构用 <dl>/<dt>/<dd>，问题与答案是机器可读的对应关系
 * - **答案始终保留在 DOM 里**（用 grid-rows 折叠，而不是 display:none / hidden 属性），
 *   否则部分抓取器会认为答案不存在
 * - 每条 <dt> 带锚点 id，便于被引用到具体问题
 */
export default function FaqAccordion({ items, defaultOpen = 0 }: { items: FaqItem[]; defaultOpen?: number }) {
  const [open, setOpen] = useState<number | null>(defaultOpen);

  return (
    <dl className="divide-y divide-[#EAE3D4]">
      {items.map((item, i) => {
        const expanded = open === i;
        const panelId = `faq-panel-${item.id}`;
        const btnId = `faq-btn-${item.id}`;

        return (
          <div key={item.id} className="group">
            <dt id={item.id} className="scroll-mt-24">
              <button
                id={btnId}
                type="button"
                aria-expanded={expanded}
                aria-controls={panelId}
                onClick={() => setOpen(expanded ? null : i)}
                className="flex w-full items-start gap-3 py-4 text-start transition-colors hover:text-glaze focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-glaze/30 focus-visible:ring-offset-2 focus-visible:ring-offset-[#F3EFE6] sm:py-5"
              >
                <span
                  aria-hidden="true"
                  className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-md font-serif text-[13px] font-semibold transition-colors ${
                    expanded ? 'bg-glaze text-white' : 'bg-glaze/8 text-glaze'
                  }`}
                >
                  Q
                </span>

                <span
                  className={`flex-1 text-[15px] font-semibold leading-relaxed transition-colors sm:text-base ${
                    expanded ? 'text-glaze' : 'text-ink'
                  }`}
                >
                  {item.q}
                </span>

                <svg
                  viewBox="0 0 24 24"
                  aria-hidden="true"
                  className={`mt-1 h-4 w-4 shrink-0 text-gray-400 transition-transform duration-300 ${
                    expanded ? 'rotate-180 text-glaze' : ''
                  }`}
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={2}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="m6 9 6 6 6-6" />
                </svg>
              </button>
            </dt>

            <dd
              id={panelId}
              aria-labelledby={btnId}
              className={`grid transition-all duration-300 ease-out ${
                expanded ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'
              }`}
            >
              <div className="overflow-hidden">
                <div className="flex gap-3 pb-5 ps-0 sm:pb-6">
                  <span
                    aria-hidden="true"
                    className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-[#EAE3D4] font-serif text-[13px] font-semibold text-[#6B5B3E]"
                  >
                    A
                  </span>
                  <div className="flex-1">
                    {(() => {
                      const rich = parseFaqRich(item.a);
                      if (!rich) {
                        return (
                          <p className="text-[14px] leading-[1.85] text-[#3C4A57] sm:text-[15px]">{item.a}</p>
                        );
                      }
                      // 结构化答案：引导句 + <ul> 点阵（景点名加粗）+ 注释，行高/间距按 prose 风格。
                      // 语义用 <ul>/<li>，抓取器可读；emoji 仅作视觉锚点，aria-hidden。
                      return (
                        <div className="space-y-2.5 text-[14px] leading-[1.8] text-[#3C4A57] sm:text-[15px]">
                          <p className="font-semibold text-ink">{rich.lead}</p>
                          <ul className="list-none space-y-2.5 ps-0">
                            {rich.items.map((it, ii) => (
                              <li key={`${it.title}-${ii}`} className="flex gap-2.5">
                                <span aria-hidden="true" className="mt-[1px] shrink-0 text-[16px] leading-none">
                                  {it.emoji}
                                </span>
                                <span className="flex-1">
                                  <strong className="font-semibold text-ink">{it.title}</strong>
                                  <span className="text-[#3C4A57]"> — </span>
                                  {splitBold(it.body).map((seg, si) =>
                                    seg.bold ? (
                                      <strong key={si} className="font-semibold text-ink">
                                        {seg.text}
                                      </strong>
                                    ) : (
                                      <span key={si}>{seg.text}</span>
                                    )
                                  )}
                                  {it.tip ? (
                                    <span className="mt-0.5 block text-[13px] italic leading-relaxed text-[#6B7A88]">
                                      {splitBold(it.tip).map((seg, si) =>
                                        seg.bold ? (
                                          <strong key={si} className="font-semibold not-italic">
                                            {seg.text}
                                          </strong>
                                        ) : (
                                          <span key={si}>{seg.text}</span>
                                        )
                                      )}
                                    </span>
                                  ) : null}
                                </span>
                              </li>
                            ))}
                          </ul>
                          {rich.note ? (
                            <p className="border-t border-[#EAE3D4] pt-2.5 text-[12.5px] italic leading-relaxed text-[#6B7A88]">
                              {splitBold(rich.note).map((part, pi) =>
                                part.bold ? (
                                  <strong key={pi} className="font-semibold not-italic text-[#4F6472]">
                                    {part.text}
                                  </strong>
                                ) : (
                                  <span key={pi}>{part.text}</span>
                                )
                              )}
                            </p>
                          ) : null}
                        </div>
                      );
                    })()}
                    {item.cta ? (
                      <Link
                        href={item.cta.href}
                        className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-glaze px-4 py-2 text-[13px] font-semibold text-white shadow-sm transition hover:bg-glaze-dark"
                      >
                        {item.cta.label}
                        <span aria-hidden="true">→</span>
                      </Link>
                    ) : null}
                    {item.links && item.links.length ? (
                      <div className="mt-3 flex flex-wrap gap-2">
                        {item.links.map((link, li) => (
                          <AffiliateLink
                            key={`${link.label}-${li}`}
                            href={goHref(
                              (link.program === 'klook'
                                ? 'klook'
                                : link.program === 'tripTours'
                                  ? 'tripTours'
                                  : 'train') as 'klook' | 'tripTours' | 'train',
                              link.query || ''
                            )}
                            target="_blank"
                            rel="nofollow sponsored"
                            className="inline-flex items-center gap-1.5 rounded-full border border-glaze/40 bg-white px-4 py-2 text-[12.5px] font-semibold text-glaze transition hover:bg-glaze hover:text-white"
                          >
                            {link.label}
                            <span aria-hidden="true">↗</span>
                          </AffiliateLink>
                        ))}
                      </div>
                    ) : null}
                  </div>
                </div>
              </div>
            </dd>
          </div>
        );
      })}
    </dl>
  );
}
