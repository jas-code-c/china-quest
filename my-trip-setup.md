# 自建行程（My Itinerary）实现说明

## 一、数据结构

```ts
// localStorage key: travel_trace_my_trips，值为 Trip[]（数组，支持多条行程）
interface Trip {
  tripId: string;
  cityId: string;                       // 路线 id，如 chengdu
  days: { day: number; items: string[] }[];  // items 存 itemKey
  updatedAt: number;
}
```

- 只存 `itemKey`，名称/类型/描述在 `/my-trip` 渲染时按语言包现场解析 → **切换语种不会残留旧语言**。
- 读写全部走 `lib/my-trips.ts`，带脏数据容错（过滤非法 day / 非字符串 key / JSON 损坏）。
- 单条行程最多 14 天（`MAX_DAYS`）。
- 暂时只落 LocalStorage，等后续接云端同步时只需替换 `readTrips / writeTrips`。

## 二、AI → 行程 的解析链路

```
AI 回复（Markdown）
   │ 点击气泡下方【存入我的行程】
   ▼
POST /api/itinerary/parse  { routeId, locale, markdown }
   │ 服务端加载该城市 getAllRoutes(locale) 的真实 POI
   │ 按 Day N / 第N天 切段，逐段做名称匹配（本地名 + 中文名）
   │ AI 编造的地点名一律匹配不上 → 自动丢弃
   ▼
{ days: [{ day:1, items:[itemKey...] }], total }
   │
   ▼
mergeParsedDays → writeTrips → Toast「已保存！去编辑」
   │
   ▼
/zh/my-trip?city=<cityId>&trip=<tripId>
```

**关键点**：解析在服务端做。浏览器不持有 100 城 POI 数据，也不会把 AI 的幻觉地名写进行程。

匹配做了归一化（去空格/标点、去括号后缀、去 `The` 前缀），因此
`The Palace Museum (Forbidden City)` 与 AI 写的 `The Palace Museum` 也能对上。

末尾的「实用提示 / Tips」段落会被 `stripTips()` 截掉 —— AI 常在总结里重复提到景点，
不截断会让它们全被算进最后一天。

### 无 Key 的演示模式同样可跑通
`lib/ai.ts` 的 `mockReply()` 现在会从 `buildRouteContext()` 的 `CURATED_ITEMS` 里
挑出真实 POI 名生成示例行程（每天最多 3 个、最多 3 天），
所以本地没配 `AI_API_KEY` 也能完整演示「AI 回复 → 保存 → 编辑」闭环。

## 三、编辑页 `/[locale]/my-trip`

| 区域 | 内容 |
| --- | --- |
| 顶部 | 城市选择器（切到已有城市的行程，或自动新建）、行程切换、新建行程 |
| 口袋区 | 该城市**尚未排期**的 POI；数据按需从 `GET /api/city-items?routeId=&locale=` 拉取 |
| 排期区 | Day 1..N 卡片，每条 POI 带上移 / 下移 / 移除；可新建、删除整天 |

**点选式交互**：点 POI → 浮层列出 `第1天 / 第2天 … / ＋ 新的一天` → 点某天即移入。
没有拖拽，避免移动端手势冲突。点外部或 Esc 关闭浮层。

### 状态管理
`useReducer` 统一管理 `trips / activeTripId / items / loadingItems`，
所有变更都通过 action（`ADD_ITEM / REMOVE_ITEM / MOVE_ITEM / ADD_DAY / REMOVE_DAY / NEW_TRIP / SELECT_TRIP`）。
变更函数（`addItemToDay` 等）是纯函数，跨天去重：同一 POI 出现在新的一天会自动从旧天移除。

`useEffect` 监听 `trips` 变化自动落盘；**只有 HYDRATE 完成后才写**，避免首帧用空数组覆盖已存数据。

## 四、多语言与适配
- `scripts/add-mytrip-keys.mjs`：**22 个 `mytrip_*` key × 17 语种**
- 天数复用既有 `web_day`（`第{n}天`）
- 桌面双栏 `lg:grid-cols-[320px_1fr]`，手机上下排列（排期在上、口袋在下）
- 口袋区独立滚动 `max-h-[320px] / lg:max-h-[60vh]`
- 上移/下移/删除按钮带 `aria-label`，首项/末项自动禁用
- 页脚新增「我的行程 / FAQ」常驻入口，避免 `/my-trip` 变成只能从 AI 弹窗进的孤岛页

## 五、自测路径

```bash
npm run build
```

浏览器：
1. 打开 `/zh/route/chengdu` → 右下「问 AI」→ 发送任意问题 → 等回复结束
2. 点气泡下方「存入我的行程」→ 出现「已保存！去编辑」提示
3. 点「去编辑」→ 跳转 `/zh/my-trip?city=chengdu&trip=…`，看到 Day 1/2/3 已排好
4. 在排期区点上移 / 下移 / 移除 → 顺序变化、POI 回到口袋区
5. 刷新页面 → 排期仍在（LocalStorage 持久化）
6. `/zh/my-trip?map=off` 与本页无关；调试降级用的是路线页地图的 `?map=off`

---

# 追加：自定义地点与交通节点（2026-11-08）

## 数据结构扩展（向下兼容）

```ts
type ItemKind = 'custom' | 'transport';

interface TripItem {
  key: string;               // custom_xxx / transport_xxx
  type: ItemKind;
  customName: string;        // 用户输入的原文，绝不翻译
  icon?: string;             // ✨ 🚄 ✈️ 🚌 🚕
}

type TripEntry = string | TripItem;   // 普通 POI 仍是字符串 itemKey
interface TripDay { day: number; items: TripEntry[] }
interface Trip {
  tripId; cityId; days; updatedAt;
  pocket?: TripItem[];       // 新建但尚未排期的自建条目
}
```

**兼容策略**：`TripEntry` 是联合类型，旧版本纯 `string[]` 读出后原样保留，
不需要迁移脚本。`readTrips()` 会逐条 `normalizeEntry()`：
字符串直接放行，对象校验 `key/type/customName`，脏数据丢弃。
`pocket` 是可选字段，旧数据缺它时默认 `[]`，落盘时自动补上。

> 云端同步尚未接入；后续接云时直接沿用同一 schema 即可（服务端只需能接受
> `TripEntry[]` 与 `pocket`）。

