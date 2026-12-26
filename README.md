# China Quest（Web 端 · 最终版）

面向外国游客的中国城市旅行攻略站：**110 城行程**、打卡足迹、勋章收集、地图、天气、AI 行程规划、费用预估。Next.js 14 App Router + TypeScript + Tailwind，17 语种 i18n。

> **范围**：本仓库只含 Web 端。微信小程序端（`travel-trace/`）不在本仓库改造范围内；两端共享的数据口径见「天气双端同步」。

---

## 1. 快速开始

```bash
npm install
env -u NODE_OPTIONS npm run build     # 必须清掉 NODE_OPTIONS：其中的 safe-delete 垫片会拦正常构建
env -u NODE_OPTIONS npm start         # 服务必须后台启动（cmd & 会被回收）
```

> 重启前先 `lsof -tiTCP:3000 -sTCP:LISTEN | xargs kill -9` 杀干净旧 server，否则旧 chunk 会用 "Application error: client-side exception" 误报。

`npm run` 可用脚本：`dev` / `build` / `start` / `lint` / `audit:tags` / `indexnow` / `validate:data`。`prebuild` 会自动重建搜索索引。

### 环境变量（`.env.local`，不入库）

| 变量 | 用途 |
| --- | --- |
| `NEXT_PUBLIC_CLOUDBASE_ENV_ID` | CloudBase 环境；未配置则打卡/评论/行程纯本地 localStorage |
| `AI_API_KEY` / `AI_BASE_URL` / `AI_MODEL` | AI 行程规划；无 Key 自动降级 Mock 模式 |
| `QWEATHER_API_KEY` + `QWEATHER_API_HOST`（或 `QWEATHER_BASE`） | 和风天气 v7 |

完整清单见 `deployment-env.md`。

---

## 2. 数据架构（110 城）

真实城市口径是 `data/routes.js` 的 `getPlannableRoutes()`（过滤 5 条无 `items` 的占位 `route_2~6`），当前 **110 城 / 110 条官方路线，1:1**。`RAW_ROUTES`（115）含占位，不用于展示。全站规模数字**唯一来源**是 `lib/site-stats.ts`（`TOTAL_CITIES` / `TOTAL_ROUTES` / `STAT_VALUES` / `fillStats()`）：17 语词库写 `{cities}` / `{routes}` 占位符，渲染时注入，加城不必改 17 份 JSON。客户端组件不要 import `site-stats`（会把 `data/cities.js` 带进共享 chunk），由 `layout` 以 props 下发。

| 数据源 | 作用 |
| --- | --- |
| `data/routes.js` | BASE 手工城市；`RAW_ROUTES` = BASE + EXTRA + MANUAL |
| `scripts/gen-extra-cities.mjs` + `scripts/extra-items.mjs` | **生成城真源**：改城市/条目必须改脚本后 `node scripts/gen-extra-cities.mjs` 重跑，再注入 zh/en 词库；不要直接改 `cities-extra.js` |
| `data/cities.js` | 城市 → 和风 LocationID（adcode）+ 经纬度，双端同口径 |
| `data/cities-extra.js` / `cities-manual.js` | 生成器产出 / 手工城（超 9 条模板的城，如十堰 4 天 16 条） |
| `data/trip-city-ids.js` | 城市 → Trip.com 数字 ID |
| `data/city-travel-info.js` | 机场 / 高铁站 / 花季等出行信息 |
| `data/provinces.js` | 城市 → 省份 code + 大区（地图与二级筛选） |
| `data/city-rank.js` / `curated-subtags.js` | 编辑榜排序 / 偏好子标签 |
| `data/coffee-shops.js` | 特色咖啡馆（20 城 × 2 = 40 家，**独立维度，不进打卡分母**） |
| `data/city-badge-icons.ts` | 城市徽章 path 数据（见下） |
| `lib/city-images.ts` | 110 城实景图 + 渐变兜底 |
| `messages/<locale>.json` | 17 语种文案；zh/en 全量，其余 目标→en→zh 兜底链 |

