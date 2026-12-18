'use client';

import AffiliateLink from '@/components/AffiliateLink';
import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import dynamic from 'next/dynamic';
import { useTranslations } from 'next-intl';
import { ArrowLeft, BookOpen, Info, Languages, MapPin, Ticket } from 'lucide-react';
import CheckinButton from './CheckinButton';
import ItemTypeIcon from './ItemTypeIcon';
import CityBadgeModal from './CityBadgeModal';
import RouteBadgePeek from './RouteBadgePeek';
import RouteCityPhoto from './RouteCityPhoto';
import CommentSection from '@/components/CommentSection';
import RelatedGuides from '@/components/RelatedGuides';
import AddRouteToTrip from '@/components/AddRouteToTrip';
import type { RouteSeed } from '@/lib/my-trips';
import WeatherCard from './WeatherCard';
import TravelTips from './TravelTips';
import CoffeeSpots from './CoffeeSpots';
import CityVisualGallery, { type CityGalleryItem } from './CityVisualGallery';
import EstimatedBudget from './EstimatedBudget';
import { budgetFromRoute } from '@/lib/budget';
import { useCheckins } from '@/lib/checkins';
import { useAuthUser } from '@/lib/cloudbase';
import { claimCityBadge, milestoneOf } from '@/lib/city-badge-trigger';
import { goHref } from '@/lib/affiliate-go';
import type { Route, RouteItem } from './types';

const MapView = dynamic(() => import('./MapView'), { ssr: false });

// 类型专属色：tech 用「极客蓝」#007AFF（Tech Blue），其余保持中性
const TYPE_ACCENT: Record<string, string> = {
  tech: '#007AFF'
};

/**
 * 行程卡片的常驻操作行（2026-12：取代 ItemModal，所有动作直接暴露）。
 * - 百科用英文名命中率最高；地图外链只用国内合规的高德（href=amap.com，文案已脱敏）。
 * - Klook 仅景点/文化类显示；美食、购物等不需要门票的条目隐藏。
 */
function InlineItemActions({
  item,
  enName,
  locale
}: {
  item: RouteItem;
  enName?: string;
  locale: string;
}) {
  const t = useTranslations();
  // 搜索词精准匹配：维基用英文名（服务端 enNames），百度用中文名（zhName）
  const wikiHref = 'https://en.wikipedia.org/wiki/Special:Search?search=' + encodeURIComponent(enName || item.zhName);
  const baikeHref = 'https://baike.baidu.com/search/word?word=' + encodeURIComponent(item.zhName || enName || '');
  const mapHref = 'https://www.amap.com/search?query=' + encodeURIComponent(item.zhName);
  const klookHref = goHref('klook', enName || item.name);
  const showKlook = item.type === 'attractions' || item.type === 'culture';

  // 中文版百度主推、维基兜底；其它语种维基主推、百度兜底（永远常驻，不判断词条是否存在）
  const isZh = locale === 'zh';
  const primary = isZh
    ? { href: baikeHref, label: t('item_inline_baidu'), title: undefined as string | undefined }
    : { href: wikiHref, label: t('item_inline_wiki'), title: undefined as string | undefined };
  const secondary = isZh
    ? { href: wikiHref, label: t('item_try_wikipedia'), title: undefined as string | undefined }
    : { href: baikeHref, label: t('item_inline_baidu_translate'), title: t('item_inline_baidu_hint') };
  const linkBase =
    'inline-flex items-center gap-1 text-[11px] leading-none text-stone-400 transition hover:text-glaze hover:underline underline-offset-2';

  return (
    <div className="mt-2 flex flex-wrap items-center gap-x-2.5 gap-y-1 ps-[42px]">
      <a href={primary.href} target="_blank" rel="noopener noreferrer" title={primary.title} className="inline-flex items-center gap-1 text-[11px] font-medium leading-none text-stone-500 transition hover:text-glaze hover:underline underline-offset-2">
        <BookOpen className="h-3.5 w-3.5" strokeWidth={1.7} aria-hidden="true" />
        {primary.label}
      </a>
      <a href={secondary.href} target="_blank" rel="noopener noreferrer" title={secondary.title} className="inline-flex items-center gap-0.5 text-[10px] leading-none text-stone-400 transition hover:text-glaze hover:underline underline-offset-2">
        <Languages className="h-3 w-3" strokeWidth={1.7} aria-hidden="true" />
        {secondary.label}
        <span aria-hidden="true">↗</span>
      </a>
      <a href={mapHref} target="_blank" rel="noopener noreferrer" className={linkBase}>
        <MapPin className="h-3.5 w-3.5" strokeWidth={1.7} aria-hidden="true" />
        {t('item_inline_map')}
      </a>
      {showKlook ? (
        <AffiliateLink
          href={klookHref}
          target="_blank"
          rel="nofollow sponsored"
          title={t('aff_no_extra_cost')}
          className="inline-flex items-center gap-1 rounded-md bg-[#FBF7EC] px-1.5 py-0.5 text-[11px] font-medium leading-none text-[#9A7B3C] transition hover:bg-[#F3E9D1] hover:text-[#7A5E22]"
        >
          <Ticket className="h-3.5 w-3.5" strokeWidth={1.7} aria-hidden="true" />
          {t('item_inline_klook')}
        </AffiliateLink>
      ) : null}
    </div>
  );
}