## key 前缀即类型
`custom_` / `transport_` 前缀本身就是类型标记，渲染时不用查表。
工具函数：`makeItemKey(kind)`、`entryKey(e)`、`isTripItem(e)`、`isSpecialKey(key)`。

## 交互
- 口袋区顶部两个按钮：「＋ 添加自定义地点」「＋ 添加交通」
- 自定义弹窗：一个输入框，支持任意语言，内容**原样保存**
- 交通弹窗：4 个工具（飞机/高铁/大巴/打车）+ 可选备注；
  `customName = 当前语种的工具标签 + ' · ' + 用户备注原文`
- 自建条目与普通 POI 共用同一套「点选 → 选 Day」浮层逻辑（`PocketRow` 统一形状）
- 从排期移除自建条目时会**退回口袋区**，不会凭空消失；删除整天同理

## 渲染
| 类型 | 样式 |
| --- | --- |
| `custom` | ✨ + 用户原文，白色普通行 |
| `transport` | 灰色条带（类似分割线）+ 图标 + 原文 |
| 普通 POI | 原有 📍/🍜/🏛️/🛍️ 行 |

**防打卡冲突**：自建条目行是 `<li>` + 纯文本，整行没有 `onClick`，
只有右侧上移/下移/删除按钮可点，并打上 `data-no-checkin` 标记。
实测点击自定义行与交通行不会弹出任何弹窗。

## AI 解析（`app/api/itinerary/parse/route.ts`）
新增 `TRANSPORT_PATTERNS`（中英各 4 类）：
`take/board/by a flight|high-speed train|train|bus|taxi`、`乘高铁/坐飞机/搭大巴/打车` 等。
命中后生成 `transport_` 节点，`customName` 原样保留 AI 的措辞，图标按工具映射。
每天最多 2 条、全文最多 6 条，用归一化文本去重；末尾 Tips 段落仍会被 `stripTips()` 截掉。

## 文案
`scripts/add-mytrip-custom-keys.mjs`：**15 个 key × 17 语种**
（`mytrip_add_custom` / `mytrip_add_transport` / `mytrip_vehicle_*` / 弹窗文案等）。
累计 `mytrip_*` 共 37 个 key。

## 实测
- 旧格式数据（纯字符串数组、无 pocket）→ 页面正常渲染，2 天 3 项，落盘后自动补 `pocket: []`
- 新建「My Secret Noodle Shop」→ 排入第1天 → ✨ + 英文原文
- 新建「高铁 · 去西安」→ 排入第2天 → 🚄 灰色条带
- 点击两类自建行 → `dialogs: []`（无打卡/景点弹窗）
- 刷新 → 两类条目与样式均保留

---

# 追加：跨城行程混排 + CitySelector（2026-11-08）

## 数据：彻底剥离单一 cityId
- `Trip.cityId` 降级为**仅兼容旧数据**的可选字段，新逻辑一律不读。
- 新增 `Trip.cities?: string[]`（口袋 Tab 的数据源）。
- `cityOfKey(key)` 从 `route_<cityId>_...` 反推城市；
  `tripCities(trip)` = 显式 cities ∪ 已排期 itemKey 推断 ∪ 旧 cityId。
- `readTrips()` 对没有 `cities` 的旧数据自动推断，所以**旧行程里如果本来就混着两个城市的 itemKey，
  打开后会自动出现两个 Tab**（实测：`cityId:'bj'` + 北京/西安 POI → Tab「北京 / 西安」）。
- `days[].items` 本就是 `TripEntry[]`，跨城 POI 只是不同前缀的字符串，无需改结构。

## CitySelector（`components/CitySelector.tsx`）
- 移动端全屏 / 桌面居中半屏 Modal；搜索框实时过滤 **中文名 / 英文名 / 拼音 / id**。
- 热门城市快捷标签（北京、上海、西安、成都）；「按地域分组」7 个折叠面板
  （复用既有 `region_*` 文案，无需新增翻译）。
- 选中即关闭弹窗、把城市加入 `trip.cities`、并把口袋 Tab 切过去。
- 搜索字段由 `/[locale]/my-trip` 服务端下发：`city / cityZh / cityEn / pinyin / region`。

## 口袋区多城市
- 横向滑动的城市 Tab（`overflow-x-auto`，实测高度仅 **32px**），末尾 `＋` 唤起 CitySelector。
- `poiByCity: Record<string, Poi[]>` 按城市缓存 POI，在途请求去重；切 Tab 不重复拉取、互不干扰。
- 排期行在多城时打城市小 Tag（`📍 乐山 乐山大佛`）；POI 名从**全部城市的缓存**里查，
  不受当前 Tab 影响。
- 上移/下移/删除/点选排期全部改为按 `entryKey()` 工作，跨城混排下同样顺畅。
- 移除某城 POI 后，它会回到**该城**的口袋（不是别的城市）。

## AI 解析器（`app/api/itinerary/parse/route.ts`）
- 新增 `cityIds?: string[]`：把当前行程的城市一起交给服务端，所有城市的策展 POI 一起参与匹配，
  合并进同一份 `days`。AIChatWidget 保存时从 `tripCities()` 读取并发送，保存后把 `data.cities` 补进 `trip.cities`。
- 交通节点新增 `fromCity` / `toCity`：在交通短语里按出现顺序匹配城市别名
  （中文名 / 英文名 / 拼音，`Xi'an` 与 `Xian` 通吃），首个为出发地、最后一个为目的地。
- 渲染：`🚄 高铁：成都 → 乐山`（工具标签按当前语种取词，原文仍保留在 `title`）。
- **防混淆**：先抓交通命中并记录原文 span，用 `blankSpans()` 把这段文本挖空，
  再拿剩余文本匹配 POI。实测「打车去宽窄巷子」只生成交通节点，不会重复把宽窄巷子排进去。
- EN 冠词补 `the`（`Take the train ...`），ZH 补「打车」。

## 文案
`scripts/add-city-selector-keys.mjs`：**8 个 key × 17 语种**；`mytrip_*` 累计 45 个。

## 端到端实测（真实 DeepSeek）
`/zh/route/chengdu` 提问「成都加乐山 3 天」→ 点「存入我的行程」→ 得到
`cities: ['chengdu','leshan']`，Day1 成都 POI + 交通，Day2 **成都与乐山 POI 混排**，Day3 成都 POI →
跳 `/zh/my-trip` 出现「成都 / 乐山」两个 Tab。
切到乐山：两个已排期的乐山景点从口袋消失；切回成都：口袋只剩成都剩余景点、无乐山项。
Day2 的乐山 POI 上移成功；删除峨眉山金顶后它回到乐山口袋。
注入带 from/to 的交通节点 → 显示「🚄 高铁：成都 → 乐山」；点击 `data-no-checkin` 行 → `dialogs: 0`。

