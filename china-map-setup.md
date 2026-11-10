# 点亮中国地图（My China Footprint）说明

个人中心页底部的省级着色地图，展示用户打卡覆盖的省份。

## 一、文件位置

| 文件 | 说明 |
| --- | --- |
| **`data/china-provinces.json`** | **精简后的中国省级边界 GeoJSON（134 KB）** |
| `scripts/build-china-geo.mjs` | 生成上面这份数据的脚本 |
| `lib/province-map.ts` | 城市 id → 省份名映射（100 城） |
| `lib/province-i18n.ts` | 省份名英文写法（其余语种回退英文） |
| `components/ChinaFootprintMap.tsx` | 地图组件（Leaflet，纯客户端） |
| `components/ProfileClient.tsx` | 挂载位置：成就墙下方「我的中国足迹」 |

## 二、GeoJSON 数据

- **来源**：阿里云 DataV.GeoAtlas 全国省级边界（`https://geo.datav.aliyun.com/areas_v3/bound/100000_full.json`），国内合规数据源。
- **内容**：34 个省级行政区（23 省 + 5 自治区 + 4 直辖市 + 2 特别行政区，**含台湾省、香港、澳门**）+ **南海诸岛九段线**。
  九段线用 `adcode: "100000_JD"` 标记，渲染时只描边不填充、不参与点亮、不可点击 —— 保证领土表述完整。
- **精简过程**（`node scripts/build-china-geo.mjs`）：
  - 原始 582 KB / 25,240 个坐标点
  - Douglas-Peucker 抽稀（容差 0.025°，约 2.5 km）
  - 坐标保留 2 位小数（0.01° ≈ 1.1 km，远高于屏幕显示精度）
  - 过滤每省面积 < 0.012 平方度的小岛（保留每省最大面，澳门这类小行政区不受影响）
  - 结果：**134 KB / 9,122 点（点减少 64%）**

重新生成（换了数据源或要更精细时）：

```bash
curl -o /tmp/china.json https://geo.datav.aliyun.com/areas_v3/bound/100000_full.json
node scripts/build-china-geo.mjs /tmp/china.json
```

## 三、为什么不用在线瓦片底图

用 Leaflet 只作**矢量渲染器**，只画本地 GeoJSON 省界，**不加载任何在线瓦片**（无 OSM / Mapbox / 任何第三方地图服务）。

原因：

1. **合规** —— 境外瓦片服务不在可用清单内；本项目不请求任何外部地图服务，边界数据来自国内合规源。
2. **视觉** —— 成就是「省份点亮」，不需要街道和 POI；底图反而会干扰高亮效果。
3. **性能** —— 零瓦片请求，弱网/离线也能秒开；首屏 JS 也不受影响（组件是 dynamic import）。

## 四、渲染与交互

- Leaflet `MapContainer` + `GeoJSON`，`zoomSnap 0.25` 让 `fitBounds` 精确贴合（默认 1 会把视野向下取整，地图显得小）。
- 未点亮 `#E2E8F0` + 白边；已点亮釉蓝 `#2B5B84`（opacity 0.8）+ 深蓝描边。
- 悬浮显示省份名（tooltip）；点击弹出「该省份已点亮 N 个城市」/「该省份还没有打卡城市」。
- **`scrollWheelZoom={false}`**：滚轮不劫持页面滚动，鼠标划过地图时页面照常能滚。
- 移动端单指拖地图、双指缩放，地图外区域滚动页面不受影响。
- 高度 460px（固定，Leaflet 必须有确定高度的容器）。

## 五、SSR 处理

Leaflet 依赖 `window`，因此：

```tsx
// ProfileClient.tsx
const ChinaFootprintMap = dynamic(() => import('./ChinaFootprintMap'), {
  ssr: false,
  loading: () => <骨架屏 />
});
```

组件内部再 `import 'leaflet/dist/leaflet.css'`，只在客户端加载。
本项目**没有使用 Marker**（只有 polygon），所以不需要处理 Leaflet 默认图标 404 的经典问题。

## 六、本地预览

```bash
cd travel-trace-web
npm run dev          # 或 npm run build && npm run start
```

打开 `http://localhost:3000/zh/profile`，滚动到页面下方「我的中国足迹」。

- 没打卡 → 地图全灰 + 居中提示「开始打卡，点亮你的地图！」
- 打卡几个城市后 → 对应省份变釉蓝，右上角显示「已点亮 N / 34 个省份」

想快速看效果，可在浏览器控制台执行：

```js
localStorage.setItem('travel_trace_checkins', JSON.stringify([
  { id: 'bj|route_bj_attr_1', itemKey: 'route_bj_attr_1', type: 'attractions', checkedAt: Date.now() },
  { id: 'chengdu|route_chengdu_attr_1', itemKey: 'route_chengdu_attr_1', type: 'attractions', checkedAt: Date.now() },
  { id: 'leshan|route_leshan_attr_1', itemKey: 'route_leshan_attr_1', type: 'attractions', checkedAt: Date.now() }
]));
location.reload();
```

