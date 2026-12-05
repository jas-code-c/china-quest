'use client';

// 分享落地页：只读渲染别人的行程 + 复制到我的行程 + 留言区
import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useLocale, useMessages, useTranslations } from 'next-intl';
import { useRouter } from 'next/navigation';
import {
  cityOfKey,
  entryKey,
  sortEntriesForDisplay,
  slotOf,
  tripCities,
  writeTrips,
  readTrips,
  type Trip
} from '@/lib/my-trips';
import { copySharedTrip, fetchSharedTrip, tripsCloudEnabled } from '@/lib/trips-cloud';
import { useAuthUser } from '@/lib/cloudbase';
import CommentSection from '@/components/CommentSection';

interface PoiInfo {
  name: string;
  type: string;
  city: string;
}

const TYPE_ICON: Record<string, string> = {
  attractions: '📍',
  food: '🍜',
  culture: '🏛️',
  shopping: '🛍️'
};

const ICON_TO_VEHICLE: Record<string, string> = {
  '✈️': 'plane',
  '🚄': 'train',
  '🚌': 'bus',
  '🚕': 'taxi'
};

export default function ShareTripClient({ shareId }: { shareId: string }) {
  const t = useTranslations();
  // 词库已在 Provider 里，直接按 key 取 POI 名称，避免再去打接口
  const messages = useMessages() as unknown as Record<string, unknown>;
  const textOf = (key: string) => (typeof messages[key] === 'string' ? (messages[key] as string) : '');
  const locale = useLocale();
  const router = useRouter();
  const user = useAuthUser();

  const [trip, setTrip] = useState<Trip | null>(null);
  const [owner, setOwner] = useState('');
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [poi, setPoi] = useState<Record<string, PoiInfo>>({});
  const [cityNames, setCityNames] = useState<Record<string, string>>({});
  const [notice, setNotice] = useState('');
  const [copying, setCopying] = useState(false);

  useEffect(() => {
    let alive = true;
    (async () => {
      const res = await fetchSharedTrip(shareId);
      if (!alive) return;
      if (!res) {
        setNotFound(true);
        setLoading(false);
        return;
      }
      setTrip(res.trip);
      setOwner(res.owner);
      setLoading(false);

      // 拉取涉及城市的 POI 名称（按需，不阻塞首屏）
      const cities = tripCities(res.trip);
      const entries = await Promise.all(
        cities.map(async (cid) => {
          try {
            const r = await fetch(`/api/city-items?routeId=${encodeURIComponent(cid)}&locale=${encodeURIComponent(locale)}`);
            if (!r.ok) return null;
            const d = await r.json();
            return { cid, city: String(d.city || cid), items: Array.isArray(d.items) ? d.items : [] };
          } catch {
            return null;
          }
        })
      );
      if (!alive) return;
      setPoi((prev) => {
        const next = { ...prev };
        for (const e of entries) {
          if (!e) continue;
          for (const it of e.items) next[it.key] = { name: it.name, type: it.type, city: e.city };
        }
        return next;
      });
      setCityNames((prev) => {
        const next = { ...prev };
        for (const e of entries) if (e) next[e.cid] = e.city;
        return next;
      });
    })();
    return () => {
      alive = false;
    };
  }, [shareId, locale]);

  const copyToMyTrips = async () => {
    if (!trip || copying) return;
    if (!user) {
      setNotice(t('share_copy_need_login'));
      window.dispatchEvent(new CustomEvent('tt-open-signin'));
      return;
    }
    if (!tripsCloudEnabled()) {
      setNotice(t('share_copy_need_login'));
      return;
    }

    setCopying(true);
    setNotice('');
    const copied = await copySharedTrip(trip, t('share_copy_to_my'));
    if (!copied) {
      setNotice(t('comments_failed'));
      setCopying(false);
      return;
    }
    writeTrips([copied, ...readTrips()]);
    router.push(`/${locale}/my-trip?trip=${encodeURIComponent(copied.tripId)}`);
  };

  if (loading) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-20 text-center text-sm text-gray-400">{t('share_loading')}</div>
    );
  }

  if (notFound || !trip) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-20 text-center">
        <p className="text-3xl" aria-hidden="true">🔗</p>
        <p className="mt-3 text-sm text-gray-500">{t('share_not_found')}</p>
        <Link href={`/${locale}`} className="mt-4 inline-block text-sm text-glaze hover:underline">
          {t('web_back')}
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl px-4 pb-20 pt-8">
      <Link href={`/${locale}`} className="mb-4 inline-flex items-center gap-1 text-sm text-glaze hover:underline">
        <span className="rtl:rotate-180" aria-hidden="true">←</span> {t('web_back')}
      </Link>

      <header className="mb-5">
        <div className="mb-1 flex flex-wrap items-center gap-2">
          <span className="rounded-full bg-glaze/10 px-2 py-0.5 text-[10px] font-medium text-glaze">{t('share_readonly')}</span>
          <span className="text-[11px] text-gray-400">{t('share_by', { name: owner || t('share_anonymous') })}</span>
        </div>
        <h1 className="font-serif-cn text-2xl font-semibold text-ink sm:text-3xl">{trip.title || t('trip_untitled')}</h1>
        <p className="mt-1 text-[12px] text-gray-500">
          {tripCities(trip)
            .map((c) => cityNames[c] || textOf(`route_${c}_city`) || c)
            .join(' · ')}{' '}
          · {t('share_total_days', { n: trip.days.length })}
        </p>
      </header>

      <div className="flex flex-col gap-4">
        {trip.days.map((d) => {
          const display = sortEntriesForDisplay(d.items);
          return (
            <article key={d.day} className="rounded-xl border border-gray-200 bg-white/80 p-3 shadow-sm sm:p-4">
              <h2 className="mb-2 text-sm font-semibold text-ink">{t('web_day', { n: d.day })}</h2>
              {display.length === 0 ? (
                <p className="rounded-lg bg-gray-50 px-3 py-4 text-center text-[12px] text-gray-400">{t('mytrip_empty_day')}</p>
              ) : (
                <ul className="flex flex-col gap-1.5">
                  {display.map((entry) => {
                    const key = entryKey(entry);
                    const item = typeof entry === 'string' ? null : entry;

                    // ① 跨城交通：只有 type === 'transport' 才走这条
                    if (item?.type === 'transport') {
                      // 城市名优先用接口回来的名字，其次词库里的 route_<id>_city，最后才退回 id
                      const cityLabel = (cid?: string) =>
                        cid ? cityNames[cid] || textOf(`route_${cid}_city`) || cid : '';
                      const from = cityLabel(item.fromCity);
                      const to = cityLabel(item.toCity);
                      const vehicle = ICON_TO_VEHICLE[item.icon || '']
                        ? t(`mytrip_vehicle_${ICON_TO_VEHICLE[item.icon!]}`)
                        : '';
                      const text =
                        from && to
                          ? `${vehicle || item.customName}：${from} → ${to}`
                          : from
                            ? `${vehicle || item.customName}：${from} →`
                            : to
                              ? `${vehicle || item.customName}：→ ${to}`
                              : item.customName || key;
                      return (
                        <li key={key} className="flex items-center gap-2 rounded-lg border border-gray-200 bg-gray-100/80 px-2 py-2" data-no-checkin="transport">
                          <span aria-hidden="true" className="text-[14px] leading-none">{item.icon || '🚄'}</span>
                          <span className="min-w-0 flex-1 truncate text-[12px] font-medium text-gray-600">{text}</span>
                        </li>
                      );
                    }

                    // ② 库内 POI：旧数据是纯字符串；带时段的新数据是 { type:'poi', customName:'', slot } 对象。
                    //    之前用「是不是对象」判断 POI/自定义，导致这类对象 customName 为空 → 整行文字全空（白板）。
                    const isPoi = key.startsWith('route_');
                    const label = isPoi
                      ? poi[key]?.name || textOf(key) || item?.customName || key
                      : item?.customName || textOf(key) || key;
                    const icon = isPoi ? TYPE_ICON[poi[key]?.type || ''] || '📍' : item?.icon || '✨';
                    const cid = isPoi ? cityOfKey(key) : null;
                    const cityName = cid ? cityNames[cid] || textOf(`route_${cid}_city`) || '' : '';

                    return (
                      <li key={key} className="flex items-center gap-2 rounded-lg border border-gray-100 bg-white px-2 py-2" data-no-checkin={isPoi ? undefined : 'custom'}>
                        <span aria-hidden="true" className="text-[13px] leading-none">{icon}</span>
                        {cityName ? (
                          <span className="shrink-0 rounded bg-glaze/8 px-1.5 py-0.5 text-[10px] font-medium text-glaze">{cityName}</span>
                        ) : null}
                        <span className="min-w-0 flex-1 truncate text-[13px] text-ink">{label}</span>
                        {slotOf(entry) ? (
                          <span className="shrink-0 rounded bg-[#F1EDE3] px-1.5 py-0.5 text-[9.5px] font-medium text-gray-500">
                            {t(`mytrip_slot_${slotOf(entry)}`)}
                          </span>
                        ) : null}
                      </li>
                    );
                  })}
                </ul>
              )}
            </article>
          );
        })}
      </div>

      {notice ? (
        <div className="mt-4 rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-[12px] text-amber-800">{notice}</div>
      ) : null}

      <button
        type="button"
        onClick={copyToMyTrips}
        disabled={copying}
        className="mt-5 w-full rounded-xl bg-glaze px-4 py-3 text-sm font-semibold text-white transition hover:bg-glaze-dark disabled:opacity-50"
      >
        📋 {copying ? t('share_loading') : t('share_copy_to_my')}
      </button>

      <CommentSection targetId={`trip_share_${shareId}`} className="mt-5" />
    </div>
  );
}