## 验证
- tsc + build 通过（89 静态页，`/[locale]/my-trip` 7.86 kB / 122 kB）。
- 17/17 语种含「添加城市」按钮、0 MISSING_MESSAGE；8 个新 key 全齐。
- 移动端 390 无横向溢出，Tab 栏 32px；RTL 下 CitySelector 7 个地域分组正常。

---

# 追加：释放 AI 能力 + 修复保存按钮（2026-11-08 最后一轮）

## 一、`app/api/ai/route.ts` / `lib/ai.ts`
- **废除 100 城限制**：System Prompt 改为「可推荐中国境内任何真实地点」，
  策展数据降级为「优先锚点」，删掉「未覆盖就说明没有数据」的免责声明规则。
- **智能地理优化**：多城时必须按地理位置 / 距离 / 高铁航班合理性重排，
  开头用一句话解释；并明确「相邻城市聚拢、不可折返」，给出
  「广州、潮州、深圳 → 广州→深圳→潮州（或完全相反）」的示例。
  > 最初只写「必须重排」时模型偶尔仍照抄 广州→潮州→深圳；补上具体反例后才稳定输出目标顺序。
- **智能注入**：`matchCityIds(userText, locale)` 匹配中文名 / 英文名 / 拼音，
  把命中城市的真实 `CURATED_ITEMS` 用 `buildCitiesContext()` 一起塞进 Prompt；
  响应头 `X-TT-Cities` 把城市 id 回传前端，保存时交给 parse。
  - 两字中文城名后接 `路/街/巷/站/店/菜/话/人/胡同/大学` 不算城市（避免「北京路步行街」误命中北京）
  - 拉丁别名要求单词边界（避免 `asian` 里的 `xian`）

## 二、`app/api/itinerary/parse/route.ts` 兜底
- 未命中库内 itemKey、但看起来像地点的 Markdown 列表行 →
  `{ type:'custom', customName:<原文>, icon:'✨' }`；每段最多 4 个、全文 12 个、按归一化文本去重。
- 优先取 `**粗体**` 内容；否则取冒号前一段（若开头是上午/下午等时间词则取后一段）。
- 整行已含命中 POI 的跳过；交通命中文本先被 `blankSpans()` 挖空，不参与自定义提取。
- **只有废话才丢**：`希望能帮到你 / 祝您旅途愉快 / Tips / 注意 / 上午 / → 排序说明句` 等黑名单。
  实测纯废话回复 → `total: 0`。
- `routeId` 改为可选：没有路线页上下文时也能解析全自定义行程；
  正文里提到的城市会自动纳入 POI 池，pool 为空也不再 404。
- 修过一个小坑：`798艺术区` 曾被当列表序号剥成「艺术区」，现在只清空白与顿号。

## 三、`components/AIChatWidget.tsx` 保存按钮
- 条件从 `done && 有内容 && routeId` 改为 **`state !== 'streaming'`**：
  流式结束（含 error / aborted / 首页无 routeId）都显示按钮。
- 保存时发送 `msgCityIds[idx] + tripCities()`；解析为空 → Toast「没识别到可保存的地点，请重试」+ **重试按钮**；
  成功（含全自定义节点）→ 展示 Toast 后 900ms 自动 `router.push(/my-trip)`。
- 新增 `mytrip_save_empty` / `mytrip_save_retry` 两个 key × 17 语种。

## 四、实测
| 用例 | 结果 |
| --- | --- |
| 首页（无 routeId）问「我有五天时间，想去广州、潮州和深圳」 | 开头「为了减少折返，我为您安排了广州→深圳→潮州的顺路行程」；注入 header `guangzhou,shenzhen,chaozhou`；无免责声明；保存按钮出现 |
| 点保存 | Toast「已保存」→ 自动跳 `/zh/my-trip`，5 天排期落地，含跨城 POI 与自定义节点 |
| 「推荐景德镇 2 天行程」 | 智能注入生效，全部命中库内 13 个 POI，保存成功 |
| 追加「浮梁古县衙、丙丁柴窑、乐天市集」 | 3 个库外真实地点 → ✨ 自定义节点成功保存并在编辑页渲染 |
| 全自定义 Markdown（南锣鼓巷 / 五道营胡同 / 798艺术区） | 3 个 custom 节点；「希望能帮到你」被丢弃 |
| 拦截 parse 返回 `total:0` | 重试 Toast 与按钮出现，页面不跳走 |

---

# 追加：时段结构化 + 交通节点精准穿插（2026-11-08）

## 一、副标题
`ai_subtitle` / `ai_context` 17 语种统一改为「全能中国旅行规划师 / Expert China Travel Planner」，
组件固定显示 `ai_subtitle`（不再按 routeId 切换）。
`faq_cta_desc` 里残留的「100 条策展路线」也一并清掉，全站 grep 无旧文案。
`scripts/add-slot-keys.mjs` + `scripts/update-faq-cta.mjs`；另加 4 个时段标签 key × 17 语种。

## 二、System Prompt（`lib/ai.ts` 的 buildSystemPrompt）
> Prompt 的唯一生成点在 lib/ai.ts，`app/api/ai/route.ts` 负责组装上下文与注入。

- 强制按天 + 时段输出：Morning / Lunch / Afternoon / Evening（中文 上午/午餐/下午/晚上），
  一个地点一行。
- 交通规则：
  - 交通节点**必须**是独立的 Markdown 列表项，以 `Transport:` / `交通：` 开头
  - 同一天跨景区/区域必须在两个地点之间插入交通行，写明方式与时长
  - 不要遗漏第一段、不要捏造不需要的交通；步行可达要明说
  - 禁止写长篇「交通提示」段落
- 给了完整示例格式（`**Day 1 广州**` + 5 行含 Transport）。
- 上一轮的多城地理重排规则保留。