export default function RouteDetailClient({
  route,
  coord,
  locale,
  tripSeed,
  enNames,
  enCity,
  nearby,
  gallery
}: {
  route: Route;
  coord: [number, number] | null;
  locale: string;
  /** 由服务端构造的「官方路线 → 个人行程」种子（只含 itemKey 与时段） */
  tripSeed: RouteSeed;
  /** itemKey → 英文名：Klook 搜索只认英文，服务端已查好随 props 下发 */
  enNames?: Record<string, string>;
  /** 城市英文名：接送机落地页按英文城市名做提示，非英语页面也用它 */
  enCity?: string;
  /** 同语种最近城市 route id，用于城市间交叉内链 */
  nearby?: string[];
  /** 城市静态三联画（仅当三张 clean 竖图齐全时由服务端下发） */
  gallery?: CityGalleryItem[];
}) {
  const t = useTranslations();
  const [difficultyOpen, setDifficultyOpen] = useState(false);
  const checkedSet = useCheckins();
  const user = useAuthUser();

  useEffect(() => {
    if (!difficultyOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setDifficultyOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [difficultyOpen]);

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

  // 费用预估：单城官方路线，C=0；remote 城市由 cityId 命中配置自动加收远郊交通。
  const budget = useMemo(() => budgetFromRoute(route), [route]);

  // ── 城市勋章：该城条目 100% 打卡后解锁 ──────────────────────
  const cityId = route.cityId || route.id;
  const badgeEarned = total > 0 && checkedCount >= total;
  const [badgeOpen, setBadgeOpen] = useState(false);

  /** 完成日期 = 该城最后一次打卡时间（不是「今天」，勋章要记录真实达成日） */
  const badgeDate = useMemo(() => {
    let latest = 0;
    checkedSet.forEach((c) => {
      if (itemKeys.has(c.itemKey) && c.checkedAt > latest) latest = c.checkedAt;
    });
    const d = new Date(latest || Date.now());
    const pad = (n: number) => String(n).padStart(2, '0');
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  }, [checkedSet, itemKeys]);

  // 城市勋章：首次打卡（1★）与全部打卡（3★）各自动弹一次，两级互不挤占。
  // checkedCount 来自 useCheckins()，每次真打卡都会更新；claim 保证每级只弹一次。
  useEffect(() => {
    if (!cityId) return;
    const milestone = milestoneOf(checkedCount, total);
    if (!milestone) return;
    if (!claimCityBadge(cityId, milestone)) return;
    // 访客模式：徽章照常领取，但探索/大师庆祝弹窗等登录后或高价值动作再出现；
    // 首次打卡只保留底部 Toast，100% 的强制登录由 CheckinButton 承接。
    if (!user) return;
    const timer = window.setTimeout(() => setBadgeOpen(true), 500);
    return () => window.clearTimeout(timer);
  }, [checkedCount, total, cityId, user]);

  // 全局搜索点 POI 跳进来：?highlight=<itemKey> → 滚到对应行并短暂高亮。
  // 直接读 window.location.search，避免 searchParams 把这条 SSG 路线变成动态渲染。
  useEffect(() => {
    const id = new URLSearchParams(window.location.search).get('highlight');
    if (!id) return;
    let tries = 0;
    let timer: number | undefined;
    const apply = () => {
      const el = document.querySelector<HTMLElement>('[data-poi-key="' + CSS.escape(id) + '"]');
      if (!el) {
        if (tries++ < 20) timer = window.setTimeout(apply, 100);
        return;
      }
      el.scrollIntoView({ block: 'center', behavior: 'smooth' });
      el.classList.add('tt-poi-highlight');
      window.setTimeout(() => el.classList.remove('tt-poi-highlight'), 3200);
    };
    timer = window.setTimeout(apply, 150);
    return () => {
      if (timer) window.clearTimeout(timer);
    };
  }, [route.id]);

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
            <p className="relative mt-1 inline-flex flex-wrap items-center gap-1 text-gray-500">
              <span>
                {route.city} · {route.daysText} · {route.difficulty}
              </span>
              <button
                type="button"
                onClick={() => setDifficultyOpen((v) => !v)}
                aria-label={t('route_difficulty_info')}
                aria-expanded={difficultyOpen}
                className="inline-flex h-4 w-4 shrink-0 items-center justify-center rounded-full text-gray-400 transition hover:bg-glaze/10 hover:text-glaze focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-glaze/40"
              >
                <Info size={12} strokeWidth={1.9} aria-hidden="true" />
              </button>
              {difficultyOpen ? (
                <span
                  role="tooltip"
                  className="absolute start-0 top-full z-20 mt-2 block w-[min(82vw,24rem)] rounded-xl bg-ink px-3 py-2.5 text-start text-[11px] leading-relaxed text-white shadow-xl"
                >
                  <span className="mb-1 block font-semibold">{t('route_difficulty_info')}</span>
                  <span className="block text-white/85">{t('route_difficulty_note')}</span>
                  <span className="mt-1.5 block text-white/70">{t('route_difficulty_levels')}</span>
                </span>
              ) : null}
            </p>
          </div>
          {/* 右上角：勋章视觉钩子 + 天气 + 城市实景小图（图在最右）。flex 行在 RTL 下自动镜像，无需 order-* */}
          <div className="flex shrink-0 items-start gap-2 pt-0.5 sm:gap-3">
            <RouteBadgePeek
              cityId={cityId}
              cityEn={enCity || route.city || route.name}
              checked={checkedCount}
              total={total}
              onOpen={() => setBadgeOpen(true)}
            />
            <WeatherCard cityId={route.cityId} cityName={route.city} />
            <RouteCityPhoto cityId={cityId} cityName={route.city || route.name} region={route.region} />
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

          {/* 100% 达成：金色入口再次打开勋章（自动弹窗只弹一次，这里给个回看入口） */}
          {badgeEarned ? (
            <button
              type="button"
              onClick={() => setBadgeOpen(true)}
              className="mt-2 inline-flex items-center gap-1.5 rounded-lg border border-[#E3CE9C] bg-[#FBF3DF] px-2.5 py-1 text-[11.5px] font-semibold text-[#8A6A25] transition hover:border-[#D4A843] hover:bg-[#F7EBCE]"
            >
              <span aria-hidden="true">🏅</span>
              {t('badge_open')}
            </button>
          ) : null}

          {/* 官方路线 → 个人行程：深拷贝一份，后续编辑与官方数据完全隔离 */}
          <AddRouteToTrip seed={tripSeed} />
        </div>
      </header>

      {/* 城市静态三联画：标题/天气下方、行程列表上方；三张不全时组件自动隐藏 */}
      <CityVisualGallery images={gallery} city={route.city} />

      <TravelTips cityId={route.cityId} region={route.region} province={route.province} />

      <section className="mb-8">
        <h2 className="mb-2 text-sm font-semibold uppercase tracking-wide text-gray-400">{t('web_map')}</h2>
        <MapView coord={coord} name={route.city} cityId={route.cityId} provinceCode={route.province} />
      </section>

      {/* 联盟：落地交通（Welcome Pickups）。放在 Day 1 之前 —— 用户刚看完地图、
          正要开始第一天时，是最容易想到「怎么从机场到酒店」的时机 */}
      <section className="mb-6">
        <AffiliateLink
          href={goHref('welcome', enCity || route.city)}
          target="_blank"
          rel="nofollow sponsored"
          className="flex items-center gap-2.5 rounded-xl border border-glaze/25 bg-glaze/[0.04] px-3 py-2.5 transition hover:border-glaze/45 hover:bg-glaze/[0.08]"
        >
          <span className="min-w-0 flex-1 text-[12.5px] font-medium leading-snug text-glaze">
            {t('aff_pickup_hint')}
          </span>
          <span aria-hidden="true" className="shrink-0 text-glaze/60">↗</span>
        </AffiliateLink>
        <p className="mt-1 text-center text-[11px] leading-relaxed text-gray-400">{t('aff_note')}</p>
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
                      data-poi-key={item.key}
                      className="rounded-xl bg-white p-2.5 shadow-sm transition hover:bg-glaze/[0.025]"
                      style={
                        TYPE_ACCENT[item.type]
                          ? { borderLeft: `3px solid ${TYPE_ACCENT[item.type]}` }
                          : undefined
                      }
                    >
                      {/* 平铺卡片：头部（图标+名称+打卡）+ 可选简介 + 常驻操作行 */}
                      <div className="flex items-center gap-2.5">
                        <ItemTypeIcon type={item.type} />
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-[14px] font-medium text-ink">{item.name}</p>
                          {item.desc ? (
                            <p className="mt-0.5 truncate text-[11.5px] leading-snug text-gray-500">{item.desc}</p>
                          ) : null}
                        </div>
                        <CheckinButton item={item} count={checkedCount} total={total} />
                      </div>
                      <InlineItemActions item={item} enName={enNames?.[item.key]} locale={locale} />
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
                    data-poi-key={item.key}
                    className="rounded-xl bg-white p-2.5 shadow-sm transition hover:bg-glaze/[0.025]"
                    style={
                      TYPE_ACCENT[item.type]
                        ? { borderLeft: `3px solid ${TYPE_ACCENT[item.type]}` }
                        : undefined
                    }
                  >
                    <div className="flex items-center gap-2.5">
                      <ItemTypeIcon type={item.type} />
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-[14px] font-medium text-ink">{item.name}</p>
                        {item.desc ? (
                          <p className="mt-0.5 truncate text-[11.5px] leading-snug text-gray-500">{item.desc}</p>
                        ) : null}
                      </div>
                      <CheckinButton item={item} count={checkedCount} total={total} />
                    </div>
                    <InlineItemActions item={item} enName={enNames?.[item.key]} locale={locale} />
                  </div>
                ))}
              </div>
            </div>
          ))}
        </section>
      )}

      {/* 特色咖啡馆：独立维度，不在打卡分母内；卡片下方直达高德导航。city 供答案胶囊/图标 alt 使用 */}
      <CoffeeSpots spots={route.coffeeSpots} city={route.city} />

      {/* 费用预估：三档胶囊，明细不展开；远郊城市按配置加收 */}
      <EstimatedBudget estimate={budget} className="mt-6" />

      {/* 返回城市列表：紧贴最后一个行程条目 / 咖啡馆列表下方，不必划到页脚才看到（与顶部返回按钮呼应） */}
      <div className="mt-6">
        <Link
          href={`/${locale}`}
          className="group flex w-full items-center justify-center gap-2 rounded-2xl border border-glaze/30 bg-white px-5 py-4 text-sm font-semibold text-glaze shadow-sm transition duration-200 hover:-translate-y-0.5 hover:border-glaze hover:bg-glaze hover:text-white hover:shadow-[0_8px_20px_rgba(43,91,132,0.22)] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-glaze/30 active:translate-y-0"
        >
          <ArrowLeft
            className="h-4 w-4 transition-transform duration-200 group-hover:-translate-x-0.5 rtl:rotate-180 rtl:group-hover:translate-x-0.5"
            strokeWidth={2.1}
            aria-hidden="true"
          />
          {t('detail_back_cities')}
        </Link>
      </div>

      {/* 联盟：住宿 + 城际交通。放在行程末尾，不打断阅读节奏 */}
      <section className="mb-8 rounded-2xl bg-white p-4 shadow-sm">
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
          <AffiliateLink
            href={goHref('hotel', enCity || route.city)}
            target="_blank"
            rel="nofollow sponsored"
            className="flex items-center justify-center gap-1.5 rounded-xl bg-glaze px-4 py-3 text-center text-sm font-semibold text-white transition hover:bg-glaze-dark"
          >
            {t('aff_find_hotels', { city: route.city })}
            <span aria-hidden="true">↗</span>
          </AffiliateLink>
          <div className="flex flex-col gap-2">
            <AffiliateLink
              href={goHref('flight', enCity || route.city)}
              target="_blank"
              rel="nofollow sponsored"
              title={t('aff_no_extra_cost')}
              className="flex items-center justify-center gap-1.5 rounded-xl border border-glaze/40 bg-white px-4 py-2.5 text-center text-sm font-semibold text-glaze transition hover:bg-glaze hover:text-white"
            >
              {t('aff_book_flights')}
              <span aria-hidden="true">↗</span>
            </AffiliateLink>
            <AffiliateLink
              href={goHref('train', enCity || route.city)}
              target="_blank"
              rel="nofollow sponsored"
              title={t('aff_no_extra_cost')}
              className="flex items-center justify-center gap-1.5 rounded-xl border border-glaze/40 bg-white px-4 py-2.5 text-center text-sm font-semibold text-glaze transition hover:bg-glaze hover:text-white"
            >
              {t('aff_book_trains')}
              <span aria-hidden="true">↗</span>
            </AffiliateLink>
          </div>
        </div>
        <p className="mt-2 text-center text-[11px] leading-relaxed text-gray-400">{t('aff_note')}</p>
      </section>

      {/* 内链集群：把城市页权重导向商业页 / 工具页，避免 110 城成为孤岛 */}
      <RelatedGuides locale={locale} cityId={cityId} nearby={nearby} />

      {/* 旅行者留言：与分享页共用同一套组件，targetId 用路线 id */}
      <CommentSection targetId={`route_${route.id}`} className="mt-6" />

      {/* 城市勋章：100% 打卡后自动弹一次，也可从进度条下方重新打开 */}
      <CityBadgeModal
        open={badgeOpen}
        onClose={() => setBadgeOpen(false)}
        cityId={cityId}
        cityEn={enCity || route.city || route.name}
        cityLocal={route.city || route.name}
        date={badgeDate}
        checked={checkedCount}
        entries={total}
      />
    </main>
  );
}