**城市归一化（2026-11 完成）**：阳朔→桂林、神农架→十堰（并入）；曲阜→济宁、平遥→晋中、五台山→忻州、武夷山→南平、腾冲→保山、凯里→黔东南（改名地级市）；新增潍坊、宜宾。老用户打卡通过 `lib/checkins.ts` 的 `CITY_ALIAS` + `ITEM_ALIAS` + `migrateCheckin()` 在读取时惰性迁移（不回写），旧足迹不丢。改城市 ID 务必同步加 alias。

**新增城市流程**：改 `gen-extra-cities.mjs` / `extra-items.mjs` → 重跑生成 → 补 17 语（`scripts/i18n-local.mjs` 流水线）→ 同步 8 处（cities / provinces / cities-extra / cities-manual / city-images / trip-city-ids / city-travel-info / curated-subtags + city-rank + badge-icons 的 ALIASES）。行程铁律：地理片区连续防折返；同一天不超过一个重量级公园。

**多语言路由**：`lib/locales.ts` + `messages/*.json`。首访语言协商在 `middleware.ts`（`strictAcceptLanguage()` 只保留主标签精确命中 17 语的条目，307 + `Vary: Accept-Language`，`NEXT_LOCALE` cookie 优先）。**客户端绝不 import `utils/i18n`**（静态 require 17 份词库，曾把 3MB 打进首屏）；纯元数据走 `data/lang-list.js`。

---

## 3. 勋章机制

### 城市勋章 `data/city-badge-icons.ts`
- 100+ 城有专属 SVG path，未覆盖城市走 `GENERIC_ICON`（群山 + 城门）通用保底。`badgeIconOf(cityId)` 经 `ALIASES` 归一（`bj→beijing`、`lasa→lhasa`、`tengchong→baoshan`、`kaili→qiandongnan` 等）。
- `BadgeIcon` 可选项：`body`（亮金主体）/ `cut`（珐琅镂刻）/ `shade`（暗金分面）/ `weight`（白描补边）/ `splitFill`（独立物件重叠时逐条填）/ `mirrorTop` + `mirrorAxis`（素材下半被斜线截断时，上半原位 + 垂直镜像补全，如黔东南银饰）。
- 三档 `BadgeThumbTier`：`locked`（0 条，灰）/ `explored`（≥1 条，彩色）/ `mastered`（100%，烫金 + 呼吸微光）。
- 触发 `lib/city-badge-trigger.ts`：首次打卡 = 1★ explored，全部打卡 = 3★ mastered，两级各自只弹一次；旧 `tt_badge_seen_<city>` 键兼容为 mastered 已弹。勋章 Canvas 现画，不上传图片。
- 徽章标题**只渲染英文城市主标题**，不补本地中文名。

### 类别勋章 `data/category-badge-tiers.ts`
四维（景点 / 美食 / 文化 / 城市）固定里程碑 **10 / 30 / 60 条 = 铜 / 银 / 金**，与动态等级体系**完全独立**——改路线数据不会收回用户已得勋章。

### 动态等级 `lib/level.ts`
五档（木叶 → 金冠），阈值按全站条目数动态计算；综合分 = 城市×3 + 景点×1 + 美食×1.5 + 文化×2。升级弹窗监听 `LevelUpWatcher`，用 before/after 快照比对合并成**一次**弹出，不监听 `tt-checkin-change`。

---

## 4. 天气双端同步

`data/cities.js` 是 Web 与小程序共用的「城市 → 和风 LocationID（adcode）」映射（110 城），新增城市必须双端一致。小程序 `utils/weather.js` 的 `mapWeatherCodeToType()` 与 Web `lib/qweather.ts` 的 `mapType()` **同一套 7 态映射**（clear / cloudy / overcast / rain / thunderstorm / snow / fog）；云函数 `syncWeather` 每天 0/12 点批量拉城存 `city_weather`，Web 端不用它。