## 三、解析器重写为「逐行」（`app/api/itinerary/parse/route.ts`）
旧逻辑是「整段文本匹配 POI 池 → 按池顺序 push」，会打乱 AI 的顺序 —— 这正是「时序混乱」的根因。
现在逐行处理，**输出顺序 = AI 行顺序**：
- 时段：`slotOfLine()` 判 morning / noon / afternoon / evening（noon 必须先判）。
- `Transport:` / `交通：` 行 → transport 节点，`slot = 上一个地点的 slot`；
  也兼容以交通动作开头的短句与旧的跨城短语正则。
- 地点行 → 命中库内 POI 则生成 `{type:'poi', key:<itemKey>, customName:'', slot}`；
  否则生成 `custom` 节点（✨），同样带 slot。
- **防污染**：行首为「交通提示/温馨提示/建议/Tips…」或含「全天用/根据实际情况/希望能帮到你」的整行直接丢弃；
  「交通提示：全天用地铁…」不会再变成奇怪的星星节点。
  > 踩坑：一开始用「行内任意位置含建议」判断，把「上午：湖南博物院（建议开馆前到达）」误杀了，
  > 已收紧成**行首匹配** + 少量明确废话短语。
- 交通图标按文本里**最先出现**的方式选（「步行…或打车…」→ 🚶 而非 🚕）。
- 地点候选：优先粗体（排除时段词/Transport 词），否则取冒号后的一段。

### 数据结构（`lib/my-trips.ts`）
- 新增 `Slot` 类型 + `SLOT_ORDER` + `slotOf()`。
- `ItemKind` 增加 `'poi'`：库内 POI 也可以带 slot（key 仍是 itemKey，切语种不残留旧名）。
- `normalizeEntry()` 支持 poi 与 slot 校验；`removeItem/removeDay` 明确**不**把 poi 退回 pocket。
- `sortEntriesForDisplay()`：有时段按 morning→noon→afternoon→evening 分组，同组保持添加顺序；
  无 slot 权重相同 → **旧数据顺序完全不变**。
- `moveItem()` 改为按「显示顺序」交换，并用 `withSlot()` 把 slot 绑定到位置，
  避免排序把用户的移动撤销；跨时段移动时字符串 POI 会升级成 poi 型对象。

## 四、渲染（`components/MyTripClient.tsx`）
- DayCard 用 `sortEntriesForDisplay(day.items)` 渲染，显示极小 `上午/中午/下午/晚上` chip。
- `poi` 型条目按普通 POI 渲染（📍/🍜 图标、城市 Tag、库内名称），不显示 ✨、不设 `data-no-checkin`。
- 交通灰色条带也带时段 chip。上移/下移/删除基于显示顺序，实测可逆。

## 五、实测（真实 DeepSeek，长沙 1 日游）
AI 输出：
```
**Day 1 长沙**
- **上午**：湖南博物院（…）
- **交通**：从湖南博物院打车至橘子洲，约 20 分钟
- **午餐**：长沙米粉（…）
- **下午**：橘子洲（…）
- **交通**：从橘子洲步行至杜甫江阁，约 15 分钟（…）
- **晚上**：杜甫江阁（…）
```
→ 两段交通 ✓，解析得 6 个条目：
`poi:morning → transport:morning → poi:noon → poi:afternoon → transport:afternoon → poi:evening`
→ 保存后自动跳 `/zh/my-trip`，渲染顺序完全一致，时段 chip 与灰色交通条带正确穿插。
上移「橘子洲」/ 下移还原均生效且排序不撤销；旧纯字符串数据顺序不变。

构建：`✓ Compiled successfully / 89 静态页`；17/17 语种新副标题与 4 个 slot key 齐、0 MISSING_MESSAGE；
移动端 390 无横向溢出。

---

# 追加：独立行程 / 云端同步 / 分享 / 留言（2026-11-08）

## 一、AI 保存：每次都是新行程
`AIChatWidget.saveToTrip()` 不再查找 `host` 行程做 merge，而是：
```ts
createTrip(primary, maxDay, t('trip_ai_title'))  →  mergeParsedDays(...)  →  [新行程, ...旧行程]
```
- 标题默认「AI 规划行程 / AI Planned Trip」；旧行程完全不受影响
- 已登录时 `upsertCloudTrip()` 写入 `web_trips`，回写 `cloudId`
- 保存后跳 `/my-trip?trip=<newId>`
- 行程选择器里同名行程会自动加 `#1 / #2` 后缀，避免「AI 规划行程」重名分不清

## 二、行程切换 / 删除
- 顶部工具条：行程下拉（标题）+ `🗑️ 删除当前行程` + `🔗 分享` + 同步状态（已同步到云端 / 仅本地）
- 删除走二次确认弹窗（17 语种 `trip_delete_confirm`），确认后：
  本地立即移除 → 云端 `deleteCloudTrip()` 异步删 → 自动切到剩余第一个
- 全部删完 → 空状态卡片「暂无行程，请通过 AI 规划或手动添加」+ 新建 / 问 AI 入口

## 三、云端同步（web_trips）
- `lib/trips-cloud.ts`：`fetchCloudTrips / upsertCloudTrip / deleteCloudTrip / ensureShareId / fetchSharedTrip / copySharedTrip`
- 首屏：先渲染 localStorage，登录用户再异步拉云端，按 `localId(=tripId)` 比对 `updated_at` 合并，较新者胜出
- 编辑：先写本地，900ms 防抖 upsert（避免每次点选都打接口）
- 未登录 / 未配置：完全走本地，工具条显示「仅保存在本地」，点击提示「登录后可跨设备同步」并唤起登录框

## 四、分享
- `makeShareId()` 生成 6 位短 id（去掉易混字符，无额外依赖）
- 首次分享：确保云端已有该行程 → 写入 shareId → 弹窗展示 `${origin}/${locale}/share/${shareId}` + 复制
- 未登录点分享：提示 + 唤起 `tt-open-signin`（复用 AuthButton 的事件）
- `app/[locale]/share/[shareId]/page.tsx` + `ShareTripClient`：匿名只读渲染
  （城市标签 / 时段 chip / 交通条带 / 创建者脱敏信息），底部「Copy to My Trips」需登录，
  复制后新增一条属于当前用户的文档并跳 `/my-trip`；找不到 shareId 时给「链接不存在或已失效」

## 五、留言区（web_comments）
- `components/CommentSection.tsx`，接入分享页底部 + 路线详情页底部（`targetId = route_<id>`）
- 未登录只读 + 「登录后可以留言」；已登录输入 ≤500 字
- 乐观更新：先插 `pending` 条目，成功替换、失败回滚并提示
- 限流：同一用户对同一 target 1 分钟 1 条（localStorage 记录时间戳）

