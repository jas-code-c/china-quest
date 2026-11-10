'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import dynamic from 'next/dynamic';
import { useTranslations } from 'next-intl';
import CheckinButton from './CheckinButton';
import CommentSection from '@/components/CommentSection';
import AddRouteToTrip from '@/components/AddRouteToTrip';
import type { RouteSeed } from '@/lib/my-trips';
import ItemModal from './ItemModal';
import WeatherCard from './WeatherCard';
import { useCheckins } from '@/lib/checkins';
import type { Route, RouteItem } from './types';

const MapView = dynamic(() => import('./MapView'), { ssr: false });

const TYPE_ICON: Record<string, string> = {
  attractions: '📍',
  food: '🍜',
  culture: '🏛️',
  tech: '🤖',
  shopping: '🛍️'
};

// 类型专属色：tech 用「极客蓝」#007AFF（Tech Blue），其余保持中性
const TYPE_ACCENT: Record<string, string> = {
  tech: '#007AFF'
};

export default function RouteDetailClient({
  route,
  coord,
  locale,
  tripSeed
}: {
  route: Route;
  coord: [number, number] | null;
  locale: string;
  /** 由服务端构造的「官方路线 → 个人行程」种子（只含 itemKey 与时段） */
  tripSeed: RouteSeed;
}) {
  const t = useTranslations();
  const [modalItem, setModalItem] = useState<RouteItem | null>(null);
  const checkedSet = useCheckins();

  const slotLabel = (key: string | null) => (key ? t(key as any) : '');

  // 进度条：总条目数 + 已打卡数（本地 localStorage，客户端实时计算）
  const itemKeys = useMemo(() => {
    const set = new Set<string>();
    if (route.hasDayPlan && route.daysPlan) {
      route.daysPlan.forEach((d) => d.slots.forEach((s) => s.items.forEach((i) => set.add(i.key))));
    } else {
      route.groups.forEach((g) => g.items.forEach((i) => set.add(i.key)));
    }
    return set;
  }, [route]);

  const checkedCount = checkedSet.filter((c) => itemKeys.has(c.itemKey)).length;
  const total = route.total || itemKeys.size;
  const pct = total ? Math.round((checkedCount / total) * 100) : 0;

  return (
    <main className="mx-auto max-w-3xl px-4 pb-16">
      <Link
        href={`/${locale}`}
        className="mb-4 inline-flex items-center gap-1 text-sm text-glaze hover:underline"
      >
        <span className="rtl:rotate-180">←</span> {t('web_back')}
      </Link>

      <header className="mb-6">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h1 className="text-2xl font-bold text-ink">{route.name}</h1>
            <p className="mt-1 text-gray-500">
              {route.city} · {route.daysText} · {route.difficulty}
            </p>
          </div>
          {/* 右上角天气：cityId → 和风 LocationID → /api/weather；失败自动兜底 --° */}
          <div className="shrink-0 pt-0.5">
            <WeatherCard cityId={route.cityId} lang={locale} cityName={route.city} />
          </div>
        </div>
        {route.desc ? <p className="mt-3 text-sm leading-relaxed text-gray-600">{route.desc}</p> : null}

        {/* 打卡进度条 */}
        <div className="mt-4">
          <div className="mb-1 flex items-center justify-between text-xs text-gray-500">
            <span>{t('web_checkin_progress')}</span>
            <span>{t('checkin_count', { a: checkedCount, b: total })}</span>
          </div>
          <div className="h-2 w-full overflow-hidden rounded-full bg-gray-100">
            <div
              className="h-full bg-glaze transition-all"
              style={{ width: pct + '%' }}
            />
          </div>

          {/* 官方路线 → 个人行程：深拷贝一份，后续编辑与官方数据完全隔离 */}
          <AddRouteToTrip seed={tripSeed} />
        </div>
      </header>

      <section className="mb-8">
        <h2 className="mb-2 text-sm font-semibold uppercase tracking-wide text-gray-400">{t('web_map')}</h2>
        <MapView coord={coord} name={route.city} cityId={route.cityId} provinceCode={route.province} />
      </section>

      {route.hasDayPlan && route.daysPlan ? (
        route.daysPlan.map((day) => (
          <section key={day.day} className="mb-6">
            <h2 className="mb-2 text-lg font-semibold text-ink">{t('web_day', { n: day.day })}</h2>
            {day.slots.map((slot) => (
              <div key={slot.key} className="mb-3">
                {slot.labelKey ? (
                  <p className="mb-1 text-xs font-medium text-gray-400">{slotLabel(slot.labelKey)}</p>
                ) : null}
                <div className="space-y-2">
                  {slot.items.map((item) => (
                    <div
                      key={item.id}
                      className="flex items-center gap-3 rounded-xl bg-white p-3 shadow-sm"
                      style={
                        TYPE_ACCENT[item.type]
                          ? { borderLeft: `3px solid ${TYPE_ACCENT[item.type]}` }
                          : undefined
                      }
                    >
                      <span
                        className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-lg"
                        style={
                          TYPE_ACCENT[item.type]
                            ? { backgroundColor: `${TYPE_ACCENT[item.type]}1A` }
                            : undefined
                        }
                      >
                        {TYPE_ICON[item.type] || '•'}
                      </span>
                      <button type="button" className="min-w-0 flex-1 text-left" onClick={() => setModalItem(item)}>
                        <p className="truncate font-medium text-ink">{item.name}</p>
                      </button>
                      <CheckinButton item={item} />
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </section>
        ))
      ) : (
        <section>
          {route.groups.map((g) => (
            <div key={g.type} className="mb-4">
              <h2 className="mb-2 text-lg font-semibold text-ink">{g.title}</h2>
              <div className="space-y-2">
                {g.items.map((item) => (
                  <div
                    key={item.id}
                    className="flex items-center gap-3 rounded-xl bg-white p-3 shadow-sm"
                    style={
                      TYPE_ACCENT[item.type]
                        ? { borderLeft: `3px solid ${TYPE_ACCENT[item.type]}` }
                        : undefined
                    }
                  >
                    <span
                      className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-lg"
                      style={
                        TYPE_ACCENT[item.type]
                          ? { backgroundColor: `${TYPE_ACCENT[item.type]}1A` }
                          : undefined
                      }
                    >
                      {TYPE_ICON[item.type] || '•'}
                    </span>
                    <button type="button" className="min-w-0 flex-1 text-left" onClick={() => setModalItem(item)}>
                      <p className="truncate font-medium text-ink">{item.name}</p>
                    </button>
                    <CheckinButton item={item} />
                  </div>
                ))}
              </div>
            </div>
          ))}
        </section>
      )}

      {/* 旅行者留言：与分享页共用同一套组件，targetId 用路线 id */}
      <CommentSection targetId={`route_${route.id}`} className="mt-6" />

      <ItemModal item={modalItem} open={!!modalItem} onClose={() => setModalItem(null)} />
    </main>
  );
}