Web 侧是**纯 API 转发 + 两层缓存**：
- `lib/qweather.ts`：`fetch(..., { cache:'force-cache', next:{ revalidate:21600 } })`，同城市 6 小时内不回源；
- `app/api/weather/route.ts`：`GET /api/weather?location=<id>&lang=<locale>`，响应头 `s-maxage=21600, stale-while-revalidate=86400`，CDN / 边缘缓存直接命中；失败返回 `no-store`，防污染缓存。
- `weatherLang()`：和风只支持 14 语，id/ms/nl 等回退 en，避免接口报错。
- 爬虫（`bot|spider|crawl|...` UA）`allowFetch=false`，只复用内存缓存、冷命中返无害兜底，**绝不调用和风**，防止搜索引擎爬 17 语种页面把额度吃光。
- 坐标来自 `data/cities.js` 静态预置，不依赖地理编码 API。
- 自检：`node scripts/weather-text-check.mjs`。

---

## 5. 费用预估（2026-11 重建）

`data/budget-config.js`（静态参数）+ `lib/budget.ts`（纯计算）+ `components/EstimatedBudget.tsx`（UI）。三档胶囊展示，**无 Emoji、用 SVG 图标**，底部保留 `* Excludes international flights.`；路线详情与 AI 规划结果都渲染该区块。

模型（单位 USD，D=天数 / F=美食条目 / A=其他条目 / C=跨城次数）：

| 项 | 公式 | economy / comfort / luxury |
| --- | --- | --- |
| 住宿 | `D × 日均` | $40 / $100 / $250 |
| 餐饮 | `D×早餐 + max(0, D×2−F)×正餐` | 早餐 $8/$15/$30，正餐 $15/$30/$80 |
| 门票体验 | `A × $15` | 统一 |
| 市内交通 | `D × 均价` | $5 / $15 / $40 |
| 远郊附加 | `remote ? D×$20 : 0` | 统一；`REMOTE_CITIES` 标记 18 个地广城（呼伦贝尔/张掖/吐鲁番等） |
| 城际交通 | `C × 均价`，`C = max(0, 去重城市数−1)` | $50 / $120 / $300 |

验证：`node scripts/verify-budget.mjs` 打印北京+上海（C=1，城际 +$50/$120/$300）、呼伦贝尔（C=0 但远郊 +$80）、北京单城对照的完整计算过程。

---

## 6. 校验脚本清单（`scripts/`）

保留的 29 个脚本分五类，均已实测可跑；一次性补丁脚本（已应用的 `add-*` / `fill-*` / `patch-*` 等）已清理，备份见 `outputs/web-scripts-backup-2026-11-26.tar.gz`。

**构建 / 数据校验**
```bash
env -u NODE_OPTIONS npm run build              # 构建（唯一权威出口，必须 exit 0）
node scripts/validate-data.mjs                 # 全量 POI 字段/坐标校验（= npm run validate:data）
node scripts/audit-subtags.mjs                 # 偏好子标签审计（= npm run audit:tags）
node scripts/check-coffee.mjs                  # 咖啡馆数据与高德链接、total 分母不污染
node scripts/check-affiliates.mjs              # 联盟外链可用性
node scripts/check-itinerary-density.mjs [city] # 每日行程密度（带 city id 只查指定城）
node scripts/weather-text-check.mjs            # 天气 7 态映射 + 17 语 key 完整性
node scripts/verify-budget.mjs                 # 费用预估三档计算过程
```

**i18n 流水线**
```bash
node scripts/i18n-local.mjs verify             # 17 语词库体检：缺失 key / 空值 / 英文残留 / 非中日扫 CJK
node scripts/i18n-local.mjs src --locale ja --kind short   # 导出待译清单
node scripts/i18n-local.mjs apply --locale ja --kind short # 应用译文（.i18n-work/*.tr.txt）
node scripts/i18n-local.mjs merge --locale all             # 合并进 messages/*.json
node scripts/export-missing-i18n.mjs           # 导出缺失 key
node scripts/i18n-lint-script.mjs              # i18n 结构 lint
node scripts/i18n-merge.mjs                    # 批量合并辅助
```