## 六、数据结构兼容
- `Trip` 新增可选 `title` / `shareId` / `cloudId`，旧数据无这些字段照常读取
- 抽出 `normalizeTrip()`：本地与云端共用同一套归一化，避免两条通路结构漂移
- `readTrips()` 改为 `map(normalizeTrip).filter(Boolean)`，行为不变

## 七、本文件涉及的文件
新增：`lib/trips-cloud.ts`、`lib/comments.ts`、`components/CommentSection.tsx`、
`components/ShareTripClient.tsx`、`app/[locale]/share/[shareId]/page.tsx`、
`scripts/add-trip-share-comment-keys.mjs`
修改：`lib/my-trips.ts`、`components/AIChatWidget.tsx`、`components/MyTripClient.tsx`、
`components/RouteDetailClient.tsx`、`messages/*.json` × 17、`cloudbase-setup.md`

## 八、实测
| 用例 | 结果 |
| --- | --- |
| 预置旧行程「旧行程」→ AI 保存长沙行程 | 变成 2 条：`AI 规划行程`（8 项）+ `旧行程`（1 项，未被污染） |
| 切回旧行程 | 仍只有 `天安门广场` 一项 |
| 删除当前行程 | 二次确认弹窗 → 确认后剩 1 条并自动切换 |
| 删完最后一条 | 空状态卡片 + 新建/问 AI 入口 |
| 未登录点分享 | 提示「登录后才能生成分享链接」并唤起登录框 |
| 打开 `/zh/share/abc123` | 「分享链接不存在或已失效」+ 返回 |
| 路线页底部 | 留言区渲染，未登录显示登录引导 |
| 构建 / 17 语种 / 移动端 | 构建通过；新 key 17/17；390px 无横向溢出 |

---

# 追加：行程标题可重命名（2026-11-08）

## 交互
- 行程选择器右侧新增**当前行程标题**（`max-w-[200px] truncate` + ✏️），点击原位变 `<input>`，
  旁边出现「保存」按钮；**Esc 取消**、**失焦/回车提交**、空值不生效（避免误清空）。
- 切换行程时自动退出编辑态，避免把 A 的名字写到 B 上。
- 标题最长 40 字符（`maxLength` + `renameTrip()` 内再 slice 一次，双保险）。

## 数据
- `lib/my-trips.ts` 新增纯函数：
  ```ts
  renameTrip(trip, title): Trip  // 只改 title + updatedAt，标题相同或为空则原样返回
  ```
- Reducer 新增 `RENAME_TRIP`：只 map 命中的 trip，不动其他行程。
- 本地立即落盘（原有 `writeTrips` effect）；登录状态下由既有的 900ms 防抖 effect
  自动 `upsertCloudTrip()`，无需额外调用。

## 下拉列表截断
原生 `<option>` 不支持 CSS 省略号，所以用 `ellipsize(text, 24)` 在**字符串层面**截断并补 `…`；
`<select>` 自身再加 `max-w-[220px] truncate text-ellipsis`，实测 40 字长标题下页面无横向溢出。

## 文案
`scripts/add-trip-rename-keys.mjs`：`trip_rename` / `trip_name_placeholder` / `trip_save_name`
× 17 语种（placeholder 英文为 "Enter trip name"）。

## 实测
| 用例 | 结果 |
| --- | --- |
| 点标题 → 输入框 | 预填当前标题，placeholder「输入行程名称」 |
| 输入「成都美食三日」+ 回车 | localStorage.title 与下拉选项、标题 chip 同步更新 |
| 刷新页面 | 仍为「成都美食三日」，未丢失 |
| 40 字长标题 | 下拉显示 24 字 + `…`；select 宽 220px；页面无横向溢出 |
| Esc 取消 | 标题保持不变 |
| 英文站 | placeholder = "Enter trip name"，保存按钮 = "Save" |

---

# 追加：我的行程提升为全局一级导航（2026-11-08）

## 一、Header 入口（`app/[locale]/layout.tsx`）
导航条顺序：**[✈ 我的行程] → 常见问题 → 排行榜 → 个人中心 → 登录 → 语言**。
- 用**釉蓝实心胶囊**（`bg-glaze text-white` + 淡投影），和其余三个灰色描边胶囊明显区分 ——
  一眼能看出这是主功能，而不是又一个次级入口。
- 图标用内联 SVG 纸飞机（Lucide `send`，白色描边），**没用 ✈️ emoji**：彩色 emoji 落在釉蓝底上
  对比度差、各平台字形不一；SVG 在 15px 下依然清晰。
- 断点：文字标签 `hidden lg:inline`（≥1024 显示文字，以下只留图标），
  图标态宽度 28px、文字态 94~125px。

### 为什么标签断点从 sm 挪到 lg（实测数据）
加了第 4 个入口后按 640/768/1024/1280 逐语种量 `header 首行 scrollWidth`：

| 语种 | 640 | 768 | 1024 | 1280 |
| --- | --- | --- | --- | --- |
| zh | 786 > 640 ✗ | 786 > 768 ✗ | 1024 ✓ | 1152 ✓ |
| de | 857 > 640 ✗ | 857 > 768 ✗ | 1024 ✓ | 1152 ✓ |
| ru | 888 > 640 ✗ | 888 > 768 ✗ | 1024 ✓ | 1152 ✓ |
| ar | 897 > 640 ✗ | 897 > 768 ✗ | 1024 ✓ | 1152 ✓ |

内容最小宽约 786~897px，所以在 640/768 一放文字必溢出（德语在加这个入口前就已经溢出 640）。
挪到 `lg` 后 **17 语种 × 390/640/768/1024/1280 全部 `scrollWidth <= clientWidth`**，
中小屏统一图标态。另外把首行 `gap-1 px-3` 收紧为 `gap-0.5 px-2`，360px 下也刚好放得下。

## 二、全局快捷浮层（`components/TripShortcut.tsx`）
- 位置：`fixed bottom-[4.75rem] end-5`（`sm:bottom-[5.25rem] sm:end-6`），
  正好坐在 AI 悬浮球上方，**间距 12px 不重叠**（实测 `overlapWithAI: false`）；`z-[1090]` 低于 AI 的 1100。
  用 `end-*` 逻辑属性，RTL 自动镜像（阿拉伯语下出现在左下角）。
