# 部署环境变量清单（Vercel）

> 本地放 `.env.local`（已在 `.gitignore` 里，不会入库）；
> Vercel 在 **Project → Settings → Environment Variables** 里逐条添加，
> 至少勾选 **Production**，建议同时勾 Preview。
>
> 改完任何变量都要 **Redeploy**（尤其 `NEXT_PUBLIC_*`，它在 build 时被内联进产物）。

## 一、必须配置（7 个）

| 变量名 | 用途 | 取值格式 | 缺失时表现 |
| --- | --- | --- | --- |
| `NEXT_PUBLIC_SITE_URL` | 站点对外正式地址（canonical / og:url / 分享链接前缀） | `https://joinchinaquest.com`（**不带结尾斜杠**） | 回退代码里的默认值 `https://joinchinaquest.com`；分享链接退回浏览器 `window.location.origin` |
| `NEXT_PUBLIC_CLOUDBASE_ENV_ID` | 腾讯云开发环境 ID（Web SDK 登录/打卡/行程同步/留言） | `cloudbase-xxxxxxxxxxxx`（形如 `cloudbase-d8g85bw7g5e62e210`） | 前端整套云能力关闭，打卡与行程只写 localStorage；控制台不会报错 |
| `CLOUDBASE_ANON_FN_URL` | `cloudfunctions/leaderboardAnon` 的 HTTP 触发地址（匿名分数上报/百分位/排名认领） | 当前环境：`https://cloudbase-d8g85bw7g5e62e210-1496060372.ap-shanghai.app.tcloudbase.com/leaderboardAnon` | 使用进程内 Map 兜底：本地可验证，Railway 重启后匿名分数会丢，生产必须配置 |
| `AI_API_KEY` | 大模型 Key（DeepSeek / 任意 OpenAI 兼容服务） | `sk-` 开头的一串（约 35~64 字符） | AI 助手进入「演示模式」，回复内容为内置示例，不能真实规划 |
| `AI_BASE_URL` | 模型接口地址 | `https://api.deepseek.com/v1`（**结尾不要带 `/chat/completions`**） | 回退默认 `https://api.deepseek.com/v1` |
| `AI_MODEL` | 模型名 | `deepseek-chat` / `deepseek-reasoner` 等 | 回退 `deepseek-chat` |
| `QWEATHER_API_KEY` | 和风天气 Key（与小程序共用同一个即可） | 32 位十六进制串 | 天气接口 502，天气卡片显示 `--°` 占位，其余功能正常 |
| `QWEATHER_API_HOST` **或** `QWEATHER_BASE` | 和风 API 域名（二选一） | 见下 | 回退 `https://devapi.qweather.com/v7/weather`（免费开发域名，绑定 Key 后通常不可用） |

### 天气域名二选一
- **推荐** `QWEATHER_API_HOST`：**只填域名**，如 `km2k5r76v8.re.qweatherapi.com`
  （代码会自动拼成 `https://{host}/v7/weather`）
- 兼容写法 `QWEATHER_BASE`：**完整前缀**，如 `https://km2k5r76v8.re.qweatherapi.com/v7/weather`
  （本地 `.env.local` 现在用的是这种）
- 优先级：`QWEATHER_API_HOST` > `QWEATHER_BASE` > 默认开发域名

### 天气缓存策略（2026-11-12 调整）

网页版 `/api/weather` 是**纯 API 转发**，不读数据库，靠两层缓存省额度：

| 层 | 位置 | 时长 |
| --- | --- | --- |
| Next 数据缓存 | `lib/qweather.ts` 的 `fetch(..., { next: { revalidate: 21600 } })` | 6 小时 |
| 边缘缓存 | 响应头 `Cache-Control: public, s-maxage=21600, stale-while-revalidate=86400` | 6 小时，后台再刷 24 小时 |

- 同一城市同一语种，正常一天最多回源和风 4 次；请求失败时返回 `no-store`，不会把抖动钉在边缘节点上。
- 只依赖 `QWEATHER_API_KEY` / `QWEATHER_API_HOST`，**不需要腾讯云密钥**。

## 二、可选 / 兼容

| 变量名 | 说明 |
| --- | --- |
| `WEATHER_API_KEY` | 旧变量名的兜底别名（`QWEATHER_API_KEY` 为空时才会用），新部署不必配 |
| `PORT` | 本地 `npm run start` 用；Vercel 自动注入，无需配置 |
| `TRIP_AID` | **Trip.com 联盟 AID**（推荐，无 `NEXT_PUBLIC_` 前缀，仅服务端读取）。必须和 SID 一起填 |
| `TRIP_SID` | **Trip.com 联盟 SID**。与 AID 一起填入 Railway 环境变量，改完 **Redeploy** |
| `NEXT_PUBLIC_TRIP_AID` / `NEXT_PUBLIC_TRIP_SID` | 旧变量名，代码仍兼容；建议迁移到 `TRIP_AID` / `TRIP_SID` 后删除 |
| `TRAVELPAYOUTS_AID` | 旧 Booking 联盟 AID（当前 `USE_BOOKING_AFFILIATE=false`，可不填） |
| `TRAVELPAYOUTS_MARKER` | Travelpayouts 推广位 marker，Klook / Welcome Pickups 共用 |
| `TRAVELPAYOUTS_TRS` | Travelpayouts trs，Klook / Welcome Pickups 共用 |
| `TRAVELPAYOUTS_KLOOK_CAMPAIGN_ID` / `TRAVELPAYOUTS_KLOOK_P` | Klook 的 campaign_id / p |
| `TRAVELPAYOUTS_WELCOME_CAMPAIGN_ID` / `TRAVELPAYOUTS_WELCOME_P` | Welcome Pickups 的 campaign_id / p |
| `NEXT_PUBLIC_GA_MEASUREMENT_ID` | **GA4 首选变量名**，值形如 `G-XXXXXXXXXX`；不填则完全不注入 GA 脚本 |
| `NEXT_PUBLIC_GA_ID` / `GA_MEASUREMENT_ID` | GA4 兼容别名，任选其一即可；代码会按上面顺序读取 |

