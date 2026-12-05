// lib/home-filters.ts —— 首页筛选状态的纯函数实现
//
// 为什么单独抽出来：
//   之前 ExplorePanel 里 `toggleMain` 同时管三件事（主类数组、二级数组、手风琴展开），
//   取消 Chip 也复用它，导致「点 Culture ✕ 会顺带动到别的主类」这类交叉污染难以排查。
//   现在状态迁移全部收敛到这里，UI 层只做 dispatch：
//     · toggle*  —— 手风琴 chip 用：加/删，删主类时连带删它**自己的**二级
//     · remove*  —— 已选 Chip 的 ✕ 用：**幂等删除**，只碰目标那一项（及其子项）
//   任何 remove 都不会重置数组、不会碰其它主类/二级/地域，可被单测直接证明。
//
// 筛选语义（2026-11 重构 · 层级优先）：
//   · 偏好是**两层结构**：主类（Culture）→ 二级（Opera / Tea / Folk …）。
//   · 选了某主类的二级时，**二级取代主类**：只按二级匹配，绝不再把宽泛的主类
//     作为独立 OR 条件塞进去（否则 Opera 会被 Culture 的 66 城吃掉，形同没选）。
//   · 多个主类之间仍是 OR：`Culture›Opera` ∪ `Food›Hot Pot` = 命中 Opera 或 Hot Pot 的城市。
//   · 只选主类（无二级）时，按主类匹配；父类没选、单独勾的二级也能独立成条件。
//   · 地域：大区之间 OR；大区与省份取交集（选了华东又选四川 → 空结果，符合直觉）。
//   · 关键词：另外在组件里叠加。

export interface FilterState {
  /** 偏好主类（history / food / culture / nature / shopping / tech） */
  mains: string[];
  /** 偏好二级标签（opera / noodle / mountain …） */
  subs: string[];
  /** 大区 */
  regions: string[];
  /** 省份 */
  provs: string[];
}

export interface PrefLike {
  code: string;
  subs: { code: string }[];
}

export interface RegionLike {
  code: string;
  provinces: { code: string }[];
}

export const EMPTY_FILTERS: FilterState = { mains: [], subs: [], regions: [], provs: [] };

const push = (list: string[], value: string) => (list.indexOf(value) >= 0 ? list : [...list, value]);
const dropOne = (list: string[], value: string) => list.filter((x) => x !== value);
const dropAll = (list: string[], set: Set<string>) => list.filter((x) => !set.has(x));

/** 某个主类挂着的二级标签 code（找不到主类时返回空数组，绝不回退成全量） */
export function subsOfMain(prefs: PrefLike[], code: string): string[] {
  const p = prefs.find((x) => x.code === code);
  return p ? p.subs.map((s) => s.code) : [];
}

export function provincesOfRegion(groups: RegionLike[], code: string): string[] {
  const g = groups.find((x) => x.code === code);
  return g ? g.provinces.map((p) => p.code) : [];
}

// ── 偏好主类 ────────────────────────────────────────────────
/** 手风琴 chip：点一下加、再点一下删；删的时候只清掉它自己的二级 */
export function toggleMain(state: FilterState, code: string, prefs: PrefLike[]): FilterState {
  if (state.mains.indexOf(code) >= 0) return removeMain(state, code, prefs);
  return { ...state, mains: [...state.mains, code] };
}

/** 已选 Chip 的 ✕：幂等删除 —— 只动 `code` 和它自己的二级，其它条件原样保留 */
export function removeMain(state: FilterState, code: string, prefs: PrefLike[]): FilterState {
  const ownSubs = new Set(subsOfMain(prefs, code));
  return {
    ...state,
    mains: dropOne(state.mains, code),
    subs: ownSubs.size ? dropAll(state.subs, ownSubs) : state.subs.slice()
  };
}

// ── 偏好二级 ────────────────────────────────────────────────
export function toggleSub(state: FilterState, code: string): FilterState {
  const has = state.subs.indexOf(code) >= 0;
  return { ...state, subs: has ? dropOne(state.subs, code) : [...state.subs, code] };
}

export function removeSub(state: FilterState, code: string): FilterState {
  return { ...state, subs: dropOne(state.subs, code) };
}

// ── 地域 ───────────────────────────────────────────────────
export function toggleRegion(state: FilterState, code: string, groups: RegionLike[]): FilterState {
  if (state.regions.indexOf(code) >= 0) return removeRegion(state, code, groups);
  return { ...state, regions: [...state.regions, code] };
}

export function removeRegion(state: FilterState, code: string, groups: RegionLike[]): FilterState {
  const provs = new Set(provincesOfRegion(groups, code));
  return {
    ...state,
    regions: dropOne(state.regions, code),
    provs: provs.size ? dropAll(state.provs, provs) : state.provs.slice()
  };
}

export function toggleProvince(state: FilterState, code: string): FilterState {
  const has = state.provs.indexOf(code) >= 0;
  return { ...state, provs: has ? dropOne(state.provs, code) : [...state.provs, code] };
}

export function removeProvince(state: FilterState, code: string): FilterState {
  return { ...state, provs: dropOne(state.provs, code) };
}

export function clearFilters(): FilterState {
  return { mains: [], subs: [], regions: [], provs: [] };
}

export function countFilters(state: FilterState): number {
  return state.mains.length + state.subs.length + state.regions.length + state.provs.length;
}

// ── 匹配 ───────────────────────────────────────────────────
export interface FilterTarget {
  tags?: string[];
  subTags?: string[];
  region?: string | null;
  province?: string | null;
}

/** 一个 OR 分支：要么按二级匹配（subs 非空），要么按主类匹配（subs 为空） */
export interface PrefBranch {
  /** 主类 code；父类未选、单独勾选的二级为 null */
  main: string | null;
  /** 生效的二级标签；非空时**取代** main */
  subs: string[];
}

/**
 * 把「主类 + 二级」编译成若干 OR 分支。
 * 关键：某主类下只要有二级被选中，这个分支就只看二级，主类不再放行。
 */
export function prefBranches(state: FilterState, prefs: PrefLike[]): PrefBranch[] {
  const branches: PrefBranch[] = [];
  const claimed = new Set<string>();

  for (const main of state.mains) {
    const own = subsOfMain(prefs, main).filter((s) => state.subs.indexOf(s) >= 0);
    if (own.length) {
      own.forEach((s) => claimed.add(s));
      branches.push({ main, subs: own });
    } else {
      branches.push({ main, subs: [] });
    }
  }

  // 父类没被选中的二级：单独成一支，避免「勾了二级却毫无效果」
  for (const sub of state.subs) {
    if (!claimed.has(sub)) branches.push({ main: null, subs: [sub] });
  }

  return branches;
}

export function matchFilters(item: FilterTarget, state: FilterState, prefs: PrefLike[]): boolean {
  // ① 偏好：按分支 OR；分支内若指定了二级，就只认二级
  if (state.mains.length || state.subs.length) {
    const hit = prefBranches(state, prefs).some((b) =>
      b.subs.length
        ? b.subs.some((s) => (item.subTags || []).indexOf(s) >= 0)
        : !!b.main && (item.tags || []).indexOf(b.main) >= 0
    );
    if (!hit) return false;
  }
  // ② 地域：大区 OR，省份 OR，两者之间取交集
  if (state.regions.length && !(item.region && state.regions.indexOf(item.region) >= 0)) return false;
  if (state.provs.length && !(item.province && state.provs.indexOf(item.province) >= 0)) return false;
  return true;
}