- 显示条件：`localStorage.travel_trace_my_trips` 里**至少 1 条带 days 的行程**，且当前不在 `/my-trip`。
- 内容：`📅 查看我的行程` + 行程数角标（小屏仅图标 + 数字）。
- 实时性：`writeTrips()` 统一 `dispatchEvent('tt-trips-updated')`，浮层监听该事件 +
  `storage` + `focus`，所以 AI 保存完立刻出现、删完立刻消失，**不用刷新页面**。

## 三、个人中心（`components/ProfileClient.tsx`）
在 `h1` 下方、用户卡**之前**插入「我的行程」快捷卡（釉蓝图标块 + 标题 + 行程数角标 + `mytrip_sub` 说明 + 箭头），
hover 时箭头轻微位移；RTL 下箭头自动翻转。页脚的常驻入口保留，两处不冲突。

## 四、文案
`scripts/add-nav-mytrip-keys.mjs`：`nav_my_trip` / `shortcut_view_trip` × 17 语种。

## 五、实测
| 用例 | 结果 |
| --- | --- |
| 首页点导航「我的行程」 | 跳转 `/zh/my-trip`（桌面 94px 实心胶囊，`rgb(43,91,132)`）|
| 390 / 360 小屏 | 仅图标，首行 `scrollWidth == clientWidth`，无横向溢出 |
| 640/768/1024/1280 × zh/de/ru/ar/th | 全部不溢出；≥1024 出文字，≤768 仅图标 |
| 有行程时 | 首页右下出现 `📅 查看我的行程 2`，与 AI 悬浮球间距 12px、无重叠、可点击 |
| 无行程时 | 不渲染（`localStorage` 为空） |
| 删除最后一条行程后回首页 | 浮层自动消失（`tt-trips-updated` 生效） |
| 已在 `/my-trip` | 浮层隐藏，避免重复入口 |
| RTL 阿拉伯语 | 导航镜像、浮层在左下、标签 `رحلتي` |
| 17 语种 | 首页 17/17 含 `/my-trip` 链接且渲染对应语种标签，0 MISSING_MESSAGE |

---

# 追加：修复行程城市污染 + 解析器废节点（2026-11-08）

## 一、城市污染：两处都改了才彻底
**根因 1（前端）**：`AIChatWidget.saveToTrip()` 会去 `readTrips()` 里找「包含 routeId / 注入城市」的旧行程，
把它的 `cities` 当 `cityIds` 传给解析器，最后又 `cities: [...tripCities(merged), ...parsedCities, ...cityIds]` 做并集。
→ 只要历史上存过北京，问西藏时北京就必然混进来。

**根因 2（服务端）**：`parse` 直接 `cities: metas.map(id)`，而 metas 是「路由上下文城市 + 请求城市 + 正文城市」的并集，
routeId 也被算进去。

**修法**
- 前端：删掉 `host / hostCities`，只传 `injected（X-TT-Cities）+ routeId` 供 POI 匹配；
  保存后 `cities` **直接覆盖**为 `data.cities`，不做任何并集；空则回退 `[homeCity]`。
- 服务端：新增 `usedCities`（命中的 POI 城市 + 交通起终点），
  输出 `cities = mentioned ∪ usedCities` 并裁剪到本次加载的池内 —— routeId 不再出现在结果里。
- 跳转参数改用 `merged.cities[0]`。

## 二、解析器废节点：`placeCandidate` 收的是带 `- ` 的原始行
`- **午餐**：德吉路一带藏餐` → 首段是 `- 午餐`（不匹配 `NON_PLACE`）→ 既没剥前缀也没拿到正文，
于是生成 `✨ - 午餐`；时段 chip 再一拼就成了 `✨ 晚上 - 晚上`。

**重写**
- 新增 `splitPrefix()`：先剥项目符号 / `**`，再按「≤6 字的非地名词 + 冒号」拆出 `prefix / content / slot`。
- 新增 `customNameOf()`：有前缀时保留整句（`午餐：德吉路一带藏餐或川菜`），
  去掉句末括号注释，上限 48 字（旧 24 字会截断长句）。
- 新增 `PURE_LABEL`：`- 交通`、`- 午餐` 这类「只有标签没有正文」的行直接跳过，
  不再变成节点、也不更新时段占位。
- 交通：`Transport:` / `交通：` 取冒号后内容，并再兜底剥一次前缀；
  结果若只剩「交通/transport」则丢弃，绝不出现名字叫「交通」的节点。
- POI 命中改为「正文主体≈地点名」：命中名占正文 **≥50%** 才算 POI，
  否则「八廓街周边闲逛」会被库内「八廓街」吞掉、丢失原意。命中比例不足时保留整句为 custom。

## 三、时段
`slot` 优先取前缀（上午/午餐/下午/晚上/早餐…），其次整行扫描；
`上午：布达拉宫（需提前预约…）` → `slot: morning`，正文剥离括号后为 `布达拉宫`，命中库内 POI 时走 poi 节点。

## 四、顺带修掉
`🚄 高铁：— → 日喀则` 这种占位符：`MyTripClient` 与 `ShareTripClient` 的交通标签改为
「有起点无终点 → `北京 →`」「有终点无起点 → `→ 日喀则`」，不再出现 `—`。

## 五、实测（真实 DeepSeek，首页提问「西藏拉萨林芝日喀则，规划一下」）
| 检查项 | 结果 |
| --- | --- |
| `X-TT-Cities` | `shigatse,lasa,linzhi`（正确注入，未带 bj）|
| 预置「北京旧行程」后再保存 | 新行程 `cities = ["shigatse","lasa","linzhi"]`，**不含 bj**；旧行程原样保留 |
| 口袋 Tab | 日喀则 / 拉萨 / 林芝（3 个，无北京）|
| 排期条目 | 8 天 39 条，0 废节点 |
| 补充提问（点名德吉路 / 八廓街） | 出现 `✨ 中午 午餐：德吉路一带藏餐`、`✨ 晚上 晚上：八廓街周边闲逛` |
| 旧 Bug 模式扫描 | 39 行里 `/^-/`、`/交通$/`、`/晚上 - 晚上/` 命中 **0** |
| 切回北京旧行程 | Tab 只有「北京」，条目仍是 1 项（未被污染）|
| 回归：长沙样式 | 6 条：poi/morning → transport → poi/noon → poi/afternoon → transport → poi/evening |
| 回归：英文跨城 | `cities=["bj","xian"]`，transport 带 `fromCity/toCity` |
| 回归：纯废话 + 空时段 | `total: 0` |
| 回归：`- 交通`、`- 午餐`、`- 交通：` | 均不生成节点（`total` 只剩真实地点）|