### 联盟链接接入检查

- 所有联盟 ID 都只从 Railway 环境变量读取，代码里没有硬编码真实值。
- Trip.com 的 `TRIP_AID` / `TRIP_SID` 必须同时非空；只填一个不算配置成功。
- Travelpayouts 的 marker / trs / campaign_id / p 任一缺失时，链接退化为裸目标地址（可用但不计佣）。
- 链接现在统一走 `/api/go?target=...&item=...`，真实 URL 只在服务端拼装后 302。
- Klook / Welcome Pickups 走 Travelpayouts 的 `tp.media` 套壳；酒店默认走 Trip.com。
- 酒店默认走 Trip.com；Booking 旧逻辑保留在 `USE_BOOKING_AFFILIATE=false` 开关后，默认关闭。

## 三、部署后还要做的两件“非环境变量”配置

1. **CloudBase 安全域名（不配就等于白部署云功能）**：控制台 → 环境 → 安全配置 → **WEB 安全域名**，务必加入：

   | 域名 | 说明 |
   | --- | --- |
   | `joinchinaquest.com` | **正式域名（必填）** |
   | `www.joinchinaquest.com` | 若也解析了 www，一并加上 |
   | `https://<项目名>.vercel.app` | Preview / 首次上线自检用 |

   只填 `https://` 形式的完整地址；漏掉正式域名时，浏览器端 SDK 的请求会被判为非法来源而被拒
   （表现：登录弹不出来、打卡写不进云端、留言读取返回 `unauthenticated`，但页面本身不报错）。

2. **CloudBase 集合**：`checkins` / `web_profiles` / `web_trips` / `web_comments`（字段与权限见 `cloudbase-setup.md`），
   游客读留言需要开启**匿名登录**。

## 三·五、分享图的运行时依赖

路线页的分享图（`/api/og/<cityId>`）用 **sharp** 现场裁成 1200×630：上游取城市实景（约 520KB）→ 压到 60~260KB。
sharp 是原生模块，`npm install` 时会按平台装对应二进制，Vercel 的 Node runtime 直接可用；
若将来把该路由挪到 edge runtime 会直接报错（libvips 跑不了），所以文件里写了 `export const runtime = 'nodejs'`。

## 四、安全检查

- `.env.local` 含真实密钥，已在 `.gitignore` 中排除；`.env.example` 只放占位符，可入库。
- 若这些 Key 曾经被提交过或贴到聊天里，建议部署前在服务商后台**轮换一次**。

---

## 附：清理记录（2026-11-08）

- `scripts/cleanup-dead-guide-keys.mjs` 删除了 `guide_step_1..8` + `guide_btn`
  （9 key × 17 语种 = 153 条），全部经 `JSON.parse` 复校验，17 个文件结构合法。
- 清理后：
  - `✓ Compiled successfully` / `✓ Generating static pages (89/89)` / 构建日志 0 Error
  - 17 语种 × 首页 + FAQ 共 34 页：0 `MISSING_MESSAGE`
  - 引导弹窗仍正常（3 步、标题、按钮；无 key 泄漏）

## 附：文案完成度（2026-11-10 更新）

17 个语种 × 231 条 POI 长释义 / 1153 条短条目已全部译完，不存在「缺译回退英文」的路线页。
`utils/i18n` 与 next-intl 仍保留「目标语种 → 英文 → 中文 → key」的兜底链，只作保险。

## 附：上线后自检清单（SEO / 分享卡片）

1. `https://joinchinaquest.com/robots.txt` → 含 `Sitemap: https://joinchinaquest.com/sitemap.xml`
2. `https://joinchinaquest.com/sitemap.xml` → 1751 条（首页 + FAQ + 排行榜 + 100 路线，各 × 17 语种）
3. `curl -s https://joinchinaquest.com/de | grep -E "og:image|og:url|canonical"` → 域名必须是 joinchinaquest.com
4. 分享卡片调试：X 用 `https://cards-dev.twitter.com/validator`，Facebook/WhatsApp 用 `https://developers.facebook.com/tools/debug/`
   （改过 `og:*` 后需在这些工具里 **Scrape Again** 清缓存）
5. 换域名后 CloudBase「WEB 安全域名」是否已加 `joinchinaquest.com`（见上文第三节第 1 条）
