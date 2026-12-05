'use client';

// components/TravelTips.tsx —— 路线详情页的「出行前必看」贴士
//
// 季节/穿衣按区域气候带（西藏、青海按高原）；机场、高铁站、花季来自
// data/city-travel-info.js 的 全量城市手工数据。文案全走 17 语 next-intl。
//
// 2026-11 改版：机场 / 高铁站从「底部一行小灰字」升级成与「最佳季节」并列的高亮卡片。
// 老外规划行程时最先找的就是「飞哪个机场、坐哪个站」，压在最后 10px 灰字里等于没写。
// 没有手工数据的城市回落到原来的通用交通贴士，不出现空卡。

import type { ReactNode } from 'react';
import Link from 'next/link';
import { Backpack, CalendarDays, Flower2, Plane, Shirt, TicketCheck, TrainFront } from 'lucide-react';
import { useTranslations, useLocale } from 'next-intl';
import { CITY_TRAVEL_INFO } from '@/data/city-travel-info.js';

type Zone = 'north' | 'east' | 'south' | 'west';

const REGION_ZONE: Record<string, Zone> = {
  huabei: 'north',
  dongbei: 'north',
  huadong: 'east',
  huazhong: 'east',
  huanan: 'south',
  xinan: 'south',
  xibei: 'west'
};

function zoneOf(region?: string, province?: string | null): Zone {
  // 西藏 / 青海虽划在西南/西北，气候按高原处理
  if (province === 'xizang' || province === 'qinghai') return 'west';
  return REGION_ZONE[region || ''] || 'east';
}

/** 卡片骨架：白底图标块 + 浅色底卡。机场 / 高铁与「最佳季节」同一规格，只是多一行小标题 */
function Card({
  icon: Icon,
  color,
  soft,
  label,
  children,
  strong = false
}: {
  icon: typeof Plane;
  color: string;
  soft: string;
  label?: string;
  children: ReactNode;
  strong?: boolean;
}) {
  return (
    <div
      className={
        'flex gap-2.5 rounded-xl border p-3 ' +
        (strong ? 'border-glaze/20 shadow-[0_1px_2px_rgba(43,91,132,0.06)]' : 'border-black/[0.04]')
      }
      style={{ backgroundColor: soft }}
    >
      <span
        className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white"
        style={{ color }}
        aria-hidden="true"
      >
        <Icon size={16} strokeWidth={1.9} />
      </span>
      <div className="min-w-0 flex-1">
        {label ? <p className="text-[10px] font-semibold uppercase tracking-wide text-gray-500">{label}</p> : null}
        <div className={(label ? 'mt-0.5 ' : '') + 'text-[11.5px] leading-relaxed text-gray-600'}>{children}</div>
      </div>
    </div>
  );
}

export default function TravelTips({
  cityId,
  region,
  province
}: {
  cityId: string;
  region?: string;
  province?: string | null;
}) {
  const t = useTranslations();
  const locale = useLocale();
  const zone = zoneOf(region, province);
  const info = (CITY_TRAVEL_INFO as Record<string, { airport: string; rail: string; bloom: string; bloomKind: string }>)[cityId];

  /** 高危预约城市：北京故宫 / 西安兵马俑 / 拉萨布达拉宫——在「出行前必看」末尾给极小提示 */
  const bookingNoteKey =
    cityId === 'bj' || cityId === 'beijing'
      ? 'travel_tips_booking_bj'
      : cityId === 'xian' || cityId === "xi'an"
        ? 'travel_tips_booking_xian'
        : cityId === 'lasa' || cityId === 'lhasa'
          ? 'travel_tips_booking_lasa'
          : null;

  return (
    <section className="mb-8 rounded-2xl bg-white p-4 shadow-sm">
      <h2 className="mb-3 text-sm font-semibold text-ink">{t('travel_tips_title')}</h2>
      <div className="grid gap-2.5 sm:grid-cols-2">
        {info ? (
          <>
            <Card icon={Plane} color="#2B5B84" soft="#E8F0F6" label={t('travel_tips_airport')} strong>
              <span className="text-[13px] font-semibold text-ink" dir="ltr">
                {info.airport}
              </span>
            </Card>

            <Card icon={TrainFront} color="#1F7A6B" soft="#E6F2EF" label={t('travel_tips_rail')} strong>
              <span className="text-[13px] font-semibold text-ink" dir="ltr">
                {info.rail}
              </span>
            </Card>
          </>
        ) : (
          <Card icon={TrainFront} color="#2B5B84" soft="#E8F0F6">
            {t('travel_tips_transport')}
          </Card>
        )}

        <Card icon={CalendarDays} color="#D4A843" soft="#FBF4E2">
          {t(`travel_tips_season_${zone}` as any)}
        </Card>

        <Card icon={Shirt} color="#D97736" soft="#FCEEE4">
          {t(`travel_tips_clothing_${zone}` as any)}
          <span className="mt-1 block text-[10.5px] text-gray-400">{t('travel_tips_forecast_hint')}</span>
        </Card>

        {info?.bloom ? (
          <Card icon={Flower2} color="#C4587A" soft="#FBEBF0" label={t('travel_tips_bloom')}>
            <span className="text-ink" dir="ltr">
              {info.bloom}
            </span>{' '}
            · {t(`bloom_${info.bloomKind}` as any)}
          </Card>
        ) : null}

        <Card icon={Backpack} color="#7B5E9B" soft="#F0EBF6">
          {t('travel_tips_pack')}
        </Card>
      </div>

      {/* 城市专属预约提示：极小的文字链接，锚到 FAQ 的实名预约条目 */}
      {bookingNoteKey ? (
        <p className="mt-3 flex flex-wrap items-center gap-1.5 border-t border-[#EAE3D4] pt-2.5 text-[11px] leading-relaxed text-[#6B7A88]">
          <TicketCheck size={13} className="shrink-0 text-glaze" aria-hidden="true" />
          <span>{t(bookingNoteKey as any)}</span>
          <Link
            href={`/${locale}/faq#faq-booking`}
            className="font-semibold text-glaze underline-offset-2 hover:underline"
          >
            {t('travel_tips_read_guide')} →
          </Link>
        </p>
      ) : null}
    </section>
  );
}