---

# 追加：AI 行程补齐交通 + 官方路线一键复制（2026-11-08）

## 一、System Prompt：把「首段交通」变成硬约束（`lib/ai.ts`）
原来只有一句 "Do NOT omit the first leg of the day"，模型经常直接从 Morning 开始。改成两条铁律：
- **第一条**：每天的第一条 bullet 必须是交通（酒店/上一站 → 当天第一个地点），位置在 Morning 之前；
  并给了正面例子「交通：从酒店打车至磁器口古镇，约 20 分钟」。
- **第二条**：同一天跨景区必须有交通条目写方式与时长；步行可达也要写「步行 X 分钟」，不许省略也不许编。
输出示例也补了一行 `- **Transport**: 从酒店打车至陈家祠（约 20 分钟）`。

## 二、解析器：前缀去重 + 首段交通排序
- `customNameOf(prefix, content, slot)`：前缀的时段与条目 slot 一致时**去掉前缀**
  （左侧 chip 已经在表达同一信息），`上午：磁器口古镇` → `磁器口古镇`；
  前缀没有对应时段（如「早餐」）则保留，信息不丢。
- **首段交通的排序坑**：它没有时段词 → `slot` 为空 → `sortEntriesForDisplay` 把「无 slot」权重定为 4，
  会排到当天**最后**。现在解析末尾补一遍：无 slot 的 transport 继承**后面最近**有时段条目的 slot
  （通常是 morning），既排在 Morning 之前、chip 也合理。

## 三、官方路线 → 个人行程（`AddRouteToTrip`）
- 服务端 `app/[locale]/route/[id]/page.tsx` 用 `toSeed(route)` 把路线压成
  `{routeId,title,cityId,days:[{day,items:[{key,slot}]}]}` —— 只传 itemKey 与时段，
  **不把 170KB 路线数据推给客户端**。
- 客户端 `lib/my-trips.ts → tripFromRoute(seed)`：
  - **深拷贝**：逐条重建 `{key,type:'poi',customName:'',slot}`，不持有 route 对象的任何引用；
  - **同天防重**：每天一个 `Set<string>`，重复 itemKey 直接跳过；
  - 新 `tripId`、`title = route.name`、`cities = [cityId]`、`fromRouteId = route.id`。
- 按钮位置：路线页打卡进度条正下方（`＋ 添加到我的行程`）。
- 防狂点：`hasRouteCopy(trips, routeId, title)`（命中 `fromRouteId` 或同名）→ 弹二次确认
  「你已添加过该路线，是否继续生成一份副本？」→ 取消 / 继续生成。
- 添加成功：Toast「已添加，去编辑」+ 链接到 `/my-trip?trip=<id>`，7 秒自动消失；
  已登录时异步 `upsertCloudTrip` 回写 `cloudId`。

## 四、文案
`scripts/add-route-copy-keys.mjs`：`route_add_to_trip` / `route_added_toast` /
`route_duplicate_warning` / `route_duplicate_confirm` × 17 语种。

## 五、实测
| 用例 | 结果 |
| --- | --- |
| `/zh/route/bj` 点「添加到我的行程」 | 生成 `北京 · 皇城文化线`，cities `["bj"]`，fromRouteId `bj`，5 天 **15** 条（官方 total=15，逐日 4/3/3/3/2 完全一致）|
| 再点一次 | 弹「你已添加过该路线…」，点取消 → 仍是 1 份；点「继续生成」→ 2 份、tripId 不同 |
| 去 `/my-trip` 删掉第 1 天 3 条 → 刷新 `/zh/route/bj` | 官方仍显示 `0/15`、景点列表无损（数据完全隔离）|
| 单元测试（真实编译产物，10 条断言） | 同天去重、保留首个 slot、标题/城市/来源、两次 tripId 不同、外部改 seed 不影响行程、改行程不影响 seed、fromRouteId 命中、同名命中、其他路线不误判、空路线兜底 —— 全过 |
| AI「重庆 2 日游」 | 每天第一条 bullet 都是「交通：从酒店打车至…」；保存后 Day1 首行 `🚕 上午 从酒店打车至解放碑（约 15 分钟）`，自定义条目名称已无「上午：/下午：」重复前缀 |
| 17 语种 | 路线页 17/17 渲染出对应语种的「添加」文案，0 MISSING_MESSAGE |
| 移动端 390 / RTL | 按钮 132px 不溢出；阿拉伯语 `＋أضف إلى رحلتي` 正常 |

---

# 追加：新手引导弹窗 GuideModal（2026-11-08）

## 组件拆分（`components/GuideModal.tsx`）
- `GuideModal({ open, onClose })`：纯受控展示。全屏半透明遮罩（`bg-[#0d1b26]/55` + `backdrop-blur-sm`），
  居中白色圆角卡片（`rounded-3xl`），3 步：🌍 选目的地与偏好 → ✨ AI 排行程 → 📍 打卡点亮地图。
  底部釉蓝主按钮「开始探索」，右上角 ✖（用 `end-3`，RTL 自动跑到左上）。
  关闭方式：主按钮 / ✖ / 点遮罩 / `Esc`；打开时锁 `body` 滚动并恢复。
- `GuideHost`：触发逻辑。首屏 `useEffect` 检查 `travel_trace_guide_shown`，没有就 **1s 后**弹；
  关闭即写 `true`。监听 `tt-open-guide` 事件可随时重开（页脚「?」就是这么做的）。

## 挂载与入口
- `app/[locale]/layout.tsx` 里挂 `<GuideHost />`（client），全站生效、App Router 下只跑一次。
- `components/SiteFooter.tsx` 在「我的行程 / FAQ」旁加了一个 20px 的圆形「?」按钮（`aria-label=guide_help`）。

## 视觉细节（踩过的两个小坑）
1. 主按钮原本自动 `focus()`，结果被 `focus-visible` 的描边压出一圈深色环，很脏 ——
   改成聚焦卡片容器（`tabIndex={-1}` + `outline-none`），键盘用户仍可 Tab 到按钮。
