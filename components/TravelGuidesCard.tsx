'use client';

// components/TravelGuidesCard.tsx —— 首页左侧面板底部的「行前必看」入口
//
// 四个核心 Guide 的两列网格：Visa / Hotels / Advance Booking / Shopping。
// 全部是站内链接（FAQ 锚点 + 两篇独立指南），客户端 useTranslations 取当前语种文案。
// 图标用 lucide 线性 SVG（无 emoji），寒假蓝底强调可点。

import Link from 'next/link';
import { useTranslations } from 'next-intl';
import { Bookmark, ExternalLink, Hotel, FileBadge, ShoppingBag, TicketCheck } from 'lucide-react';

type Guide = {
  key: 'guides_visa' | 'guides_hotels' | 'guides_booking' | 'guides_shopping';
  href: (locale: string) => string;
  icon: typeof FileBadge;
  tone: string;
  soft: string;
};

const GUIDES: Guide[] = [
  {
    key: 'guides_visa',
    href: (l) => `/${l}/faq#faq-visa`,
    icon: FileBadge,
    tone: '#2B5B84',
    soft: '#E8F0F6'
  },
  {
    key: 'guides_hotels',
    href: (l) => `/${l}/hotel-guide`,
    icon: Hotel,
    tone: '#7B5E9B',
    soft: '#F0EBF6'
  },
  {
    key: 'guides_booking',
    href: (l) => `/${l}/faq#faq-booking`,
    icon: TicketCheck,
    tone: '#B0812F',
    soft: '#FBF4E2'
  },
  {
    key: 'guides_shopping',
    href: (l) => `/${l}/shopping-guide`,
    icon: ShoppingBag,
    tone: '#D97736',
    soft: '#FCEEE4'
  }
];

export default function TravelGuidesCard({ locale }: { locale: string }) {
  const t = useTranslations();

  return (
    <section className="mt-4 rounded-2xl border border-glaze/15 bg-white p-4 shadow-sm" aria-label={t('guides_title')}>
      <h2 className="mb-3 flex items-center gap-2 text-[13px] font-semibold text-ink">
        <Bookmark size={15} className="text-glaze" aria-hidden="true" />
        {t('guides_title')}
      </h2>

      <div className="grid grid-cols-2 gap-2">
        {GUIDES.map((g) => {
          const Icon = g.icon;
          return (
            <Link
              key={g.key}
              href={g.href(locale)}
              className="group flex items-center gap-2.5 rounded-xl border border-black/[0.04] p-2.5 transition hover:-translate-y-0.5 hover:border-glaze/40 hover:shadow-sm"
              style={{ backgroundColor: g.soft }}
            >
              <span
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white"
                style={{ color: g.tone }}
                aria-hidden="true"
              >
                <Icon size={16} strokeWidth={1.9} />
              </span>
              <span className="min-w-0 flex-1 text-[11.5px] font-semibold leading-snug text-ink group-hover:text-glaze">
                {t(g.key)}
              </span>
              <ExternalLink size={11} className="shrink-0 text-gray-400" aria-hidden="true" />
            </Link>
          );
        })}
      </div>
    </section>
  );
}
