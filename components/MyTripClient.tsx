'use client';

import { useCallback, useEffect, useMemo, useReducer, useRef, useState } from 'react';
import Link from 'next/link';
import { useLocale, useTranslations } from 'next-intl';
import {
  addCityToTrip,
  addDay,
  addEntryToDay,
  cityOfKey,
  createTrip,
  entryKey,
  isTripItem,
  makeItemKey,
  moveItem,
  readTrips,
  removeDay,
  removeItem,
  slotOf,
  sortEntriesForDisplay,
  TRANSPORT_ICONS,
  tripCities,
  usedKeys,
  writeTrips,
  type ItemKind,
  type Slot,
  type Trip,
  type TripDay,
  type TripEntry
} from '@/lib/my-trips';
import CitySelector, { type CityOption } from '@/components/CitySelector';
import { makeShareId, renameTrip, tripTitle } from '@/lib/my-trips';
import { deleteCloudTrip, ensureShareId, fetchCloudTrips, tripsCloudEnabled, upsertCloudTrip } from '@/lib/trips-cloud';
import { isCloudBaseConfigured, useAuthUser } from '@/lib/cloudbase';

interface Poi {
  key: string;
  name: string;
  type: string;
  group: string;
}

/** 口袋区一行：普通 POI 与自建条目统一形状，点选逻辑只有一份 */
interface PocketRow {
  key: string;
  label: string;
  icon: string;
  entry: TripEntry;
  special: boolean;
}

interface State {
  ready: boolean;
  trips: Trip[];
  activeTripId: string;
  /** 按城市缓存口袋 POI，切 Tab 不重复请求 */
  poiByCity: Record<string, Poi[]>;
}

type Action =
  | { type: 'HYDRATE'; trips: Trip[]; activeTripId: string }
  | { type: 'POI_LOADED'; cityId: string; items: Poi[] }
  | { type: 'SELECT_TRIP'; tripId: string }
  | { type: 'NEW_TRIP'; cityId: string; title?: string }
  | { type: 'DELETE_TRIP'; tripId: string }
  | { type: 'RENAME_TRIP'; tripId: string; title: string }
  | { type: 'SET_CLOUD_ID'; tripId: string; cloudId: string }
  | { type: 'SET_SHARE_ID'; tripId: string; shareId: string }
  | { type: 'ADD_CITY'; cityId: string }
  | { type: 'ADD_CUSTOM'; kind: ItemKind; customName: string; icon: string }
  | { type: 'ADD_ENTRY'; day: number; entry: TripEntry }
  | { type: 'REMOVE_ITEM'; day: number; key: string }
  | { type: 'MOVE_ITEM'; day: number; key: string; dir: -1 | 1 }
  | { type: 'ADD_DAY' }
  | { type: 'REMOVE_DAY'; day: number };