**生成器 / SEO**
```bash
node scripts/gen-extra-cities.mjs             # 【真源】重生成 cities-extra.js + zh/en 城市词库
node scripts/extra-items.mjs                  # 【真源】生成城补条目（每城补到 3 天 9 条）
node scripts/build-search-index.mjs           # 构建期生成 search-index.json（prebuild 自动跑）
node scripts/build-china-geo.mjs              # 中国地图 GeoJSON
node scripts/indexnow.mjs                     # IndexNow 推送（= npm run indexnow）
node scripts/gen-city-images.mjs / gen-city-images-wiki.mjs / emit-city-images.mjs  # 城市实景图
python3 scripts/make-brand-assets.py [og]     # 品牌图 / 分享图（从 cities.js 数条目）
```

**Pinterest / 社交海报生成（`npm run pinterest:*`，输出到 `public/pinterest/` 并幂等更新 captions.md / CREDITS.md）**
```bash
npm run pinterest:city -- <cityId>   # 城市三图（nature / food / culture），配置在 scripts/pinterest-manual-assets.json
npm run pinterest:itinerary -- <cityId>  # 城市 City Itinerary，配置在 scripts/pinterest-itinerary.json
npm run pinterest:checklist          # 行前清单
npm run pinterest:checkin            # 城市打卡挑战
npm run pinterest:seasonal           # 12–2 月 Seasonal Collection
npm run pinterest:spring-festival    # 春节专题单图
npm run pinterest:spring-collection  # 春节 5 张年味系列
```

**其他**
```bash
node scripts/gen-client-message-keys.mjs  # lib/client-message-keys.ts 辅助生成
npm run seed:npc                          # 排行榜 NPC 种子数据
```

**翻译铁律**：不得用 `AI_API_KEY` 跑批量翻译（用户真实额度）；由模型在对话中给出译文，脚本只做纯文本搬运；非中日语种新增文案必须扫 CJK 泄漏。

---

## 7. 合规与性能

- **地图域名白名单**：只允许腾讯 / 高德 / 百度 / 天地图。新增地图/瓦片/外链前先 `grep openstreetmap|mapbox|google.com/maps`。`MapView` 已去 Leaflet+OSM 改静态示意图（ECharts 按需引入）；外链跳高德，文案统一「在地图中打开」不提品牌。
- **首屏体积**：`utils/i18n` / `site-stats` / 17 语词库都不进客户端首屏；ECharts / Fuse.js / CloudBase SDK 均按需动态 import。
- **SEO/GEO**：`app/[locale]/route/[id]/page.tsx` 输出 `TouristDestination` + 咖啡馆 `@graph` JSON-LD（App Router 下落在 body，Google 官方认可）；17 语互链 + 动态 OG 图 `/api/og/<cityId>`（sharp + libvips，Node runtime）。
- **联盟/弹窗**：`lib/affiliates.ts` 统一外链，无额外成本提示；弹窗有引导、等级升级、徽章、海报等，均走 Portal + `inset-y-0` RTL 自动镜像。

---

## 8. 交付状态

Web 端代码开发、数据清洗、商业化链路、游戏化体验、UI/UX 与性能 SEO 已全部闭环，项目进入维护与运营期。最后验证（2026-11-26）：

- `env -u NODE_OPTIONS npm run build` → exit 0
- `node scripts/i18n-local.mjs verify` → 17 语种 2776 key 全对齐、无空值
- `node scripts/verify-budget.mjs` → 跨城 C 与远郊附加费计算正确
- 依赖审计：15 个运行时依赖全部在用（含动态 import），无需卸载