北京 1 省 + 四川 2 城 → 应显示「已点亮 2 / 34」，点四川弹出「已点亮 2 个城市」。

---

# 省级弹窗（2026-11 改版）

## 数据流

```
profile/page.tsx (server)          ProfileClient (client)            ChinaFootprintMap (client)
    ├─ computeLevelStats             ├─ cityProgress:                 ├─ citiesByProvince（反查）
    └─ cityMeta: {                     cityId → 已打卡条目数            ├─ buildPopupHtml()
         cityId → { labelKey, total }  └─ litProvinces: 省份 → 城市数   └─ bindCityHandlers()
       }                                                              （弹窗内点击 → router.push）
```

- **`labelKey`** 用的是 `route_<id>_city`（城市短名，如「成都」），**不是** `route_<id>_name`
  （后者是带主题的路线名「成都 · 巴蜀味觉线」，塞进弹窗会太长）。
- **`total`** = 该城市 `items.length`，服务端从 routes 算好，作为进度分母。
- 客户端只用打卡记录算 `cityId → 已打卡数`，与 `total` 相除得进度。

## 弹窗结构

```
┌───────────────────────────┐
│ 四川省                     │  ← 省名（中文原名 / 其他语种英文）
│ 已点亮 2 / 4 个城市         │  ← footprint_pop_lit_sub
├───────────────────────────┤
│ ● 成都            2/15     │  ← 已点亮：釉蓝点 + 加粗 + 计数
│   ▬▬▬░░░░░░░░░░░░          │  ← 2px 极细进度条
│ ● 乐山            1/9      │
│   ▬░░░░░░░░░░░░░░          │
│ ○ 九寨沟          未探索    │  ← 未点亮：灰点 + 灰字
│ ○ 峨眉山          未探索    │
└───────────────────────────┘
```

- 最多列 **5 个**城市：已点亮优先（按**完成百分比**降序），其次未点亮（按条目总数降序）。
- 超出部分显示「+N more cities」。
- 该省一个都没点亮 → 列表上方加一条引导「该省份还没有打卡城市，去探索吧！」
- 点击城市行 → `router.push('/<locale>/route/<cityId>')`。
- 弹窗宽 `min 200 / max 280`，手机端不撑破（实测 390px 屏宽 202px）。

## 样式

覆盖 Leaflet 默认样式，见 `app/globals.css` 的 `.tt-province-popup`：

- 去掉默认白色方块和三角形尖角（`display:none`）
- `border-radius: 14px` + 柔和外阴影 + 极淡描边
- 内边距归零，由 `.tt-pop` 内部控制
- 悬浮 tooltip 深色小胶囊（`.tt-geo-tip`）

## 测试方法

**之前那段代码依然可用**，而且现在效果更完整：

```js
localStorage.setItem('travel_trace_checkins', JSON.stringify([
  { id:'bj|route_bj_attr_1',         itemKey:'route_bj_attr_1',         type:'attractions', checkedAt:Date.now() },
  { id:'bj|route_bj_food_1',         itemKey:'route_bj_food_1',         type:'food',        checkedAt:Date.now() },
  { id:'chengdu|route_chengdu_attr_1', itemKey:'route_chengdu_attr_1', type:'attractions', checkedAt:Date.now() },
  { id:'leshan|route_leshan_attr_1', itemKey:'route_leshan_attr_1',     type:'attractions', checkedAt:Date.now() }
]));
location.reload();
```

打开 `/zh/profile` 滚到地图，点**四川省**应看到：

- 副标题「已点亮 2 / 4 个城市」
- 成都 `1/15`、乐山 `1/9`，带进度条
- 九寨沟、峨眉山显示「未探索」
- 点「成都」跳转 `/zh/route/chengdu`

点**辽宁省**（未点亮）应看到引导语 + 沈阳/大连均为「未探索」。

---

# 首页两级筛选（2026-11 改版）

首页从「一级主类标签」升级为**两排筛选器**，并与「点亮地图」共用同一份省份数据源。

## 数据

| 文件 | 内容 |
| --- | --- |
| **`data/provinces.js`** | 34 个省级行政区定义（code / region / 中文短名 / 英文名 / **GeoJSON 全名**）+ 100 城归属 |
| `data/routes.js` | `buildRoute()` 给每条路线注入 `province`（省 code）与 `subTags`（二级偏好数组） |

- `province` **不在 100 条原始数据里逐条写**，而是由 `cityId` 按 `data/provinces.js` 统一映射，
  避免后续加城市时漏填。
- `province` 是短 code（`sichuan`）；地图匹配用的全名（`四川省`）由同文件派生 `geo` 字段，
  已验证 34 个 `geo` 与 `data/china-provinces.json` 的 `properties.name` **全部一致**。

## 筛选逻辑

两组条件**交叉取交集**，组内多选**取并集**：

```
最终结果 = 命中偏好 AND 命中地域 AND 命中关键词
```

**偏好**（两级联动）：
- 选了具体二级（如「海滨」= `coast`）→ 按 `route.subTags` 匹配
- 只选了主类、该类下没选任何二级 → 按 `route.tags`（主类）兜底匹配
- 取消主类时**自动清空**该类的所有二级选择，避免「选了二级却没选主类」的悬空态