2. 动画写在 `app/globals.css`（`tt-guide-fade` / `tt-guide-pop`），并加了
   `prefers-reduced-motion` 兜底。

## 文案
`scripts/add-guide-keys.mjs`：10 个 `guide_*` key × 17 语种
（title / 3×title / 3×desc / start / close / help）。
> 仓库里还留着更早一版没人引用的 `guide_step_1..8` 与 `guide_btn`（grep 无引用），暂未清理。

## 实测
| 用例 | 结果 |
| --- | --- |
| 清掉 localStorage 刷新 | 0.4s 时未弹；1.4s 时弹出，标题「三步开启你的中国之旅」，3 个步骤，主按钮「开始探索」|
| 点「开始探索」 | 关闭 + `travel_trace_guide_shown=true` + `body.style.overflow` 复原 |
| 刷新 | 不再自动弹 |
| 页脚「?」 | 立即重新打开 |
| Esc / ✖ / 遮罩 | 三种方式都能关，并写入标记 |
| 移动端 390×844 | 卡片 358×415，完整可见、无横向溢出 |
| 德语长文案 | 标题/按钮正常，步骤高度 85px，页面无溢出 |
| RTL 阿拉伯语 | 标题右对齐、图标在右、✖ 在左、按钮「ابدأ الاستكشاف」|
| 17 语种 | 10 个 key 全齐；三种语言页脚 aria-label 均渲染 |

---

# 追加：引导弹窗的常驻入口（2026-11-08）

## 三个入口，统一走 `tt-open-guide` 事件
| 位置 | 形态 | 说明 |
| --- | --- | --- |
| Header（语言切换左侧） | 指南针图标 28px | 与 FAQ 的「?」明确区分；`title`/`aria-label` = `guide_nav_tooltip` |
| 页脚 | `🧭 使用指南` 文字链接 | 原来是光秃秃的「?」，已换掉 |
| AI 弹窗 | 输入框上方一行小字 | 仅 `messages.length === 0`（首次打开、无对话）时出现 |

新组件 `components/GuideButton.tsx`：`variant="icon"` / `variant="link"` 两种形态，
内部只负责 `dispatchEvent(GUIDE_EVENT)`，弹窗本体仍由 layout 里的 `GuideHost` 管理。

## 移动端不被挤压（实测调整）
加第 6 个入口后 360px 下首行溢出 **18px**（378 vs 360）。两处让位：
1. 语言切换器在 `<sm` 只保留「地球 + 箭头」，隐藏当前语言文字（下拉里仍能看到）；
2. 导航组 `gap-0.5` → `gap-0`（`sm:gap-2` 不变）。

改完实测：360 / 390 / 768 三档 `header 首行 scrollWidth == clientWidth`，
品牌文字 `scrollWidth == clientWidth`（无截断），页面无横向滚动。

## 文案
`scripts/add-guide-entry-keys.mjs`：3 个 key × 17 语种
（`guide_nav_tooltip` / `guide_footer_link` / `guide_ai_hint`）。

## 实测
| 用例 | 结果 |
| --- | --- |
| Header 指南针 | 弹出「三步开启你的中国之旅」|
| 页脚「使用指南」| 弹出；文案按语种切换（ar 为 `دليل الاستخدام`）|
| AI 弹窗提示 | 显示「🧭 第一次来？查看新手指南」，点击后弹窗叠在 AI 面板之上（`elementFromPoint` 命中引导卡）|
| 德语 390px | 提示文案 340px 单行不溢出 |
| 17 语种 | 页脚链接 + 头图标 tooltip 全部渲染，0 MISSING_MESSAGE |
| 构建 | `✓ Compiled successfully` / 89 静态页 |

> 注意：本轮中途发现 `.next` 产物不完整（`BUILD_ID` 缺失、CSS 404、页面无样式），
> 已 `rm -rf .next` 全量重建。以后若页面“突然没样式”，先查 `curl -I /_next/static/css/*.css` 是否 200。

---

# 追加：引导弹窗内容升级（2026-11-08）

## 三个步骤现在带「卖点胶囊」
| 步骤 | 描述要点 | Tags |
| --- | --- | --- |
| 1 🌍 挑选目的地与偏好 | 按城市、地域和兴趣筛选 | `100+ 精选路线`、`实时天气` |
| 2 ✨ AI 智能规划与排期 | 说几天，生成含交通与餐饮的跨城行程 | `全能 AI`、`跨城规划`、`高度自定义` |
| 3 📍 打卡足迹与社交分享 | 点亮地图 + 排行榜 + 分享行程 + 留言 | `点亮地图`、`全球排行榜`、`分享与留言` |

胶囊样式：`rounded-full bg-glaze/[0.09] text-glaze px-2 py-0.5 text-[10px]`（浅釉蓝底），
容器 `flex flex-wrap gap-1`，长语种自动换行、不挤压。

## 布局重构：头 / 滚动区 / 底栏三段
内容变多后，卡片改成 `flex flex-col` + `overflow-hidden`：

```
卡片（max-h: calc(100dvh - 3rem)）
├─ header（shrink-0）：标题 + ✖（absolute，永远可见）
├─ ol（min-h-0 flex-1 overflow-y-auto）：3 个步骤，只有这里滚动
└─ footer（shrink-0）：开始探索按钮
```

这样即使内容超出（实测德语在 360×640 下卡片被打到 592px 上限），
**✖ 和主按钮都固定可见**，只有中间步骤区滚动 —— 之前整卡滚动会把按钮顶出屏幕。

## 实测
| 视口 | 卡片 | 结果 |
| --- | --- | --- |
| 1280×900（zh） | 448×485 | 不滚动，三列胶囊单行排开 |
| 390×844（zh） | 358×497 | 不滚动 |
| 360×640（zh） | 328×516 | 不滚动 |
| 360×640（de） | 328×592（触顶） | 仅步骤区滚动，按钮与 ✖ 在视口内 |
| 390×844（ar） | — | RTL 镜像正确，✖ 在左上，11 个胶囊全部渲染 |

文案：`scripts/upgrade-guide-content.mjs`，3 个描述改写 + 8 个 tag key × 17 语种
（`guide_step1_tag1..2`、`guide_step2_tag1..3`、`guide_step3_tag1..3`）。
构建 `✓ Compiled successfully` / 89 静态页；17 语种页面 0 MISSING_MESSAGE。
