'use client';

import AffiliateLink from '@/components/AffiliateLink';
import { useCallback, useEffect, useMemo, useReducer, useRef, useState } from 'react';
import Link from 'next/link';
import { goHref } from '@/lib/affiliate-go';
import { useLocale, useMessages, useTranslations } from 'next-intl';
import ModalCloseButton from './ModalCloseButton';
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
  removeCityFromTrip,
  usedKeys,
  writeTrips,
  type ItemKind,
  type Slot,
  type Trip,
  type TripDay,
  type TripEntry
} from '@/lib/my-trips';
import CitySelector, { type CityOption } from '@/components/CitySelector';
import MultiCityPlanner from '@/components/MultiCityPlanner';
import { MultiCityIcon } from '@/components/NavIcons';
import ItemModal from '@/components/ItemModal';
import { makeShareId, renameTrip, tripTitle } from '@/lib/my-trips';
import { deleteCloudTrip, ensureShareId, reconcileTrips, tripsCloudEnabled, upsertCloudTrip } from '@/lib/trips-cloud';
import { buildAutoTodos, mergeTodos, transitPlaceOf, type TodoKind } from '@/lib/todos';
import { isCloudBaseConfigured, useAuthUser } from '@/lib/cloudbase';
import { SITE_URL } from '@/lib/site';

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
  | { type: 'REMOVE_CITY'; cityId: string }
  | { type: 'ADD_CUSTOM'; kind: ItemKind; customName: string; icon: string }
  | { type: 'ADD_ENTRY'; day: number; entry: TripEntry }
  | { type: 'REMOVE_ITEM'; day: number; key: string }
  | { type: 'MOVE_ITEM'; day: number; key: string; dir: -1 | 1 }
  | { type: 'ADD_DAY' }
  | { type: 'REMOVE_DAY'; day: number }
  | { type: 'TOGGLE_TODO'; id: string; kind: TodoKind }
  | { type: 'ADD_TODO'; text: string }
  | { type: 'DELETE_TODO'; id: string; kind: TodoKind };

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
    case 'REMOVE_CITY':
      return mutateActive((t) => removeCityFromTrip(t, action.cityId));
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
    case 'TOGGLE_TODO':
      return mutateActive((t) => {
        const list = [...(t.todos || [])];
        const i = list.findIndex((x) => x.id === action.id);
        if (i >= 0) list[i] = { ...list[i], checked: !list[i].checked };
        else list.push({ id: action.id, kind: action.kind as any, checked: true });
        return { ...t, todos: list, updatedAt: Date.now() };
      });
    case 'ADD_TODO':
      return mutateActive((t) => ({
        ...t,
        todos: [
          ...(t.todos || []),
          { id: `custom_${Date.now().toString(36)}`, kind: 'custom' as const, text: action.text.slice(0, 80) }
        ],
        updatedAt: Date.now()
      }));
    case 'DELETE_TODO':
      return mutateActive((t) => {
        const list = [...(t.todos || [])];
        const i = list.findIndex((x) => x.id === action.id);
        if (action.kind === 'custom') {
          if (i >= 0) list.splice(i, 1);
        } else if (i >= 0) {
          list[i] = { ...list[i], hidden: true };
        } else {
          // 自动任务还没被勾过：直接记一条隐藏标记，避免下次生成又冒出来
          list.push({ id: action.id, kind: action.kind as any, hidden: true });
        }
        return { ...t, todos: list, updatedAt: Date.now() };
      });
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
  // 联盟横幅要的是「城市名」，而 trip.cities 存的是 cityId（如 bj）；
  // 用词库里的 route_<id>_city 换成当前语言的城市名，取不到就退回 id。
  const messages = useMessages() as unknown as Record<string, unknown>;
  const cityNameOf = (id?: string) => {
    const key = id ? `route_${id}_city` : '';
    const v = key ? messages[key] : undefined;
    if (typeof v === 'string' && v) return v;
    return id || 'China';
  };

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
  const [multiOpen, setMultiOpen] = useState(false);
  const [multiSeed, setMultiSeed] = useState<{ cities?: string[]; days?: number }>({});

  // 城市页/guide 可直接带预填：?multi=1&cities=bj,xian&days=21
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get('multi') !== '1') return;
    const cities = (params.get('cities') || '')
      .split(',')
      .map((x) => x.trim())
      .filter(Boolean)
      .slice(0, 6);
    const days = Number(params.get('days'));
    setMultiSeed({ ...(cities.length >= 2 ? { cities } : {}), ...(Number.isFinite(days) && days > 0 ? { days } : {}) });
    setMultiOpen(true);
  }, []);
  const [activePocketCity, setActivePocketCity] = useState<string>('');

  /** 弹窗：custom / transport / null */
  const [dialog, setDialog] = useState<'custom' | 'transport' | null>(null);
  /** 详情弹窗：存整个条目。官方 POI 走完整版，自定义地点走极简版 */
  const [modalEntry, setModalEntry] = useState<TripEntry | null>(null);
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

  // 待办：自定义输入框草稿 + 英文名（拼联盟链接用，客户端只有当前语种词库）
  const [todoDraft, setTodoDraft] = useState('');
  const [enNames, setEnNames] = useState<Record<string, string>>({});
  /** 中文名：ItemModal 的百科 / 高德外链用；与英文名同一个接口一次返回 */
  const [zhNames, setZhNames] = useState<Record<string, string>>({});
  const enRequested = useRef<Set<string>>(new Set());

  const textOf = (key: string) => (typeof messages[key] === 'string' ? (messages[key] as string) : '');

  /** 弹窗数据：官方 POI 按 itemKey 查三个名字；自定义地点只有用户原文 */
  const modalData = useMemo(() => {
    if (!modalEntry) return null;
    const key = entryKey(modalEntry);
    const isCustom = typeof modalEntry !== 'string' && modalEntry.type === 'custom';

    if (isCustom) {
      const name = String((modalEntry as { customName?: string }).customName || key);
      return {
        item: { name, zhName: name },
        custom: true,
        type: undefined as string | undefined,
        itemKey: undefined as string | undefined,
        enName: undefined as string | undefined
      };
    }

    let hit: Poi | undefined;
    for (const list of Object.values(state.poiByCity)) {
      const found = list.find((p) => p.key === key);
      if (found) {
        hit = found;
        break;
      }
    }
    const localName = hit?.name || textOf(key) || key;
    // 类型优先用口袋 POI.type；POI 池还没加载完时按 itemKey 兜底解析，保证 Klook 文案正确
    const type =
      hit?.type ||
      (/_(cul)_/.test(key)
        ? 'culture'
        : /_(food)_/.test(key)
          ? 'food'
          : /_(shop)_/.test(key)
            ? 'shopping'
            : /_(tech)_/.test(key)
              ? 'tech'
              : 'attractions');
    return {
      item: { name: localName, zhName: zhNames[key] || localName },
      custom: false,
      type,
      itemKey: key,
      enName: enNames[key]
    };
  }, [modalEntry, state.poiByCity, zhNames, enNames]); // eslint-disable-line react-hooks/exhaustive-deps

  /** 口袋 POI 的类型表：只给真·景点生成门票任务 */
  const poiType = useMemo(() => {
    const map: Record<string, string> = {};
    Object.values(state.poiByCity).forEach((list) =>
      list.forEach((p) => {
        if (p.key) map[p.key] = p.type;
      })
    );
    return map;
  }, [state.poiByCity]);

  // 按需拉英文名：城市名 + 行程里出现过的 POI key（一次最多 200 个，接口侧有缓存）
  useEffect(() => {
    if (!trip) return;
    const need = new Set<string>();
    (trip.cities || []).forEach((c) => need.add(`route_${c}_city`));
    trip.days.forEach((d) =>
      d.items.forEach((e) => {
        const k = entryKey(e);
        if (k.startsWith('route_')) need.add(k);
      })
    );
    const missing = [...need].filter((k) => !enRequested.current.has(k)).slice(0, 200);
    if (!missing.length) return;

    missing.forEach((k) => enRequested.current.add(k));
    let alive = true;
    fetch(`/api/en-names?keys=${encodeURIComponent(missing.join(','))}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (!alive || !d) return;
        if (d.names) setEnNames((prev) => ({ ...prev, ...d.names }));
        if (d.zhNames) setZhNames((prev) => ({ ...prev, ...d.zhNames }));
      })
      .catch(() => {
        /* 拿不到就退回当前语言名，不影响功能 */
      });
    return () => {
      alive = false;
    };
  }, [trip]);

  /** 待办视图：自动任务 + 用户状态合并，并给每条挂上联盟链接 */
  const todoList = useMemo(() => {
    if (!trip) return [];
    const auto = buildAutoTodos(trip, {
      labelOf: (k) => textOf(k) || k,
      targetOf: (k) => enNames[k] || textOf(k) || k,
      typeOf: (k) => poiType[k],
      // 复用已有 17 语种模板「购买 {name} 的门票」，不额外造文案
      customTicketLabel: (name) => t('todo_ticket', { name }),
      visaLabel: t('todo_visa_prep')
    });
    // 只有**跨城**交通才挂 Trip.com 预订；市内通勤（步行/打车/地铁）没有可订的票，
    // 改成「看地图」—— 高德搜索，和详情页保持一致的外链口径（不引 Google Maps）。
    return mergeTodos(auto, trip.todos).map((v) => {
      const localTransit = v.kind === 'transport' && v.scope === 'local';
      const place = localTransit ? transitPlaceOf(v.label) : '';
      return {
        ...v,
        href:
          v.kind === 'hotel'
            ? goHref('hotel', v.target)
            : v.kind === 'transport'
              ? localTransit
                ? ''
                : v.icon === '🚄'
                  ? goHref('train', v.target)
                  : goHref('flight', v.target)
              : v.kind === 'ticket'
                ? goHref('klook', v.target)
                : '',
        mapHref: place ? `https://www.amap.com/search?query=${encodeURIComponent(place)}` : ''
      };
    });
  }, [trip, enNames, poiType]); // eslint-disable-line react-hooks/exhaustive-deps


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
      // 并集合并（本地 ∪ 云端）+ 回推本地新建的行程；失败自动保留本地
      const merged = await reconcileTrips(local);
      if (!alive || !merged.length) return;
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

  const handleMultiCreated = useCallback(
    (created: Trip) => {
      const next = [created, ...readTrips().filter((x) => x.tripId !== created.tripId)];
      writeTrips(next);
      setMultiOpen(false);
      window.location.href = `/${locale}/my-trip?trip=${encodeURIComponent(created.tripId)}`;
    },
    [locale]
  );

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
      // 分享链接前缀：正式环境用 SITE_URL（已强制 www，= https://www.joinchinaquest.com），
      // 本地/预览没配变量时退回当前 origin，避免本地测试生成线上地址。
      // 不能直接读裸 process.env.NEXT_PUBLIC_SITE_URL —— 若部署时误填裸域会生成非 www 分享链接。
      const shareBase = (process.env.NEXT_PUBLIC_SITE_URL ? SITE_URL : window.location.origin).replace(/\/+$/, '');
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
              onClick={() => dispatch({ type: 'NEW_TRIP', cityId: '', title: t('trip_new_title') })}
              className="rounded-full bg-glaze px-4 py-2 text-sm font-semibold text-white transition hover:bg-glaze-dark"
            >
              ＋ {t('mytrip_new_trip')}
            </button>
            <button
              type="button"
              onClick={() => setMultiOpen(true)}
              className="inline-flex items-center justify-center gap-1.5 whitespace-nowrap rounded-full border border-[#D4A843] bg-[#FBF3DD] px-4 py-2 text-sm font-semibold text-[#8A6A25] transition hover:bg-[#F6E9C8]"
            >
              <MultiCityIcon className="h-4 w-4" />
              {t('multi_city_button')}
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

          <div className="ms-auto flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setMultiOpen(true)}
              className="inline-flex items-center justify-center gap-1.5 whitespace-nowrap rounded-full border border-[#D4A843] bg-[#FBF3DD] px-3 py-1.5 text-xs font-semibold text-[#8A6A25] transition hover:bg-[#F6E9C8]"
            >
              <MultiCityIcon className="h-4 w-4" />
              {t('multi_city_button')}
            </button>
            <button
              type="button"
              onClick={() => setCityModal(true)}
              className="rounded-full border border-glaze/40 px-3 py-1.5 text-xs font-semibold text-glaze transition hover:bg-glaze hover:text-white"
            >
              ＋ {t('mytrip_add_city')}
            </button>
            <button
              type="button"
              onClick={() => dispatch({ type: 'NEW_TRIP', cityId: '', title: t('trip_new_title') })}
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
              <span key={id} className="inline-flex items-center gap-0.5 rounded-full bg-glaze/8 py-0.5 text-[11px] font-medium text-glaze">
                <button type="button" onClick={() => setActivePocketCity(id)} className="px-2">
                  {cityLabel(id)}
                </button>
                <button
                  type="button"
                  onClick={() => dispatch({ type: 'REMOVE_CITY', cityId: id })}
                  aria-label={`× ${cityLabel(id)}`}
                  className="px-1 text-[12px] leading-none text-gray-400 transition hover:text-red-600"
                >
                  ×
                </button>
              </span>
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
                <span
                  key={id}
                  className={`inline-flex shrink-0 items-center gap-0.5 rounded-full py-1 text-[11.5px] font-medium transition ${
                    activePocketCity === id
                      ? 'bg-glaze text-white shadow-sm'
                      : 'border border-gray-200 bg-white text-gray-600 hover:border-glaze/40 hover:text-glaze'
                  }`}
                >
                  <button
                    type="button"
                    role="tab"
                    aria-selected={activePocketCity === id}
                    onClick={() => setActivePocketCity(id)}
                    className="whitespace-nowrap px-2.5"
                  >
                    {cityLabel(id)}
                  </button>
                  <button
                    type="button"
                    onClick={() => dispatch({ type: 'REMOVE_CITY', cityId: id })}
                    aria-label={`× ${cityLabel(id)}`}
                    className="px-1 text-[13px] leading-none text-gray-400 transition hover:text-red-600"
                  >
                    ×
                  </button>
                </span>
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
              {/* 空行程（从「从零开始规划」进来）没有城市：这不是加载中，别再转圈 */}
              {!tabCities.length && !customRows.length ? (
                <div className="flex flex-col items-center justify-center gap-2 py-4 text-center">
                  <button
                    type="button"
                    onClick={() => setCityModal(true)}
                    className="rounded-full border border-dashed border-glaze/50 px-3 py-1.5 text-[12px] font-semibold text-glaze transition hover:bg-glaze/5"
                  >
                    ＋ {t('mytrip_add_city')}
                  </button>
                  <button
                    type="button"
                    onClick={() => window.dispatchEvent(new CustomEvent('tt-open-ai'))}
                    className="inline-flex items-center gap-1 text-[11px] text-gray-400 transition hover:text-glaze"
                  >
                    <span aria-hidden="true">✨</span>
                    {t('trip_empty_ai_hint')}
                    <span aria-hidden="true">→</span>
                  </button>
                </div>
              ) : activePocketCity && !state.poiByCity[activePocketCity] && !customRows.length ? (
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
            {/* 点击引导：整份行程只放一条，避免每个 Day 重复；强调「官方景点」才能点 */}
            {trip ? (
              <p className="mb-1 text-[11px] leading-snug text-gray-400">{t('itinerary_tap_hint')}</p>
            ) : null}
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
                onOpenPoi={setModalEntry}
              />
            ))}

            <button type="button" onClick={() => dispatch({ type: 'ADD_DAY' })} className="rounded-xl border border-dashed border-glaze/30 py-3 text-sm font-medium text-glaze/80 transition hover:border-glaze/60 hover:bg-glaze/5 hover:text-glaze">
              ＋ {t('mytrip_add_day')}
            </button>
          </div>
        </section>
      </div>

      {/* 待办清单：自动从行程生成「订酒店 / 订交通 / 买门票」，勾选与删除都是本地态 + 云端防抖同步 */}
      <section className="mt-6 rounded-2xl border border-gray-200 bg-white/80 p-4">
        <div className="mb-1 flex items-center justify-between gap-2">
          <h2 className="text-[13px] font-semibold text-ink">✅ {t('todo_title')}</h2>
          {todoList.length ? (
            <span className="text-[11px] text-gray-400">
              {todoList.filter((x) => x.checked).length}/{todoList.length}
            </span>
          ) : null}
        </div>

        {todoList.length === 0 ? (
          <p className="py-3 text-center text-[12px] text-gray-400">{t('mytrip_empty_day')}</p>
        ) : (
          TODO_GROUPS.map(({ kind, icon, labelKey }) => {
            const rows = todoList.filter((x) => x.kind === kind && !x.checked);
            if (!rows.length) return null;
            // 交通分组的图标优先取**跨城**那条（✈️/🚄），否则会被第一条市内步行抢走
            const groupIcon =
              kind === 'transport'
                ? rows.find((r) => r.scope === 'intercity' && r.icon)?.icon ||
                  rows.find((r) => r.icon)?.icon ||
                  icon
                : icon;
            return (
              <div key={kind} className="mt-3">
                <p className="mb-1 text-[11px] font-medium text-gray-400">
                  <span aria-hidden="true">{groupIcon}</span> {t(labelKey)}
                </p>
                <ul className="flex flex-col gap-1">
                  {rows.map((row) => (
                    <li
                      key={row.id}
                      className="flex items-center gap-2 rounded-lg border border-gray-100 bg-white px-2 py-1.5"
                    >
                      <input
                        type="checkbox"
                        checked={row.checked}
                        onChange={() => dispatch({ type: 'TOGGLE_TODO', id: row.id, kind: row.kind })}
                        aria-label={row.label}
                        className="h-3.5 w-3.5 shrink-0 accent-glaze"
                      />
                      {/* 手动交通节点带自己的 ✈️ / 🚄 / 🚗，图标单独一层，不会被文字的下划线/截断影响 */}
                      {row.icon ? (
                        <span aria-hidden="true" className="shrink-0 text-[12px] leading-none">{row.icon}</span>
                      ) : null}
                      <span
                        className={`min-w-0 flex-1 truncate text-[12.5px] ${
                          row.checked ? 'text-gray-400 line-through' : 'text-ink'
                        }`}
                        title={row.label}
                      >
                        {row.label}
                      </span>
                      {row.kind !== 'custom' && row.href ? (
                        <AffiliateLink
                          href={row.href}
                          target="_blank"
                          rel="nofollow sponsored"
                          title={t('aff_no_extra_cost')}
                          className="shrink-0 rounded-md bg-glaze/10 px-1.5 py-0.5 text-[10.5px] font-medium text-glaze transition hover:bg-glaze hover:text-white"
                        >
                          {t('todo_btn_book')} ↗
                        </AffiliateLink>
                      ) : row.mapHref ? (
                        /* 市内通勤（步行/打车/地铁）：没有票可订，只给地图 */
                        <a
                          href={row.mapHref}
                          target="_blank"
                          rel="noopener noreferrer"
                          title={t('todo_btn_map')}
                          className="shrink-0 rounded-md bg-[#F1EDE3] px-1.5 py-0.5 text-[10.5px] font-medium text-gray-600 transition hover:bg-gray-200"
                        >
                          {t('todo_btn_map')} ↗
                        </a>
                      ) : null}
                      <button
                        type="button"
                        onClick={() => dispatch({ type: 'DELETE_TODO', id: row.id, kind: row.kind })}
                        aria-label={t('todo_delete')}
                        className="shrink-0 rounded p-1 text-gray-300 transition hover:bg-red-50 hover:text-red-500"
                      >
                        <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" aria-hidden="true">
                          <path d="M3 6h18M8 6V4h8v2M6 6l1 14h10l1-14" />
                        </svg>
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            );
          })
        )}

        {/* 已完成的统一沉底，不再占分组的位置 */}
        {todoList.some((x) => x.checked) ? (
          <div className="mt-3">
            <p className="mb-1 text-[11px] font-medium text-gray-400">
              ✓ {t('todo_done')} · {todoList.filter((x) => x.checked).length}
            </p>
            <ul className="flex flex-col gap-1">
              {todoList
                .filter((x) => x.checked)
                .map((row) => (
                  <li key={row.id} className="flex items-center gap-2 rounded-lg bg-gray-50 px-2 py-1.5">
                    <input
                      type="checkbox"
                      checked
                      onChange={() => dispatch({ type: 'TOGGLE_TODO', id: row.id, kind: row.kind })}
                      aria-label={row.label}
                      className="h-3.5 w-3.5 shrink-0 accent-glaze"
                    />
                    {/* 保留类别图标（沉底后没有分组标题），且只给文字画删除线，图标不被划；
                        手动交通节点优先用它自己的 ✈️ / 🚄 */}
                    <span className="min-w-0 flex-1 truncate text-[12.5px] text-gray-400" title={row.label}>
                      <span aria-hidden="true" className="me-1">{row.icon || TODO_ICON[row.kind]}</span>
                      <span className="line-through">{row.label}</span>
                    </span>
                    <button
                      type="button"
                      onClick={() => dispatch({ type: 'DELETE_TODO', id: row.id, kind: row.kind })}
                      aria-label={t('todo_delete')}
                      className="shrink-0 rounded p-1 text-gray-300 transition hover:bg-red-50 hover:text-red-500"
                    >
                      <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" aria-hidden="true">
                        <path d="M3 6h18M8 6V4h8v2M6 6l1 14h10l1-14" />
                      </svg>
                    </button>
                  </li>
                ))}
            </ul>
          </div>
        ) : null}

        <input
          value={todoDraft}
          onChange={(e) => setTodoDraft(e.target.value)}
          onKeyDown={(e) => {
            if (e.key !== 'Enter') return;
            const v = todoDraft.trim();
            if (!v) return;
            dispatch({ type: 'ADD_TODO', text: v });
            setTodoDraft('');
          }}
          placeholder={t('todo_add_placeholder')}
          className="mt-3 w-full rounded-lg border border-dashed border-gray-300 bg-white px-2.5 py-1.5 text-[12px] text-ink outline-none placeholder:text-gray-400 focus:border-glaze/50"
        />
      </section>

      {/* 联盟：接送机单独一条（订房/买票已经收进上面的待办清单，这里不再重复） */}
      <section className="mt-3">
        <AffiliateLink
          href={goHref('welcome', cityNameOf(trip?.cities?.[0]))}
          target="_blank"
          rel="nofollow sponsored"
          className="flex items-center justify-center gap-1.5 rounded-xl border border-glaze/25 bg-glaze/[0.05] px-3 py-2.5 text-[12.5px] font-medium text-glaze transition hover:border-glaze/50 hover:bg-glaze/10"
        >
          {t('trip_book_pickup')}
          <span aria-hidden="true">↗</span>
        </AffiliateLink>
        <p className="mt-1 text-center text-[11px] leading-relaxed text-gray-400">{t('aff_note')}</p>
      </section>

      <MultiCityPlanner
        open={multiOpen}
        cities={cities}
        locale={locale}
        initialCities={multiSeed.cities}
        initialDays={multiSeed.days}
        onClose={() => setMultiOpen(false)}
        onCreated={handleMultiCreated}
      />

      {/* 城市选择弹窗 */}
      {cityModal ? (
        <CitySelector cities={cities} added={tabCities} onPick={pickCity} onClose={() => setCityModal(false)} />
      ) : null}

      {/* 新增条目弹窗 */}
      {dialog ? (
        <div className="fixed inset-0 z-[1300] flex items-center justify-center bg-black/40 px-4" onMouseDown={(e) => { if (e.target === e.currentTarget) setDialog(null); }}>
          <div role="dialog" aria-modal="true" aria-label={t(dialog === 'custom' ? 'mytrip_dialog_custom' : 'mytrip_dialog_transport')} className="tt-modal-panel relative rounded-2xl bg-white p-5 pt-8 shadow-2xl">
            <ModalCloseButton onClose={() => setDialog(null)} className="absolute end-3 top-3" />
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
          <div role="dialog" aria-modal="true" aria-label={t('trip_delete')} className="tt-modal-panel relative rounded-2xl bg-white p-5 pt-8 shadow-2xl">
            <ModalCloseButton onClose={() => setDeleteTarget(null)} className="absolute end-3 top-3" />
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
          <div role="dialog" aria-modal="true" aria-label={t('share_title')} className="tt-modal-panel relative rounded-2xl bg-white p-5 pt-8 shadow-2xl">
            <ModalCloseButton onClose={() => setShareUrl('')} className="absolute end-3 top-3" />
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

      {/* 官方 POI 完整版（itemKey / 中文名 / 英文名 / type 决定 Klook 投放）；
          自定义地点极简版（原文搜高德 + Klook，无百科） */}
      <ItemModal
        item={modalData?.item || null}
        open={!!modalData}
        onClose={() => setModalEntry(null)}
        itemKey={modalData?.itemKey}
        enName={modalData?.enName}
        type={modalData?.type}
        custom={modalData?.custom}
      />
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
  day, allItems, showCityTags, cityLabel, canRemoveDay, onMove, onRemove, onRemoveDay, onOpenPoi
}: {
  day: TripDay;
  allItems: Record<string, Poi[]>;
  showCityTags: boolean;
  cityLabel: (id: string) => string;
  canRemoveDay: boolean;
  onMove: (key: string, dir: -1 | 1) => void;
  onRemove: (key: string) => void;
  onRemoveDay: () => void;
  /** 官方 POI 与自定义地点会回调（交通节点不会），把整个条目交给主组件 */
  onOpenPoi: (entry: TripEntry) => void;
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
        <div className="rounded-lg bg-gray-50 px-3 py-3">
          <p className="text-center text-[12px] text-gray-400">{t('mytrip_empty_day')}</p>
          <ul className="mt-2 flex flex-col gap-1">
            {(['morning', 'noon', 'afternoon', 'evening'] as Slot[]).map((s) => (
              <li key={s} className="flex items-center gap-2">
                {slotChip(s)}
                <span className="min-w-0 flex-1 border-b border-dashed border-gray-200 pb-1 text-[11px] text-gray-300">
                  —
                </span>
              </li>
            ))}
          </ul>
          <p className="mt-2 text-center text-[10.5px] text-gray-400">
            Add places from Available Places, or create a Custom activity.
          </p>
        </div>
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
              const duration = entry.durationText ? ` (${entry.durationText})` : '';
              // 只有出发地或只有目的地时不要拼出「— → 日喀则」这种占位符
              const routeText =
                (entry.allDay ? 'All Day · ' : '') +
                (from && to
                  ? `${vehicleLabel || entry.customName}：${from} → ${to}${duration}`
                  : from
                    ? `${vehicleLabel || entry.customName}：${from} →${duration}`
                    : to
                      ? `${vehicleLabel || entry.customName}：→ ${to}${duration}`
                      : entry.customName);

              return (
                <li key={key} className="flex items-center gap-2 rounded-lg border border-gray-200 bg-gray-100/80 px-2 py-2" data-no-checkin="transport" title={entry.customName}>
                  <span aria-hidden="true" className="text-[14px] leading-none">{entry.icon || '🚄'}</span>
                  {entry.allDay ? (
                    <span className="shrink-0 rounded bg-[#F1EDE3] px-1.5 py-0.5 text-[9.5px] font-medium leading-4 text-gray-500">All Day</span>
                  ) : slotChip(slotOf(entry))}
                  <span className="min-w-0 flex-1 truncate text-[12px] font-medium text-gray-600">{routeText}</span>
                  <Controls index={i} total={display.length} onMove={(dir) => onMove(key, dir)} onRemove={() => onRemove(key)} />
                </li>
              );
            }

            const poi = lookup.get(key);
            const label = special ? entry.customName : poi?.name || (isTripItem(entry) ? entry.customName : '') || key;
            const icon = special ? entry.icon || '✨' : TYPE_ICON[poi?.type || ''] || '📍';
            const poiCity = special ? null : cityOfKey(key);
            // 官方 POI = 纯 itemKey 字符串，或 type==='poi' 的 itemKey 对象（带 › 箭头）。
            // 自定义地点也能点开极简弹窗，且与官方 POI 同样带 › 箭头保持整行视觉一致；
            // 交通节点完全不可点、不加箭头。
            const isOfficialPoi = !special && key.startsWith('route_');
            const isCustomPlace = isTripItem(entry) && entry.type === 'custom';
            const isClickable = isOfficialPoi || isCustomPlace;

            return (
              <li
                key={key}
                // 官方 POI 与自定义地点可点；交通节点保持无点击状态
                data-no-checkin={special ? 'custom' : undefined}
                data-item-key={isOfficialPoi ? key : undefined}
                data-custom-poi={isCustomPlace ? '1' : undefined}
                onClick={isClickable ? () => onOpenPoi(entry) : undefined}
                onKeyDown={
                  isClickable
                    ? (e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          onOpenPoi(entry);
                        }
                      }
                    : undefined
                }
                role={isClickable ? 'button' : undefined}
                tabIndex={isClickable ? 0 : undefined}
                aria-label={isClickable ? label : undefined}
                className={`group flex items-center gap-2 rounded-lg border border-gray-100 bg-white ps-2 pe-12 py-2 sm:pe-2 ${
                  isClickable
                    ? 'cursor-pointer transition hover:bg-glaze/[0.045] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-glaze/30'
                    : ''
                }`}
              >
                <span aria-hidden="true" className="text-[13px] leading-none">{icon}</span>
                {slotChip(slotOf(entry))}
                {showCityTags && poiCity ? (
                  <span className="shrink-0 rounded bg-glaze/8 px-1.5 py-0.5 text-[10px] font-medium text-glaze">{cityLabel(poiCity)}</span>
                ) : null}
                <span className="min-w-0 flex-1 truncate text-[13px] text-ink">{label}</span>
                {/* 官方 POI 与自定义地点都可点，统一给右侧灰色小箭头；交通节点不加、不可点 */}
                {isClickable ? (
                  <span aria-hidden="true" className="shrink-0 text-base leading-none text-gray-300 transition group-hover:text-glaze/60">›</span>
                ) : null}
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
    // 移动 / 删除按钮不能冒泡触发整行的官方 POI 详情弹窗
    <div className="flex shrink-0 items-center gap-0.5" onClick={(e) => e.stopPropagation()}>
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

/** kind → 图标（分组标题与「已完成」行共用，保证两处一致） */
const TODO_ICON: Record<TodoKind, string> = {
  hotel: '🏨',
  transport: '🚄',
  ticket: '🎫',
  custom: '📝'
};

/** 待办分组：顺序 + 图标 + 标题 key */
const TODO_GROUPS: { kind: TodoKind; icon: string; labelKey: string }[] = [
  { kind: 'hotel', icon: '🏨', labelKey: 'todo_group_hotel' },
  { kind: 'transport', icon: '🚄', labelKey: 'todo_group_transport' },
  { kind: 'ticket', icon: '🎫', labelKey: 'todo_group_ticket' },
  { kind: 'custom', icon: '📝', labelKey: 'todo_group_custom' }
];
