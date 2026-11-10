'use client';

// components/HomeClient.tsx —— 首页：Hero / 搜索 / 两级筛选（偏好 + 地域）/ 路线卡片
//
// 2026-11 改版：原来只有一级主类标签，现在升级为两排筛选器
//   ① 旅行偏好：主类（历史/美食/文化/自然/购物/科技）→ 展开二级细分（海滨/高山/火锅…）
//   ② 探索地域：七大区（华北/东北/华东/华中/华南/西南/西北）→ 展开省份
// 两组条件交叉取交集；同类内部多选取并集。
import { useMemo, useState } from 'react';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { useTranslations } from 'next-intl';
import WeatherCard from './WeatherCard';
import CityCover from './CityCover';
import { useCheckins } from '@/lib/checkins';
import type { Route } from './types';

interface Pref {
  code: string;
  label: string;
  subs: { code: string; label: string }[];
}

interface RegionGroup {
  code: string;
  label: string;
  provinces: { code: string; label: string }[];
}

export default function HomeClient({
  routes,
  prefs,
  regionGroups,
  locale
}: {
  routes: Route[];
  prefs: Pref[];
  regionGroups: RegionGroup[];
  locale: string;
}) {
  const t = useTranslations();
  const router = useRouter();
  const checkedSet = useCheckins();
  const [q, setQ] = useState('');

  // —— 筛选状态 ——
  const [mainSel, setMainSel] = useState<string[]>([]); // 主类
  const [subSel, setSubSel] = useState<string[]>([]); // 二级细分
  const [regionSel, setRegionSel] = useState<string[]>([]); // 大区
  const [provSel, setProvSel] = useState<string[]>([]); // 省份
  // 当前展开的主类 / 大区（手风琴，同时只展开一个，避免筛选区过高）
  const [expandedMain, setExpandedMain] = useState<string | null>(null);
  const [expandedRegion, setExpandedRegion] = useState<string | null>(null);

  const hasAnyFilter = mainSel.length + subSel.length + regionSel.length + provSel.length > 0;

  const prefByCode = useMemo(() => {
    const m: Record<string, Pref> = {};
    prefs.forEach((p) => (m[p.code] = p));
    return m;
  }, [prefs]);

  /** 切换主类：取消时连带清掉它下面的二级选择，避免「选了二级却没选主类」的悬空态 */
  function toggleMain(code: string) {
    const pref = prefByCode[code];
    const willUnselect = mainSel.indexOf(code) >= 0;
    setMainSel((prev) => (willUnselect ? prev.filter((c) => c !== code) : [...prev, code]));
    if (willUnselect && pref) {
      const subCodes = pref.subs.map((s) => s.code);
      setSubSel((prev) => prev.filter((s) => subCodes.indexOf(s) < 0));
    }
    setExpandedMain(willUnselect ? null : code);
  }

  function toggleSub(code: string) {
    setSubSel((prev) => (prev.indexOf(code) >= 0 ? prev.filter((c) => c !== code) : [...prev, code]));
  }

  /** 切换大区：取消时连带清掉该区省份 */
  function toggleRegion(code: string) {
    const group = regionGroups.find((g) => g.code === code);
    const willUnselect = regionSel.indexOf(code) >= 0;
    setRegionSel((prev) => (willUnselect ? prev.filter((c) => c !== code) : [...prev, code]));
    if (willUnselect && group) {
      const provCodes = group.provinces.map((p) => p.code);
      setProvSel((prev) => prev.filter((p) => provCodes.indexOf(p) < 0));
    }
    setExpandedRegion(willUnselect ? null : code);
  }

  function toggleProvince(code: string) {
    setProvSel((prev) => (prev.indexOf(code) >= 0 ? prev.filter((c) => c !== code) : [...prev, code]));
  }

  function clearAll() {
    setMainSel([]);
    setSubSel([]);
    setRegionSel([]);
    setProvSel([]);
    setExpandedMain(null);
    setExpandedRegion(null);
  }

  // —— 交叉过滤 ——
  const filtered = useMemo(() => {
    const query = q.trim().toLowerCase();
    const subSet = new Set(subSel);
    const mainSet = new Set(mainSel);
    const regionSet = new Set(regionSel);
    const provSet = new Set(provSel);

    // 只选了主类、且该类下没有任何二级被选中的，按主类兜底匹配
    const looseMains = mainSel.filter((m) => {
      const pref = prefByCode[m];
      return !!pref && !pref.subs.some((s) => subSet.has(s.code));
    });

    return routes.filter((r) => {
      // ① 偏好
      if (subSel.length > 0 || mainSel.length > 0) {
        const hitSub = subSel.length > 0 && (r.subTags || []).some((s) => subSet.has(s));
        const hitLooseMain =
          looseMains.length > 0 && (r.tags || []).some((m) => looseMains.indexOf(m) >= 0);
        if (!hitSub && !hitLooseMain) return false;
      }

      // ② 地域（大区与省份取交集：选了华东又选了四川 → 无结果，符合直觉）
      if (regionSel.length > 0 && !(r.region && regionSet.has(r.region))) return false;
      if (provSel.length > 0 && !(r.province && provSet.has(r.province))) return false;

      // ③ 关键词（中文 / 拼音 / 英文）
      if (!query) return true;
      const hay = [r.city, r.cityZh, r.cityEn, r.pinyin, r.name]
        .filter(Boolean)
        .map((s) => String(s).toLowerCase());
      return hay.some((s) => s.indexOf(query) >= 0);
    });
  }, [routes, q, mainSel, subSel, regionSel, provSel, prefByCode]);

  // —— 样式 ——
  const chip = (active: boolean) =>
    'shrink-0 whitespace-nowrap rounded-full border px-3.5 py-1.5 text-sm leading-snug transition ' +
    (active
      ? 'border-glaze bg-glaze text-white shadow-sm'
      : 'border-gray-300 bg-white text-gray-600 hover:border-glaze hover:text-glaze');

  // 二级小胶囊：选中时「发光」——釉蓝描边 + 淡蓝底 + 外发光
  const subChip = (active: boolean) =>
    'shrink-0 whitespace-nowrap rounded-full border px-3 py-1 text-xs leading-snug transition ' +
    (active
      ? 'border-glaze bg-glaze/10 font-medium text-glaze shadow-[0_0_0_3px_rgba(43,91,132,0.12)]'
      : 'border-gray-200 bg-white text-gray-500 hover:border-glaze/50 hover:text-glaze');

  const expandedPref = expandedMain ? prefByCode[expandedMain] : null;
  const expandedGroup = expandedRegion ? regionGroups.find((g) => g.code === expandedRegion) : null;

  return (
    <main className="mx-auto max-w-6xl px-4 pb-16">
      {/* Hero：真实风景大图（黄山云海，Wikimedia Commons）+ 暗色遮罩 */}
      <section className="relative mb-6 overflow-hidden rounded-3xl bg-glaze px-6 py-16 text-white sm:px-10 sm:py-24">
        {/* 图挂了就隐藏（露出釉蓝底 + 遮罩），否则浏览器会把 alt 文字顶在 hero 左上角 */}
        <Image
          src="https://upload.wikimedia.org/wikipedia/commons/thumb/5/5a/Cloud_sea_-_huangshan.jpg/1920px-Cloud_sea_-_huangshan.jpg"
          alt="Huangshan sea of clouds, China"
          fill
          priority
          sizes="(max-width: 768px) 100vw, 1152px"
          className="object-cover"
          unoptimized
          onError={(e) => {
            e.currentTarget.style.display = 'none';
          }}
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-r from-black/70 via-black/45 to-black/25 rtl:bg-gradient-to-l"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-black/45 via-transparent to-black/20"
        />

        <h1 className="relative max-w-4xl break-words text-4xl font-extrabold leading-[1.1] tracking-tight text-white drop-shadow-[0_2px_12px_rgba(0,0,0,0.65)] sm:text-6xl">
          <bdi dir="ltr">{t('app_slogan')}</bdi>
        </h1>

        <p className="relative mt-4 max-w-2xl break-words text-base font-normal leading-relaxed text-amber-200/95 drop-shadow-[0_1px_8px_rgba(0,0,0,0.6)] sm:text-lg">
          {t('app_tagline')}
        </p>
      </section>

      {/* 搜索框 */}
      <section className="mb-5">
        <div className="relative">
          <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-lg text-gray-400">
            🔍
          </span>
          <input
            type="text"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder={t('web_search_placeholder')}
            aria-label={t('web_search_placeholder')}
            className="w-full rounded-full border border-gray-200 bg-white py-3 pl-12 pr-11 text-sm text-ink shadow-sm outline-none transition placeholder:text-gray-400 focus:border-glaze focus:ring-4 focus:ring-glaze/15"
          />
          {q && (
            <button
              type="button"
              onClick={() => setQ('')}
              aria-label="Clear"
              className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full p-1.5 text-gray-400 transition hover:bg-gray-100 hover:text-ink"
            >
              ✕
            </button>
          )}
        </div>
      </section>

      {/* ========== 筛选区：两排 ========== */}
      <section className="mb-7 space-y-5 rounded-2xl bg-white/70 p-4 shadow-sm ring-1 ring-black/[0.03] sm:p-5">
        {/* 顶部：标题 + 重置 */}
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-sm font-semibold text-ink">{t('web_filter_title')}</h2>
          {hasAnyFilter ? (
            <button
              type="button"
              onClick={clearAll}
              className="shrink-0 rounded-full border border-red-200 bg-red-50 px-3 py-1 text-xs font-medium text-red-600 transition hover:border-red-300 hover:bg-red-100"
            >
              ✕ {t('clear_all')}
            </button>
          ) : null}
        </div>

        {/* ---- 第一排：旅行偏好 ---- */}
        <div>
          <h3 className="mb-2 text-xs font-medium uppercase tracking-wide text-gray-400">
            {t('filter_pref_title')}
          </h3>
          {/* 主类：移动端横向滑动，桌面换行 */}
          <div className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0">
            {prefs.map((p) => {
              const active = mainSel.indexOf(p.code) >= 0;
              return (
                <button
                  key={p.code}
                  type="button"
                  onClick={() => toggleMain(p.code)}
                  aria-pressed={active}
                  className={chip(active)}
                >
                  {p.label}
                  {active && p.subs.length > 0 ? <span className="ms-1 text-[10px]">▾</span> : null}
                </button>
              );
            })}
          </div>

          {/* 二级细分：展开当前主类 */}
          {expandedPref && expandedPref.subs.length > 0 ? (
            <div className="mt-2.5 flex flex-wrap gap-2 border-s-2 border-glaze/20 ps-3">
              {expandedPref.subs.map((s) => (
                <button
                  key={s.code}
                  type="button"
                  onClick={() => toggleSub(s.code)}
                  aria-pressed={subSel.indexOf(s.code) >= 0}
                  className={subChip(subSel.indexOf(s.code) >= 0)}
                >
                  {s.label}
                </button>
              ))}
            </div>
          ) : null}
        </div>

        {/* ---- 第二排：探索地域 ---- */}
        <div>
          <h3 className="mb-2 text-xs font-medium uppercase tracking-wide text-gray-400">
            {t('filter_geo_title')}
          </h3>
          <div className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0">
            {regionGroups.map((g) => {
              const active = regionSel.indexOf(g.code) >= 0;
              return (
                <button
                  key={g.code}
                  type="button"
                  onClick={() => toggleRegion(g.code)}
                  aria-pressed={active}
                  className={chip(active)}
                >
                  {g.label}
                  {active ? <span className="ms-1 text-[10px]">▾</span> : null}
                </button>
              );
            })}
          </div>

          {/* 省份：展开当前大区 */}
          {expandedGroup ? (
            <div className="mt-2.5 flex flex-wrap gap-2 border-s-2 border-glaze/20 ps-3">
              {expandedGroup.provinces.map((p) => (
                <button
                  key={p.code}
                  type="button"
                  onClick={() => toggleProvince(p.code)}
                  aria-pressed={provSel.indexOf(p.code) >= 0}
                  className={subChip(provSel.indexOf(p.code) >= 0)}
                >
                  {p.label}
                </button>
              ))}
            </div>
          ) : null}
        </div>
      </section>

      {/* ========== 结果 ========== */}
      {filtered.length === 0 ? (
        <div className="py-16 text-center">
          <p className="text-sm text-gray-500">{t('web_no_route')}</p>
          {hasAnyFilter ? (
            <button
              type="button"
              onClick={clearAll}
              className="mt-4 rounded-full bg-glaze px-5 py-2 text-xs font-semibold text-white transition hover:opacity-90"
            >
              {t('clear_all')}
            </button>
          ) : null}
        </div>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((r) => {
            const checkedCount = r.groups.reduce(
              (acc, g) => acc + g.items.filter((i) => checkedSet.some((c) => c.itemKey === i.key)).length,
              0
            );
            const pct = r.total ? Math.round((checkedCount / r.total) * 100) : 0;
            return (
              <div
                key={r.id}
                role="link"
                tabIndex={0}
                onClick={() => router.push(`/${locale}/route/${r.id}`)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    router.push(`/${locale}/route/${r.id}`);
                  }
                }}
                className="group block cursor-pointer overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-black/5 transition duration-300 hover:-translate-y-1 hover:shadow-xl focus:outline-none focus-visible:ring-2 focus-visible:ring-glaze"
              >
                <CityCover route={r} />

                <div className="p-4">
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="min-w-0 flex-1 truncate font-semibold text-ink">{r.name}</h3>
                    <span className="shrink-0 rounded-full bg-glaze/10 px-2 py-0.5 text-[11px] font-medium text-glaze">
                      {r.difficulty}
                    </span>
                  </div>

                  <div className="mt-2 flex items-center justify-between">
                    <WeatherCard cityId={r.cityId} lang={locale} cityName={r.city} />
                    <span className="text-xs text-gray-400">
                      {checkedCount}/{r.total}
                    </span>
                  </div>

                  <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-gray-100">
                    <div className="h-full rounded-full bg-glaze transition-all" style={{ width: pct + '%' }} />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </main>
  );
}
