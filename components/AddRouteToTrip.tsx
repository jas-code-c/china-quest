'use client';

// components/AddRouteToTrip.tsx —— 官方路线「添加到我的行程」
//
// 只做三件事：
//   1) 用 tripFromRoute(seed) 深拷贝出一份独立行程（不带任何 route 对象引用）
//   2) 已复制过同名/同路线 → 先弹二次确认，避免狂点生成一堆重复行程
//   3) 保存后给 Toast，可一键去 /my-trip 编辑
import { useCallback, useState } from 'react';
import Link from 'next/link';
import { useLocale, useTranslations } from 'next-intl';
import ModalCloseButton from './ModalCloseButton';
import { hasRouteCopy, readTrips, tripFromRoute, writeTrips, type RouteSeed } from '@/lib/my-trips';
import { tripsCloudEnabled, upsertCloudTrip } from '@/lib/trips-cloud';

export default function AddRouteToTrip({ seed }: { seed: RouteSeed }) {
  const t = useTranslations();
  const locale = useLocale();

  const [dupOpen, setDupOpen] = useState(false);
  const [savedId, setSavedId] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const create = useCallback(async () => {
    if (busy) return;
    setBusy(true);
    setDupOpen(false);

    try {
      const trip = tripFromRoute(seed);
      writeTrips([trip, ...readTrips()]);

      // 已登录才同步云端；失败不影响本地可用
      if (tripsCloudEnabled()) {
        const cloudId = await upsertCloudTrip(trip);
        if (cloudId) {
          const next = readTrips().map((x) => (x.tripId === trip.tripId ? { ...x, cloudId } : x));
          writeTrips(next);
        }
      }

      setSavedId(trip.tripId);
      window.setTimeout(() => setSavedId(null), 7000);
    } finally {
      setBusy(false);
    }
  }, [busy, seed]);

  const onClick = () => {
    if (hasRouteCopy(readTrips(), seed.routeId, seed.title)) {
      setDupOpen(true);
      return;
    }
    void create();
  };

  return (
    <>
      <button
        type="button"
        onClick={onClick}
        disabled={busy || !seed.days.length}
        className="mt-3 inline-flex items-center gap-1.5 rounded-full border border-glaze/40 bg-glaze/[0.06] px-3.5 py-1.5 text-xs font-semibold text-glaze transition hover:bg-glaze hover:text-white disabled:opacity-45"
      >
        <span aria-hidden="true">＋</span>
        {t('route_add_to_trip')}
      </button>

      {/* 重复添加二次确认 */}
      {dupOpen ? (
        <div
          className="fixed inset-0 z-[1400] flex items-center justify-center bg-black/45 px-4"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) setDupOpen(false);
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-label={t('route_add_to_trip')}
            className="tt-modal-panel relative rounded-2xl bg-white p-5 pt-8 shadow-2xl"
          >
            <ModalCloseButton onClose={() => setDupOpen(false)} className="absolute end-3 top-3" />
            <p className="text-sm leading-relaxed text-gray-700">{t('route_duplicate_warning')}</p>
            <p className="mt-1 truncate text-[11px] text-gray-400">{seed.title}</p>
            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setDupOpen(false)}
                className="rounded-lg px-3 py-1.5 text-sm text-gray-500 transition hover:bg-gray-100"
              >
                {t('mytrip_cancel')}
              </button>
              <button
                type="button"
                onClick={() => void create()}
                className="rounded-lg bg-glaze px-4 py-1.5 text-sm font-semibold text-white transition hover:bg-glaze-dark"
              >
                {t('route_duplicate_confirm')}
              </button>
            </div>
          </div>
        </div>
      ) : null}

      {/* 添加成功 Toast */}
      {savedId ? (
        <div
          role="status"
          className="fixed inset-x-4 bottom-20 z-[1200] mx-auto flex max-w-md items-center justify-between gap-3 rounded-xl bg-emerald-600 px-3.5 py-2.5 text-[12px] font-medium text-white shadow-lg sm:bottom-24"
        >
          <span className="min-w-0 flex-1">{t('route_added_toast')}</span>
          <Link
            href={`/${locale}/my-trip?trip=${encodeURIComponent(savedId)}`}
            className="shrink-0 font-semibold underline underline-offset-2 hover:no-underline"
          >
            {t('mytrip_goto')}
          </Link>
        </div>
      ) : null}
    </>
  );
}