**地域**：
- 选了大区 → 按 `route.region`
- 选了省份 → 按 `route.province`
- 两者都选且互相矛盾（如「华东 + 四川」）→ 无结果，走空态

**实测组合**：

| 条件 | 结果 |
| --- | --- |
| 无筛选 | 100 城 |
| 自然（只选主类） | 64 城 |
| 海滨 | 18 城（秦皇岛/大连/厦门/青岛/深圳/香港/海口/三亚…） |
| 海滨 + 华东 | 6 城（厦门/青岛/烟台/威海/舟山/温州） |
| 海滨 + 华东 + 浙江 | 2 城（舟山/温州） |
| 海滨 + 西南 + 四川 | 0 → 空态 + 重置按钮 |

## UI

- 容器：白底卡片 + 极淡描边；顶部「筛选」标题 + 右侧红色「✕ 重置全部」（仅有筛选时出现）。
- 主类 / 大区胶囊：选中釉蓝填充 + `▾` 展开指示。
- 二级 / 省份胶囊：选中时「发光」—— 釉蓝描边 + `bg-glaze/10` + `shadow-[0_0_0_3px_rgba(43,91,132,0.12)]`。
- 展开区左侧有 2px 釉蓝竖线（`border-s-2`，RTL 自动镜像）。
- **移动端**：主类与大区行 `overflow-x-auto` 横向滑动（`-mx-4 px-4` 贴边），
  二级与省份行 `flex-wrap` 换行；`sm:` 起主类/大区改为 `flex-wrap` 不滚动。
- 空态：提示 + 主色「重置全部」按钮。

## 多语言

- 新增 `prov_<code>`（34 省）+ `clear_all` + `web_filter_title` / `filter_pref_title` / `filter_geo_title`，
  全部 17 语种齐备（省份名：zh/ja 用汉字短名，其余 15 语种用英文名）。
- 复用既有 `region_*`（七大区）与 `sub_*`（29 个二级标签）。

---

# 路线详情页地图（ECharts，2026-11 重构）

## 为什么要换
原来是「同心圆 + 网格」的纯 SVG 示意图，外国游客看不懂位置关系。现在换成 ECharts 中国地图：
本地 GeoJSON 在 Canvas 上绘制，**零在线瓦片**，合规性与性能都更好。

## 实现要点

| 点 | 做法 |
| --- | --- |
| 按需引入 | 只 `use([MapChart, EffectScatterChart, GeoComponent, TooltipComponent, CanvasRenderer])` |
| 不进首屏 | 在 `useEffect` 里 `await import('echarts/core')` 等，ECharts 与 134KB GeoJSON 都是异步 chunk（实测首屏 11 个 script 不含 echarts） |
| 省高亮 | `geo.regions: [{ name: '四川省', itemStyle: { areaColor:'#2B5B84', shadowBlur:18 } }]` |
| 涟漪标记 | `effectScatter` + `coordinateSystem:'geo'`，坐标来自 `lib/city-coords.ts` |
| 领土完整 | 主图 `boundingCoords` 裁到北纬 15° 以上；九段线单独注册 `southsea` 小地图，作右下角插图（`silent:true` 不参与交互） |

## 两个必须知道的坑

### 1. `layoutSize` 是像素，不会自动适配
ECharts 默认布局会把「含南海诸岛」的整个包围盒塞进容器，导致大陆很小。
现在用 `ResizeObserver` 量容器，按包围盒宽高比算：

```ts
const ASPECT = (135 - 73) / (54 - 15);            // ≈1.59
const fitW = Math.min(box.w - 24, (box.h - 24) * ASPECT);
geo.layoutSize = `${Math.round(fitW)}px`;
geo.aspectScale = 1;                               // 默认 0.75 会把中国压窄
```

### 2. `geo` 区域的 tooltip **不吃全局 formatter**
`tooltip.formatter` 只对 series 生效；省份悬浮走的是 `geo.tooltip.formatter`。
一开始只配了全局 formatter，结果高亮省份只显示「四川省」，没有城市名 —— 必须在 `geo[0].tooltip` 里再配一份。

## 缩放与页面滚动
默认 `roam: 'move'`（可拖拽、滚轮不缩放，不劫持页面滚动）；
点地图 → `roam: true` 启用滚轮缩放，提示「点击地图可缩放」消失；
点地图外任一位置 → 自动退回 `'move'`，页面滚动恢复正常。

## 坐标兜底
`lib/city-coords.ts` 覆盖全部 100 城（`[lng, lat]`，注意不是 `[lat, lng]`），
按 `cityId → 省会 → 服务端 geoLookup` 三级兜底。
> 和风 GeoAPI 在当前环境返回 403（Key 有安全限制），所以本地表是主路径。

## 降级
- ECharts/GeoJSON 加载或解析失败 → `setFailed(true)` → 回到 SVG 示意图（图钉 + 城市名 + 坐标）
- 调试开关：`/zh/route/chengdu?map=off` 强制走降级，方便验收兜底 UI