function reducer(state: State, action: Action): State {
  const mutateActive = (fn: (t: Trip) => Trip): State => ({
    ...state,
    trips: state.trips.map((t) => (t.tripId === state.activeTripId ? fn(t) : t))
  });

  switch (action.type) {
    case 'HYDRATE':
      return { ...state, ready: true, trips: action.trips, activeTripId: action.activeTripId };
    case 'POI_LOADED':
      return { ...state, poiByCity: { ...state.poiByCity, [action.cityId]: action.items } };
    case 'SELECT_TRIP':
      return { ...state, activeTripId: action.tripId };
    case 'RENAME_TRIP':
      return {
        ...state,
        trips: state.trips.map((t) => (t.tripId === action.tripId ? renameTrip(t, action.title) : t))
      };
    case 'NEW_TRIP': {
      const t = createTrip(action.cityId, 1, action.title);
      return { ...state, trips: [t, ...state.trips], activeTripId: t.tripId };
    }
    case 'DELETE_TRIP': {
      const trips = state.trips.filter((t) => t.tripId !== action.tripId);
      const activeTripId =
        state.activeTripId === action.tripId ? trips[0]?.tripId || '' : state.activeTripId;
      return { ...state, trips, activeTripId };
    }
    case 'SET_CLOUD_ID':
      return {
        ...state,
        trips: state.trips.map((t) => (t.tripId === action.tripId ? { ...t, cloudId: action.cloudId } : t))
      };
    case 'SET_SHARE_ID':
      return {
        ...state,
        trips: state.trips.map((t) => (t.tripId === action.tripId ? { ...t, shareId: action.shareId } : t))
      };
    case 'ADD_CITY':
      return mutateActive((t) => addCityToTrip(t, action.cityId));
    case 'ADD_CUSTOM':
      return mutateActive((t) => ({
        ...t,
        pocket: [
          ...(t.pocket || []),
          {
            key: makeItemKey(action.kind),
            type: action.kind,
            customName: action.customName, // 原样保存，绝不翻译
            icon: action.icon
          }
        ],
        updatedAt: Date.now()
      }));
    case 'ADD_ENTRY':
      return mutateActive((t) => addEntryToDay(t, action.day, action.entry));
    case 'REMOVE_ITEM':
      return mutateActive((t) => removeItem(t, action.day, action.key));
    case 'MOVE_ITEM':
      return mutateActive((t) => moveItem(t, action.day, action.key, action.dir));
    case 'ADD_DAY':
      return mutateActive((t) => addDay(t));
    case 'REMOVE_DAY':
      return mutateActive((t) => removeDay(t, action.day));
    default:
      return state;
  }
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

const VEHICLES = ['plane', 'train', 'bus', 'taxi'] as const;

/** 下拉选项统一截断，避免超长标题撑破布局（原生 option 不支持 CSS 省略号） */
function ellipsize(text: string, max = 24): string {
  const s = String(text || '');
  return s.length > max ? `${s.slice(0, max - 1)}…` : s;
}

export default function MyTripClient({ cities }: { cities: CityOption[] }) {
  const t = useTranslations();
  const locale = useLocale();

  const [state, dispatch] = useReducer(reducer, {
    ready: false,
    trips: [],
    activeTripId: '',
    poiByCity: {}
  });

  const [openKey, setOpenKey] = useState<string | null>(null);
  const popRef = useRef<HTMLDivElement>(null);
  const inFlight = useRef<Set<string>>(new Set());

  const [cityModal, setCityModal] = useState(false);
  const [activePocketCity, setActivePocketCity] = useState<string>('');

  /** 弹窗：custom / transport / null */
  const [dialog, setDialog] = useState<'custom' | 'transport' | null>(null);
  const [customName, setCustomName] = useState('');
  const [vehicle, setVehicle] = useState<(typeof VEHICLES)[number]>('train');
  const [note, setNote] = useState('');
  const [formError, setFormError] = useState('');

  /** 登录态（决定云端同步 / 分享） */
  const user = useAuthUser();
  const [deleteTarget, setDeleteTarget] = useState<Trip | null>(null);
  const [shareUrl, setShareUrl] = useState('');
  const [shareBusy, setShareBusy] = useState(false);
  const [copied, setCopied] = useState(false);
  const [notice, setNotice] = useState('');
  /** 行程标题原位编辑 */
  const [editingTitle, setEditingTitle] = useState(false);
  const [titleDraft, setTitleDraft] = useState('');
  const syncTimer = useRef<number | null>(null);

  const trip = state.trips.find((x) => x.tripId === state.activeTripId) || null;

  // 行程涉及的所有城市（不再依赖单一 cityId）
  const tabCities = useMemo(() => (trip ? tripCities(trip) : []), [trip]);
  const tabKey = tabCities.join(',');

  const cityById = useMemo(() => new Map(cities.map((c) => [c.id, c])), [cities]);
  const cityLabel = useCallback((id: string) => cityById.get(id)?.city || id, [cityById]);

  // ① 首屏：先渲染本地，登录用户再异步合并云端（云端较新者胜出）
  useEffect(() => {
    let alive = true;
    const params = new URLSearchParams(window.location.search);
    const qCity = params.get('city') || '';
    const qTrip = params.get('trip') || '';

    const local = readTrips();
    const fallback = cities.some((c) => c.id === 'bj') ? 'bj' : cities[0]?.id || 'bj';

    if (local.length) {
      const active = local.find((x) => x.tripId === qTrip) || local[0];
      dispatch({ type: 'HYDRATE', trips: local, activeTripId: active.tripId });
    } else {
      const fresh = createTrip(qCity || fallback, 1, t('trip_new_title'));
      dispatch({ type: 'HYDRATE', trips: [fresh], activeTripId: fresh.tripId });
    }

    if (!tripsCloudEnabled()) return;

    (async () => {
      const cloud = await fetchCloudTrips();
      if (!alive || !cloud || !cloud.length) return;

      const map = new Map(local.map((x) => [x.tripId, x] as const));
      for (const c of cloud) {
        const l = map.get(c.tripId);
        if (!l || (c.updatedAt || 0) >= (l.updatedAt || 0)) map.set(c.tripId, c);
      }
      const merged = [...map.values()].sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0));
      const active = merged.find((x) => x.tripId === qTrip) || merged[0];
      dispatch({ type: 'HYDRATE', trips: merged, activeTripId: active.tripId });
      writeTrips(merged);
    })();

    return () => {
      alive = false;
    };
  }, [cities, user?.uid]); // eslint-disable-line react-hooks/exhaustive-deps

  // ② 落盘（HYDRATE 之前不写，避免空数组覆盖已存数据）
  useEffect(() => {
    if (!state.ready) return;
    writeTrips(state.trips);
  }, [state.ready, state.trips]);

  // ②-b 已登录：把当前行程防抖同步到 CloudBase（900ms 内多次编辑只同步一次）
  useEffect(() => {
    if (!state.ready || !tripsCloudEnabled()) return;
    const cur = state.trips.find((x) => x.tripId === state.activeTripId);
    if (!cur) return;

    if (syncTimer.current) window.clearTimeout(syncTimer.current);
    syncTimer.current = window.setTimeout(async () => {
      const cloudId = await upsertCloudTrip(cur);
      if (cloudId && cloudId !== cur.cloudId) {
        dispatch({ type: 'SET_CLOUD_ID', tripId: cur.tripId, cloudId });
      }
    }, 900);

    return () => {
      if (syncTimer.current) window.clearTimeout(syncTimer.current);
    };
  }, [state.ready, state.activeTripId, state.trips]);

  // ③ Tab 城市变化时，把当前选中城市校正到有效值
  useEffect(() => {
    if (!tabCities.length) return;
    if (!tabCities.includes(activePocketCity)) setActivePocketCity(tabCities[0]);
  }, [tabKey]); // eslint-disable-line react-hooks/exhaustive-deps

  // ③-b 切换行程时退出标题编辑，避免把 A 的名字写到 B 上
  useEffect(() => {
    setEditingTitle(false);
  }, [state.activeTripId]);

  // ④ 按需拉取每座城市的 POI（带在途去重，切 Tab 不重复请求）
  useEffect(() => {
    for (const cid of tabCities) {
      if (state.poiByCity[cid] || inFlight.current.has(cid)) continue;
      inFlight.current.add(cid);
      fetch(`/api/city-items?routeId=${encodeURIComponent(cid)}&locale=${encodeURIComponent(locale)}`)
        .then((r) => (r.ok ? r.json() : Promise.reject(new Error(String(r.status)))))
        .then((data) => dispatch({ type: 'POI_LOADED', cityId: cid, items: data.items || [] }))
        .catch(() => dispatch({ type: 'POI_LOADED', cityId: cid, items: [] }))
        .finally(() => inFlight.current.delete(cid));
    }
  }, [tabKey, locale, state.poiByCity]); // eslint-disable-line react-hooks/exhaustive-deps

  // ⑤ 浮层 / 弹窗：点外部、Esc 关闭
  useEffect(() => {
    if (!openKey && !dialog) return;
    const onDown = (e: PointerEvent) => {
      if (openKey && popRef.current && !popRef.current.contains(e.target as Node)) setOpenKey(null);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpenKey(null);
        setDialog(null);
      }
    };
    document.addEventListener('pointerdown', onDown, true);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('pointerdown', onDown, true);
      document.removeEventListener('keydown', onKey);
    };
  }, [openKey, dialog]);

  const scheduled = useMemo(() => (trip ? usedKeys(trip) : new Set<string>()), [trip]);
  const showCityTags = tabCities.length > 1;

  const poiRows = useMemo<PocketRow[]>(
    () =>
      (state.poiByCity[activePocketCity] || [])
        .filter((i) => !scheduled.has(i.key))
        .map((i) => ({
          key: i.key,
          label: i.name,
          icon: TYPE_ICON[i.type] || '📍',
          entry: i.key,
          special: false
        })),
    [state.poiByCity, activePocketCity, scheduled]
  );

  const customRows = useMemo<PocketRow[]>(
    () =>
      (trip?.pocket || []).map((it) => ({
        key: it.key,
        label: it.customName,
        icon: it.type === 'custom' ? '✨' : it.icon || '🚄',
        entry: it,
        special: true
      })),
    [trip]
  );

  const addTo = useCallback((row: PocketRow, day: number) => {
    dispatch({ type: 'ADD_ENTRY', day, entry: row.entry });
    setOpenKey(null);
  }, []);

  const pickCity = useCallback((cityId: string) => {
    dispatch({ type: 'ADD_CITY', cityId });
    setActivePocketCity(cityId);
  }, []);

  const openDialog = (kind: 'custom' | 'transport') => {
    setCustomName('');
    setVehicle('train');
    setNote('');
    setFormError('');
    setOpenKey(null);
    setDialog(kind);
  };

  const submitDialog = () => {
    if (dialog === 'custom') {
      const name = customName.trim();
      if (!name) {
        setFormError(t('mytrip_name_required'));
        return;
      }
      dispatch({ type: 'ADD_CUSTOM', kind: 'custom', customName: name, icon: '✨' });
    } else {
      const label = t(`mytrip_vehicle_${vehicle}`);
      const extra = note.trim();
      dispatch({
        type: 'ADD_CUSTOM',
        kind: 'transport',
        customName: extra ? `${label} · ${extra}` : label,
        icon: TRANSPORT_ICONS[vehicle] || '🚄'
      });
    }
    setDialog(null);
  };

  /** 提交标题：空值或未变更则取消 */
  const commitTitle = () => {
    if (!trip) {
      setEditingTitle(false);
      return;
    }
    const next = titleDraft.trim().slice(0, 40);
    if (next) dispatch({ type: 'RENAME_TRIP', tripId: trip.tripId, title: next });
    setEditingTitle(false);
  };

  /** 复制到剪贴板（失败静默） */
  const copyText = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setNotice(text);
    }
  };

  /** 分享：未登录先引导登录；已登录则复用/生成 shareId 并展示链接 */
  const openShare = async () => {
    if (!trip || shareBusy) return;
    if (!tripsCloudEnabled()) {
      setNotice(t('share_need_login'));
      window.dispatchEvent(new CustomEvent('tt-open-signin'));
      return;
    }

    setShareBusy(true);
    setNotice('');
    try {
      // 先确保云端有这条行程，避免 ensureShareId 与防抖同步各自新增一份
      let base = trip;
      if (!base.cloudId) {
        const cid = await upsertCloudTrip(base);
        if (cid) {
          base = { ...base, cloudId: cid };
          dispatch({ type: 'SET_CLOUD_ID', tripId: trip.tripId, cloudId: cid });
        }
      }

      let sid = base.shareId || '';
      if (!sid) {
        sid = makeShareId();
        const next = await ensureShareId(base, sid);
        sid = next.shareId || sid;
        dispatch({ type: 'SET_SHARE_ID', tripId: trip.tripId, shareId: sid });
        if (next.cloudId) dispatch({ type: 'SET_CLOUD_ID', tripId: trip.tripId, cloudId: next.cloudId });
      }
      // 分享链接前缀：正式环境用 NEXT_PUBLIC_SITE_URL（= https://joinchinaquest.com），
      // 本地/预览没配变量时退回当前 origin，避免本地测试生成线上地址
      const shareBase = (process.env.NEXT_PUBLIC_SITE_URL || window.location.origin).replace(/\/+$/, '');
      setShareUrl(`${shareBase}/${locale}/share/${sid}`);
    } finally {
      setShareBusy(false);
    }
  };

  /** 删除当前行程：本地立即移除，云端异步删 */
  const confirmDelete = () => {
    const target = deleteTarget;
    if (!target) return;
    setDeleteTarget(null);
    dispatch({ type: 'DELETE_TRIP', tripId: target.tripId });
    if (target.cloudId) void deleteCloudTrip(target.cloudId);
  };

  if (!state.ready) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-16">
        <div className="mx-auto h-6 w-6 animate-spin rounded-full border-2 border-glaze/25 border-t-glaze/70" />
      </div>
    );
  }

  // 全部删完：给出空状态，而不是渲染一个坏掉的编辑器
  if (!state.trips.length) {
    return (
      <div className="mx-auto max-w-6xl px-4 pb-24 pt-8">
        <Link href={`/${locale}`} className="mb-4 inline-flex items-center gap-1 text-sm text-glaze hover:underline">
          <span className="rtl:rotate-180" aria-hidden="true">←</span> {t('web_back')}
        </Link>
        <header className="mb-6">
          <h1 className="font-serif-cn text-2xl font-semibold text-ink sm:text-3xl">{t('mytrip_title')}</h1>
          <p className="mt-1 text-sm text-gray-500">{t('mytrip_sub')}</p>
        </header>
        <div className="rounded-2xl border border-dashed border-gray-300 bg-white/70 px-6 py-14 text-center">
          <div className="mb-3 text-3xl" aria-hidden="true">🧳</div>
          <p className="mb-5 text-sm text-gray-500">{t('trip_empty')}</p>
          <div className="flex flex-wrap items-center justify-center gap-2">
            <button
              type="button"
              onClick={() => dispatch({ type: 'NEW_TRIP', cityId: 'bj', title: t('trip_new_title') })}
              className="rounded-full bg-glaze px-4 py-2 text-sm font-semibold text-white transition hover:bg-glaze-dark"
            >
              ＋ {t('mytrip_new_trip')}
            </button>
            <Link href={`/${locale}`} className="rounded-full border border-glaze/40 px-4 py-2 text-sm font-medium text-glaze transition hover:bg-glaze/5">
              {t('ai_fab')}
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-4 pb-24 pt-8">
      <Link href={`/${locale}`} className="mb-4 inline-flex items-center gap-1 text-sm text-glaze hover:underline">
        <span className="rtl:rotate-180" aria-hidden="true">←</span> {t('web_back')}
      </Link>

      <header className="mb-6">
        <h1 className="font-serif-cn text-2xl font-semibold text-ink sm:text-3xl">{t('mytrip_title')}</h1>
        <p className="mt-1 text-sm text-gray-500">{t('mytrip_sub')}</p>
      </header>

      {/* 行程条：切换 / 删除 / 分享 / 同步状态 */}
      <div className="mb-6 rounded-xl border border-gray-200 bg-white/70 p-3">
        <div className="flex flex-wrap items-center gap-2">
          <label className="flex min-w-0 items-center gap-1.5 text-xs font-medium text-gray-500">
            {t('mytrip_trip')}
            <select
              value={state.activeTripId}
              onChange={(e) => dispatch({ type: 'SELECT_TRIP', tripId: e.target.value })}
              aria-label={t('mytrip_trip')}
              className="max-w-[220px] truncate text-ellipsis rounded-lg border border-gray-200 bg-white px-2 py-1.5 text-sm text-ink outline-none focus:border-glaze/50"
            >
              {state.trips.map((tr, i) => {
                const base = tripTitle(tr, t('trip_untitled'));
                const dup = state.trips.filter((x) => tripTitle(x, t('trip_untitled')) === base).length > 1;
                return (
                  <option key={tr.tripId} value={tr.tripId}>
                    {ellipsize(dup ? `${base} #${i + 1}` : base, 24)}
                  </option>
                );
              })}
            </select>
          </label>

          {/* 当前行程标题：点击原位编辑 */}
          {trip ? (
            editingTitle ? (
              <div className="flex min-w-0 items-center gap-1">
                <input
                  autoFocus
                  value={titleDraft}
                  maxLength={40}
                  onChange={(e) => setTitleDraft(e.target.value)}
                  onBlur={commitTitle}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      commitTitle();
                    }
                    if (e.key === 'Escape') {
                      e.preventDefault();
                      setEditingTitle(false);
                    }
                  }}
                  aria-label={t('trip_rename')}
                  placeholder={t('trip_name_placeholder')}
                  className="w-[180px] rounded-lg border border-glaze/50 bg-white px-2 py-1.5 text-sm text-ink outline-none"
                />
                <button
                  type="button"
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={commitTitle}
                  className="shrink-0 rounded-lg bg-glaze px-2 py-1.5 text-[11px] font-semibold text-white transition hover:bg-glaze-dark"
                >
                  {t('trip_save_name')}
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => {
                  setTitleDraft(tripTitle(trip, t('trip_untitled')));
                  setEditingTitle(true);
                }}
                title={t('trip_rename')}
                className="group flex min-w-0 items-center gap-1 rounded-lg border border-transparent px-1.5 py-1 text-sm font-semibold text-ink transition hover:border-gray-200 hover:bg-white"
              >
                <span className="max-w-[200px] truncate">{tripTitle(trip, t('trip_untitled'))}</span>
                <span aria-hidden="true" className="text-[11px] opacity-40 transition group-hover:opacity-100">
                  ✏️
                </span>
              </button>
            )
          ) : null}

          <button
            type="button"
            onClick={() => trip && setDeleteTarget(trip)}
            disabled={!trip}
            className="rounded-full border border-red-200 px-2.5 py-1.5 text-xs font-medium text-red-600 transition hover:bg-red-50 disabled:opacity-40"
          >
            🗑️ {t('trip_delete')}
          </button>

          <button
            type="button"
            onClick={openShare}
            disabled={!trip || shareBusy}
            className="rounded-full border border-glaze/40 px-2.5 py-1.5 text-xs font-semibold text-glaze transition hover:bg-glaze hover:text-white disabled:opacity-40"
          >
            {shareBusy ? t('share_loading') : `🔗 ${t('share_button')}`}
          </button>

          <span className="rounded-full bg-gray-100 px-2 py-0.5 text-[10px] text-gray-500">
            {tripsCloudEnabled() ? t('trip_synced') : t('trip_local_only')}
          </span>

          <div className="ms-auto flex items-center gap-2">
            <button
              type="button"
              onClick={() => setCityModal(true)}
              className="rounded-full border border-glaze/40 px-3 py-1.5 text-xs font-semibold text-glaze transition hover:bg-glaze hover:text-white"
            >
              ＋ {t('mytrip_add_city')}
            </button>
            <button
              type="button"
              onClick={() => dispatch({ type: 'NEW_TRIP', cityId: tabCities[0] || 'bj', title: t('trip_new_title') })}
              className="rounded-full border border-gray-300 px-3 py-1.5 text-xs font-medium text-gray-600 transition hover:bg-gray-50"
            >
              ＋ {t('mytrip_new_trip')}
            </button>
          </div>
        </div>

        {/* 未登录提示 + 已含城市摘要 */}
        <div className="mt-2 flex flex-wrap items-center gap-2 border-t border-gray-100 pt-2">
          {!tripsCloudEnabled() ? (
            <button
              type="button"
              onClick={() => window.dispatchEvent(new CustomEvent('tt-open-signin'))}
              className="text-[11px] text-glaze underline-offset-2 hover:underline"
            >
              {isCloudBaseConfigured() ? t('trip_sync_hint') : t('trip_local_only')}
            </button>
          ) : null}
          <span className="text-[11px] text-gray-400">{t('mytrip_city_tabs')}：</span>
          <div className="flex min-w-0 flex-wrap gap-1">
            {tabCities.map((id) => (
              <button
                key={id}
                type="button"
                onClick={() => setActivePocketCity(id)}
                className="rounded-full bg-glaze/8 px-2 py-0.5 text-[11px] font-medium text-glaze transition hover:bg-glaze/15"
              >
                {cityLabel(id)}
              </button>
            ))}
          </div>
        </div>
      </div>

      {notice ? (
        <div className="mb-4 rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-[12px] text-amber-800">{notice}</div>
      ) : null}

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-[320px_1fr]">
        {/* 口袋区 */}
        <section aria-label={t('mytrip_pocket')} className="order-2 lg:order-1">
          <div className="lg:sticky lg:top-20">
            <div className="mb-2 flex items-center justify-between">
              <h2 className="text-sm font-semibold text-ink">{t('mytrip_pocket')}</h2>
              <span className="text-[11px] text-gray-400">{poiRows.length + customRows.length}</span>
            </div>

            {/* 城市 Tab：横向滑动，紧凑不占垂直空间 */}
            <div className="mb-2 flex items-center gap-1 overflow-x-auto pb-1" role="tablist" aria-label={t('mytrip_city_tabs')}>
              {tabCities.map((id) => (
                <button
                  key={id}
                  type="button"
                  role="tab"
                  aria-selected={activePocketCity === id}
                  onClick={() => setActivePocketCity(id)}
                  className={`shrink-0 whitespace-nowrap rounded-full px-2.5 py-1 text-[11.5px] font-medium transition ${
                    activePocketCity === id
                      ? 'bg-glaze text-white shadow-sm'
                      : 'border border-gray-200 bg-white text-gray-600 hover:border-glaze/40 hover:text-glaze'
                  }`}
                >
                  {cityLabel(id)}
                </button>
              ))}
              <button
                type="button"
                onClick={() => setCityModal(true)}
                aria-label={t('mytrip_add_city')}
                className="shrink-0 rounded-full border border-dashed border-glaze/50 px-2.5 py-1 text-[12px] font-semibold text-glaze transition hover:bg-glaze/5"
              >
                ＋
              </button>
            </div>

            <p className="mb-2 text-[11px] text-gray-400">{t('mytrip_pocket_hint')}</p>

            <div className="mb-2 grid grid-cols-2 gap-1.5 pe-12 sm:pe-0">
              <button type="button" onClick={() => openDialog('custom')} className="rounded-lg border border-glaze/25 bg-white px-2 py-1.5 text-[11.5px] font-medium text-glaze transition hover:bg-glaze/5">
                ＋ {t('mytrip_add_custom')}
              </button>
              <button type="button" onClick={() => openDialog('transport')} className="rounded-lg border border-gray-300 bg-white px-2 py-1.5 text-[11.5px] font-medium text-gray-600 transition hover:bg-gray-50">
                ＋ {t('mytrip_add_transport')}
              </button>
            </div>

            <div className="max-h-[340px] overflow-y-auto rounded-xl border border-gray-200 bg-white/70 p-2 lg:max-h-[60vh]">
              {!state.poiByCity[activePocketCity] && !customRows.length ? (
                <div className="flex h-24 items-center justify-center">
                  <span className="h-5 w-5 animate-spin rounded-full border-2 border-glaze/25 border-t-glaze/70" />
                </div>
              ) : poiRows.length === 0 && customRows.length === 0 ? (
                <p className="px-2 py-6 text-center text-[12px] text-gray-400">{t('mytrip_pocket_empty')}</p>
              ) : (
                <>
                  {poiRows.length ? (
                    <ul className="flex flex-col gap-1">
                      {poiRows.map((row) => (
                        <PocketItem key={row.key} row={row} open={openKey === row.key} onToggle={() => setOpenKey(openKey === row.key ? null : row.key)} onAdd={(d) => addTo(row, d)} days={trip?.days || []} popRef={popRef} />
                      ))}
                    </ul>
                  ) : (
                    <p className="px-2 py-3 text-center text-[11px] text-gray-400">{t('mytrip_pocket_empty')}</p>
                  )}

                  {customRows.length ? (
                    <>
                      <p className="mt-2 border-t border-gray-100 px-2 pt-2 text-[10px] font-semibold uppercase tracking-wide text-gray-400">{t('mytrip_custom_group')}</p>
                      <ul className="mt-1 flex flex-col gap-1">
                        {customRows.map((row) => (
                          <PocketItem key={row.key} row={row} open={openKey === row.key} onToggle={() => setOpenKey(openKey === row.key ? null : row.key)} onAdd={(d) => addTo(row, d)} days={trip?.days || []} popRef={popRef} />
                        ))}
                      </ul>
                    </>
                  ) : null}
                </>
              )}
            </div>
          </div>
        </section>

        {/* 排期区 */}
        <section aria-label={t('mytrip_title')} className="order-1 lg:order-2">
          <div className="flex flex-col gap-4">
            {trip?.days.map((d) => (
              <DayCard
                key={d.day}
                day={d}
                allItems={state.poiByCity}
                showCityTags={showCityTags}
                cityLabel={cityLabel}
                canRemoveDay={(trip?.days.length || 0) > 1}
                onMove={(key, dir) => dispatch({ type: 'MOVE_ITEM', day: d.day, key, dir })}
                onRemove={(key) => dispatch({ type: 'REMOVE_ITEM', day: d.day, key })}
                onRemoveDay={() => dispatch({ type: 'REMOVE_DAY', day: d.day })}
              />
            ))}

            <button type="button" onClick={() => dispatch({ type: 'ADD_DAY' })} className="rounded-xl border border-dashed border-glaze/30 py-3 text-sm font-medium text-glaze/80 transition hover:border-glaze/60 hover:bg-glaze/5 hover:text-glaze">
              ＋ {t('mytrip_add_day')}
            </button>
          </div>
        </section>
      </div>

      {/* 城市选择弹窗 */}
      {cityModal ? (
        <CitySelector cities={cities} added={tabCities} onPick={pickCity} onClose={() => setCityModal(false)} />
      ) : null}

      {/* 新增条目弹窗 */}
      {dialog ? (
        <div className="fixed inset-0 z-[1300] flex items-center justify-center bg-black/40 px-4" onMouseDown={(e) => { if (e.target === e.currentTarget) setDialog(null); }}>
          <div role="dialog" aria-modal="true" aria-label={t(dialog === 'custom' ? 'mytrip_dialog_custom' : 'mytrip_dialog_transport')} className="w-full max-w-sm rounded-2xl bg-white p-5 shadow-2xl">
            <h2 className="text-base font-semibold text-ink">{t(dialog === 'custom' ? 'mytrip_dialog_custom' : 'mytrip_dialog_transport')}</h2>

            {dialog === 'custom' ? (
              <label className="mt-4 block">
                <span className="mb-1 block text-[11px] font-medium text-gray-500">{t('mytrip_dialog_custom')}</span>
                <input autoFocus value={customName} onChange={(e) => { setCustomName(e.target.value); setFormError(''); }} onKeyDown={(e) => { if (e.key === 'Enter') submitDialog(); }} placeholder={t('mytrip_custom_placeholder')} className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm text-ink outline-none focus:border-glaze/50" />
              </label>
            ) : (
              <>
                <label className="mt-4 block">
                  <span className="mb-1 block text-[11px] font-medium text-gray-500">{t('mytrip_vehicle')}</span>
                  <div className="grid grid-cols-4 gap-1.5">
                    {VEHICLES.map((v) => (
                      <button key={v} type="button" onClick={() => setVehicle(v)} className={`flex flex-col items-center gap-0.5 rounded-lg border px-1 py-2 text-[10px] transition ${vehicle === v ? 'border-glaze bg-glaze/8 text-glaze' : 'border-gray-200 text-gray-600 hover:bg-gray-50'}`}>
                        <span className="text-base leading-none" aria-hidden="true">{TRANSPORT_ICONS[v]}</span>
                        {t(`mytrip_vehicle_${v}`)}
                      </button>
                    ))}
                  </div>
                </label>
                <label className="mt-3 block">
                  <span className="mb-1 block text-[11px] font-medium text-gray-500">{t('mytrip_transport_note')}</span>
                  <input value={note} onChange={(e) => setNote(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') submitDialog(); }} placeholder={t('mytrip_transport_note')} className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm text-ink outline-none focus:border-glaze/50" />
                </label>
              </>
            )}

            {formError ? <p className="mt-2 text-[11px] text-red-600">{formError}</p> : null}

            <div className="mt-5 flex justify-end gap-2">
              <button type="button" onClick={() => setDialog(null)} className="rounded-lg px-3 py-1.5 text-sm text-gray-500 transition hover:bg-gray-100">{t('mytrip_cancel')}</button>
              <button type="button" onClick={submitDialog} className="rounded-lg bg-glaze px-4 py-1.5 text-sm font-semibold text-white transition hover:bg-glaze-dark">{t('mytrip_add')}</button>
            </div>
          </div>
        </div>
      ) : null}

      {/* 删除行程二次确认 */}
      {deleteTarget ? (
        <div className="fixed inset-0 z-[1400] flex items-center justify-center bg-black/45 px-4" onMouseDown={(e) => { if (e.target === e.currentTarget) setDeleteTarget(null); }}>
          <div role="dialog" aria-modal="true" aria-label={t('trip_delete')} className="w-full max-w-sm rounded-2xl bg-white p-5 shadow-2xl">
            <h2 className="text-base font-semibold text-ink">🗑️ {t('trip_delete')}</h2>
            <p className="mt-2 text-sm leading-relaxed text-gray-600">{t('trip_delete_confirm')}</p>
            <p className="mt-1 truncate text-[11px] text-gray-400">{tripTitle(deleteTarget, t('trip_untitled'))}</p>
            <div className="mt-5 flex justify-end gap-2">
              <button type="button" onClick={() => setDeleteTarget(null)} className="rounded-lg px-3 py-1.5 text-sm text-gray-500 transition hover:bg-gray-100">{t('mytrip_cancel')}</button>
              <button type="button" onClick={confirmDelete} className="rounded-lg bg-red-600 px-4 py-1.5 text-sm font-semibold text-white transition hover:bg-red-700">{t('trip_delete_action')}</button>
            </div>
          </div>
        </div>
      ) : null}

      {/* 分享链接弹窗 */}
      {shareUrl ? (
        <div className="fixed inset-0 z-[1400] flex items-center justify-center bg-black/45 px-4" onMouseDown={(e) => { if (e.target === e.currentTarget) setShareUrl(''); }}>
          <div role="dialog" aria-modal="true" aria-label={t('share_title')} className="w-full max-w-md rounded-2xl bg-white p-5 shadow-2xl">
            <h2 className="text-base font-semibold text-ink">🔗 {t('share_title')}</h2>
            <p className="mt-1 text-[11px] leading-relaxed text-gray-500">{t('share_hint')}</p>
            <input
              readOnly
              value={shareUrl}
              onFocus={(e) => e.currentTarget.select()}
              className="mt-3 w-full rounded-lg border border-gray-200 bg-[#FBF9F5] px-3 py-2 text-[12px] text-ink outline-none"
            />
            <div className="mt-4 flex justify-end gap-2">
              <button type="button" onClick={() => setShareUrl('')} className="rounded-lg px-3 py-1.5 text-sm text-gray-500 transition hover:bg-gray-100">{t('mytrip_cancel')}</button>
              <button type="button" onClick={() => copyText(shareUrl)} className="rounded-lg bg-glaze px-4 py-1.5 text-sm font-semibold text-white transition hover:bg-glaze-dark">
                {copied ? t('share_copied') : t('share_copy')}
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}

/** 口袋区单条 + 选天浮层 */
function PocketItem({ row, open, onToggle, onAdd, days, popRef }: { row: PocketRow; open: boolean; onToggle: () => void; onAdd: (day: number) => void; days: TripDay[]; popRef: React.RefObject<HTMLDivElement> }) {
  const t = useTranslations();
  return (
    <li className="relative">
      <button type="button" onClick={onToggle} aria-expanded={open} className={`flex w-full items-center gap-2 rounded-lg px-2 py-2 text-start text-[13px] text-ink transition hover:bg-glaze/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-glaze/30 ${row.special ? 'bg-[#F7F4EC]/60' : ''}`}>
        <span aria-hidden="true" className="text-[13px] leading-none">{row.icon}</span>
        <span className="min-w-0 flex-1 truncate">{row.label}</span>
        <span aria-hidden="true" className="text-gray-300">＋</span>
      </button>

      {open ? (
        <div ref={popRef} role="dialog" aria-label={t('mytrip_pick_day')} className="absolute inset-x-0 top-full z-30 mt-1 rounded-xl border border-gray-200 bg-white p-1.5 shadow-xl">
          <p className="px-2 py-1 text-[10px] font-semibold uppercase tracking-wide text-gray-400">{t('mytrip_pick_day')}</p>
          <div className="grid grid-cols-2 gap-1">
            {days.map((d) => (
              <button key={d.day} type="button" onClick={() => onAdd(d.day)} className="rounded-lg px-2 py-1.5 text-start text-[12px] text-ink transition hover:bg-glaze/8 hover:text-glaze">
                {t('web_day', { n: d.day })}<span className="ms-1 text-[10px] text-gray-400">{d.items.length}</span>
              </button>
            ))}
            <button type="button" onClick={() => onAdd(Math.max(0, ...days.map((d) => d.day)) + 1)} className="col-span-2 rounded-lg bg-glaze/5 px-2 py-1.5 text-start text-[12px] font-medium text-glaze transition hover:bg-glaze/10">
              ＋ {t('mytrip_new_day')}
            </button>
          </div>
        </div>
      ) : null}
    </li>
  );
}

function DayCard({
  day, allItems, showCityTags, cityLabel, canRemoveDay, onMove, onRemove, onRemoveDay
}: {
  day: TripDay;
  allItems: Record<string, Poi[]>;
  showCityTags: boolean;
  cityLabel: (id: string) => string;
  canRemoveDay: boolean;
  onMove: (key: string, dir: -1 | 1) => void;
  onRemove: (key: string) => void;
  onRemoveDay: () => void;
}) {
  const t = useTranslations();

  /** 跨城市缓存里查 POI 名（不受当前 Tab 影响） */
  const lookup = useMemo(() => {
    const m = new Map<string, Poi>();
    for (const list of Object.values(allItems)) for (const p of list) m.set(p.key, p);
    return m;
  }, [allItems]);

  /** 按时段分组的稳定排序；旧数据（无 slot）顺序完全不变 */
  const display = useMemo(() => sortEntriesForDisplay(day.items), [day.items]);

  const slotChip = (slot?: Slot) =>
    slot ? (
      <span className="shrink-0 rounded bg-[#F1EDE3] px-1.5 py-0.5 text-[9.5px] font-medium leading-4 text-gray-500">
        {t(`mytrip_slot_${slot}`)}
      </span>
    ) : null;

  return (
    <article className="rounded-xl border border-gray-200 bg-white/80 p-3 shadow-sm sm:p-4">
      <header className="mb-2 flex items-center justify-between">
        <h2 className="text-sm font-semibold text-ink">{t('web_day', { n: day.day })}</h2>
        <div className="flex items-center gap-2">
          <span className="text-[11px] text-gray-400">{day.items.length}</span>
          {canRemoveDay ? (
            <button type="button" onClick={onRemoveDay} title={t('mytrip_remove_day')} aria-label={t('mytrip_remove_day')} className="rounded-md p-1 text-gray-300 transition hover:bg-red-50 hover:text-red-500">
              <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round"><path d="M18 6 6 18M6 6l12 12" /></svg>
            </button>
          ) : null}
        </div>
      </header>

      {day.items.length === 0 ? (
        <p className="rounded-lg bg-gray-50 px-3 py-4 text-center text-[12px] text-gray-400">{t('mytrip_empty_day')}</p>
      ) : (
        <ul className="flex flex-col gap-1.5">
          {display.map((entry, i) => {
            const key = entryKey(entry);
            // poi 型条目是「带 slot 的库内 POI」，按普通 POI 渲染（有图标/城市 Tag）
            const special = isTripItem(entry) && entry.type !== 'poi';

            // 交通节点：灰色条带；跨城时显示「高铁：北京 → 西安」
            if (special && entry.type === 'transport') {
              const from = entry.fromCity ? cityLabel(entry.fromCity) : '';
              const to = entry.toCity ? cityLabel(entry.toCity) : '';
              const vehicleLabel = ICON_TO_VEHICLE[entry.icon || ''] ? t(`mytrip_vehicle_${ICON_TO_VEHICLE[entry.icon!]}`) : '';
              // 只有出发地或只有目的地时不要拼出「— → 日喀则」这种占位符
              const routeText =
                from && to
                  ? `${vehicleLabel || entry.customName}：${from} → ${to}`
                  : from
                    ? `${vehicleLabel || entry.customName}：${from} →`
                    : to
                      ? `${vehicleLabel || entry.customName}：→ ${to}`
                      : entry.customName;

              return (
                <li key={key} className="flex items-center gap-2 rounded-lg border border-gray-200 bg-gray-100/80 px-2 py-2" data-no-checkin="transport" title={entry.customName}>
                  <span aria-hidden="true" className="text-[14px] leading-none">{entry.icon || '🚄'}</span>
                  {slotChip(slotOf(entry))}
                  <span className="min-w-0 flex-1 truncate text-[12px] font-medium text-gray-600">{routeText}</span>
                  <Controls index={i} total={display.length} onMove={(dir) => onMove(key, dir)} onRemove={() => onRemove(key)} />
                </li>
              );
            }

            const poi = lookup.get(key);
            const label = special ? entry.customName : poi?.name || (isTripItem(entry) ? entry.customName : '') || key;
            const icon = special ? entry.icon || '✨' : TYPE_ICON[poi?.type || ''] || '📍';
            const poiCity = special ? null : cityOfKey(key);

            return (
              <li
                key={key}
                // 自建条目没有 itemKey，整行不绑定任何打卡/景点详情弹窗
                data-no-checkin={special ? 'custom' : undefined}
                className="flex items-center gap-2 rounded-lg border border-gray-100 bg-white ps-2 pe-12 py-2 sm:pe-2"
              >
                <span aria-hidden="true" className="text-[13px] leading-none">{icon}</span>
                {slotChip(slotOf(entry))}
                {showCityTags && poiCity ? (
                  <span className="shrink-0 rounded bg-glaze/8 px-1.5 py-0.5 text-[10px] font-medium text-glaze">{cityLabel(poiCity)}</span>
                ) : null}
                <span className="min-w-0 flex-1 truncate text-[13px] text-ink">{label}</span>
                <Controls index={i} total={display.length} onMove={(dir) => onMove(key, dir)} onRemove={() => onRemove(key)} />
              </li>
            );
          })}
        </ul>
      )}
    </article>
  );
}

function Controls({ index, total, onMove, onRemove }: { index: number; total: number; onMove: (dir: -1 | 1) => void; onRemove: () => void }) {
  const t = useTranslations();
  return (
    <div className="flex shrink-0 items-center gap-0.5">
      <IconBtn label={t('mytrip_move_up')} disabled={index === 0} onClick={() => onMove(-1)} path="M12 19V5M5 12l7-7 7 7" />
      <IconBtn label={t('mytrip_move_down')} disabled={index === total - 1} onClick={() => onMove(1)} path="M12 5v14M5 12l7 7 7-7" />
      <IconBtn label={t('mytrip_remove')} onClick={onRemove} path="M18 6 6 18M6 6l12 12" danger />
    </div>
  );
}

function IconBtn({ label, onClick, path, disabled, danger }: { label: string; onClick: () => void; path: string; disabled?: boolean; danger?: boolean }) {
  return (
    <button type="button" onClick={onClick} disabled={disabled} title={label} aria-label={label} className={`rounded-md p-1.5 transition disabled:cursor-not-allowed disabled:opacity-25 ${danger ? 'text-gray-400 hover:bg-red-50 hover:text-red-500' : 'text-gray-400 hover:bg-glaze/8 hover:text-glaze'}`}>
      <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth={1.9} strokeLinecap="round" strokeLinejoin="round"><path d={path} /></svg>
    </button>
  );
}
