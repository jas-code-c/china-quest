# CloudBase 配置说明（Web 端）

本项目的前端打卡数据默认 **纯本地 `localStorage`** 存储，功能完整可用。
接入腾讯云开发（CloudBase）后，登录用户的打卡会自动同步到云端，换设备也能看到。

> 关键设计：**没配置也能跑**。只要 `NEXT_PUBLIC_CLOUDBASE_ENV_ID` 未配置或仍是占位符，
> 站点自动降级为本地模式，点击 Sign In 会提示 "CloudBase not configured. Saving locally."
> 云端调用失败或超时（6s）时，同样静默回退本地，页面不会白屏。

---

## 一、需要在控制台建什么

### 1. 创建环境

腾讯云开发控制台 → 新建环境（按量计费即可）→ 记下 **环境 ID**（形如 `my-env-1a2b3c`）。

### 2. 开启「邮箱验证码」登录方式

控制台 → 你的环境 → **登录授权**（或「身份验证」）→ 身份源列表 → 启用 **邮箱验证码登录**。

- 需要在「邮件服务」中配置发件人（默认由 CloudBase 代发，也可接自有 SMTP）。
- 未开启该身份源时，`auth.getVerification()` 会报错，前端会弹「验证码发送失败，请重试」。

### 3. 创建数据库集合 `web_checkins`

控制台 → 数据库 → 新建集合，集合名 **`web_checkins`**。

**字段定义**（新增文档时自动写入，无需预先建字段，但建议按下表核对类型）：

| 字段 | 类型 | 说明 |
| --- | --- | --- |
| `_id` | String（自动） | 文档主键，CloudBase 自动生成 |
| `_openid` | String（自动） | 创建者标识，**由 CloudBase 在写入时自动填充**，不要手写 |
| `item_key` | String | 打卡条目 key，如 `route_bj_attr_1`。**必填**，查询/去重都靠它 |
| `item_type` | String | 条目类型：`attractions` / `food` / `culture` / `tech` / `shopping` |
| `created_at` | Date | 打卡时间（ISO 字符串写入，CloudBase 存为日期） |

> 说明：需求里提到的两个字段 `item_key`、`created_at` 是核心；
> `item_type` 是为了从云端拉回后能正确渲染类型标签/图标而额外保存的，可保留。

建议加一个索引：`item_key`（非唯一即可，后续可按需加 `_openid + item_key` 联合唯一索引防重）。

### 4. 设置数据权限：仅创建者可读写

集合 → **权限设置** → 选择 **「仅创建者可读写」**（对应规则大致为 `doc._openid == auth.openid`）。

这样每个用户只能读写自己的打卡，天然隔离，无需额外写安全规则。

> **不要再改成「所有人可读」。** 打卡明细（`_openid` / `item_key` / `route_id` / `created_at`）
> 一旦放开，等于「谁去过哪儿」对任何打开网页的人都公开。
>
> 排行榜（`getLeaderboard`）和评论区的等级徽章（`getUserLevels`）都走**云函数 + 管理员权限**，
> 聚合完只回分数、不回明细 —— 集合保持封闭也能拿到别人的等级。

---

## 二、前端配置

编辑项目根目录 `.env.local`：

```bash
NEXT_PUBLIC_CLOUDBASE_ENV_ID=你的环境ID
```

改完 **必须重启 dev server / 重新 build**（`NEXT_PUBLIC_*` 是构建期注入的）。

---

## 三、验证是否接通

1. 打开站点，右上角出现 **Sign In**。
2. 点击 → 弹窗输入邮箱 → 「发送验证码」→ 收到邮件 → 输入 6 位码 → 登录。
3. 登录后右上角显示 **邮箱首字母头像 + Sign Out**。
4. 随便打卡一个条目，到控制台数据库 `web_checkins` 里应能看到一条
   `item_key` / `item_type` / `created_at` 记录，且 `_openid` 已自动填充。
5. 换一个浏览器登录同一邮箱，打卡记录应该被拉回来（首次登录会把本地存量上传，再与云端合并）。

---

## 四、代码位置

| 文件 | 职责 |
| --- | --- |
| `lib/cloudbase.ts` | SDK 懒加载单例（**动态 import，SSR 不执行**）、`getAuth()` / `getDB()`、登录态缓存与订阅 |
| `lib/checkins.ts` | 混合读写：本地乐观更新 + 云端异步同步 + 失败回退 + 首次登录批量上传 |
| `components/AuthButton.tsx` | Sign In / 两步验证码弹窗 / 头像与 Sign Out / 未配置 Toast |
| `app/[locale]/layout.tsx` | Header 中挂载 `<AuthButton />` |

---

## 五、常见问题

**Q：点击 Sign In 只弹提示，不出登录框？**
说明 `NEXT_PUBLIC_CLOUDBASE_ENV_ID` 还是 `your_env_id` 或为空。改完记得重启。

**Q：验证码一直收不到？**
控制台确认「邮箱验证码」身份源已启用，且邮件服务配额未用尽；也可以在控制台看调用日志。

**Q：打卡没同步到云端？**
打开浏览器控制台看是否有 `[checkins] 云端新增失败` 警告。常见原因是权限没设成「仅创建者可读写」，
或集合名写错（必须是 `web_checkins`）。

**Q：本地已有的打卡会不会丢？**
不会。首次登录会先把 localStorage 存量逐条上传（已存在的 `item_key` 会跳过），
再与云端合并（并集、按 `item_key` 去重），全程只增不减。

---

# 追加：个人资料与排行榜（2026-11）

## 一、新增集合 `web_profiles`

控制台 → 数据库 → 新建集合 **`web_profiles`**，权限同样设为 **「仅创建者可读写」**。

| 字段 | 类型 | 说明 |
| --- | --- | --- |
| `_id` | String（自动） | 文档主键 |
| `_openid` | String（自动） | 创建者标识，CloudBase 写入时自动填充 |
| `nickname` | String | 用户昵称，最长 32 字符 |
| `updated_at` | Date | 最后更新时间（ISO 字符串写入） |

写入语义是 **upsert**：`lib/profile-store.ts` 先查本用户是否已有资料，有则 `update` 覆盖、无则 `add` 新建。

> 未创建该集合也没关系：读取失败会被 catch 住，Profile 页回落显示邮箱，排行榜回落显示 `Traveler_xxxx`，不会报错。

## 二、⚠️ 排行榜的权限问题（重要，必读）

`app/[locale]/leaderboard` 的规则是：**前端分页拉取 `web_checkins` 全量数据，按 `_openid` 分组聚合**。

但项目当前的集合权限是 **「仅创建者可读写」**，这意味着：

> 浏览器里 `db.collection('web_checkins').get()` **只会返回当前登录用户自己的记录**，
> 别人的打卡读不到 —— 排行榜上最多只有你一个人。

这不是代码 bug，是权限模型的必然结果。三种解法：

### 方案 A（推荐）：云函数聚合

云函数运行在服务端，拥有管理员权限，可以读全量数据。

1. 新建云函数 `getLeaderboard`，逻辑：
   - 分页拉全量 `web_checkins`（每批 100 条，循环）
   - 按 `_openid` 分组统计四维与综合分
   - 关联 `web_profiles` 取昵称
   - 排序后返回前 50
2. 前端把 `lib/leaderboard.ts` 的 `buildLeaderboard()` 改成调用云函数：
   ```ts
   const res = await app.callFunction({ name: 'getLeaderboard', data: { dim } });
   ```
3. 集合权限**保持**「仅创建者可读写」不变，隐私最好。

### 方案 B（快速验证用）：改为「所有用户可读」

集合 → 权限设置 → 改为 **「所有用户可读，仅创建者可写」**。

改完后前端逻辑**无需任何改动**，排行榜立即有数据。

⚠️ 代价：所有用户的打卡明细对任何登录用户（甚至匿名）可见。仅建议在测试环境使用。

### 方案 C：聚合集合

云函数定时把排名结果写入 `leaderboard_cache`（每维一份，仅 50 行），前端只读这个集合，权限设为「所有人可读」。
明细依然私有，是 A 的轻量版。

> 当前代码已按「能读到多条记录」实现（分页 + 去重 + 排序 + 前 50），
> 你选 A 或 B 之后**前端无需再改**。

## 三、验证清单

1. 登录 → Profile 页点「Edit Profile」→ 输入昵称保存 → 控制台 `web_profiles` 应出现一条含 `nickname` / `_openid` / `updated_at` 的记录。
2. 再次修改昵称 → 应**更新同一条**（不是新增），`updated_at` 变化。
3. 打开 `/zh/leaderboard`：
   - 无人上榜 → 显示 "No one on the leaderboard yet. Be the first!"
   - 有数据（需方案 A 或 B）→ 前三名显示 🥇🥈🥉，自己那行浅蓝高亮并带「我」标签。
4. 四个 Tab 切换，名次与称号随维度变化。

## 四、代码位置

| 文件 | 职责 |
| --- | --- |
| `lib/profile-store.ts` | 昵称 upsert、全量资料映射、默认昵称 `Traveler_xxxx` |
| `lib/leaderboard.ts` | 分页拉 `web_checkins` → 按 `_openid` 分组 → 四维+综合分 → 排序取前 50 |
| `components/LeaderboardClient.tsx` | 四 Tab、前 50、奖牌与名次配色、本人高亮 |
| `components/ProfileClient.tsx` | Edit Profile 按钮（仅登录可见）+ 昵称编辑弹窗 |
| `app/[locale]/leaderboard/page.tsx` | 排行榜路由 |

---

# 部署云函数 `getUserLevels`（评论区作者等级）

代码已写好：`cloudfunctions/getUserLevels/{index.js, package.json, config.json}`。

作用：前端把评论区出现过的去重 `openids`（最多 50 个）丢过来，云函数用**管理员权限**读
`web_checkins`，按与排行榜一致的口径聚合，只回 `{ openid: 综合分 }`。
**不返回任何 `item_key` / `route_id` / `created_at` 明细**，所以 `web_checkins` 可以保持
「仅创建者可读写」—— 客户端拿不到别人的打卡，却仍能显示别人的等级。

| 项 | 值 |
| --- | --- |
| 函数名 | `getUserLevels`（大小写敏感，前端按这个名字调） |
| 运行环境 | Nodejs 16.13 / 18 |
| 内存 | 256MB |
| 超时 | **10 秒**（默认 3 秒偏紧；一次最多拉 50 人的打卡） |
| 触发器 | 无 |
| 环境变量 | 无 |

## 控制台部署（推荐）

1. [腾讯云开发控制台](https://tcb.cloud.tencent.com/) → 选环境 `cloudbase-d8g85bw7g5e62e210`。
2. 左侧 **云函数** → **新建云函数** → 函数名填 `getUserLevels`。
3. 运行环境 Nodejs16.13，内存 256MB → 创建。
4. 进入函数详情 → **函数代码** → 把 `cloudfunctions/getUserLevels/index.js` 全文粘贴进去。
5. **函数配置** → 超时时间改 **10s** → 保存。
6. 点 **部署**，看到「部署成功」即可。

> `@cloudbase/node-sdk` 由云端按 package.json 自动安装，本地不用 npm install。

## 命令行部署

```bash
cd travel-trace-web
tcb fn deploy getUserLevels --envId cloudbase-d8g85bw7g5e62e210 --force
```

## 部署后自检

1. 打开任意路线详情页，滚到「旅行者留言」。
2. 用给某条评论点过赞/发过评论的账号打卡几个景点后刷新，昵称旁应出现 `Lv.N`。
3. 浏览器 Network 里能看到对 `getUserLevels` 的调用，**响应只有 `{ ok, scores: {...} }`**，
   没有任何打卡明细 —— 这就是隐私边界所在。
4. 若徽章不出现：先看云函数日志有没有报错，再确认函数名拼写、以及前端是否已部署到最新版本。

---

# 部署云函数 `getLeaderboard`（排行榜的数据来源）

代码已写好：`cloudfunctions/getLeaderboard/{index.js, package.json, config.json}`。

> 已确认你的 `.env.local` 里配置的是真实环境 `cloudbase-d8g85bw7g5e62e210`。
> **部署这个函数后，排行榜立即就有数据**，前端无需再改任何代码。

## 方式一：控制台上传（最省事）

1. 打开 [腾讯云开发控制台](https://tcb.cloud.tencent.com/) → 选环境 `cloudbase-d8g85bw7g5e62e210`。
2. 左侧 **云函数** → **新建云函数**。
3. 函数名必须填 **`getLeaderboard`**（大小写敏感，前端就是按这个名字调的）。
4. 运行环境选 **Nodejs16.13**（或 18），内存 256MB。
5. 创建后进入函数详情 → **函数代码** → 选择「本地代码上传」/ 或直接用在线编辑器，
   把 `cloudfunctions/getLeaderboard/index.js` 内容粘贴进去。
6. **⚠️ 关键：把超时时间从默认 3 秒改成 20 秒**
   位置：函数详情 → **函数配置** → 超时时间 → 20s → 保存。
   （要拉全量打卡数据，3 秒不够，会频繁 timeout）
7. 点 **部署**。看到「部署成功」后，回网站刷新 `/zh/leaderboard` 即可。

> 依赖 `@cloudbase/node-sdk` 由云端自动安装，不用本地 npm install。

## 方式二：命令行（CLI）

```bash
# 1. 安装 CLI（只需一次）
npm i -g @cloudbase/cli

# 2. 登录（会打开浏览器授权）
tcb login

# 3. 在项目根目录执行部署（travel-trace-web/）
cd travel-trace-web
tcb fn deploy getLeaderboard --envId cloudbase-d8g85bw7g5e62e210 --force

# 4. 部署后单独把超时调到 20s（CLI 改超时不如控制台直观）
#    控制台 → 云函数 → getLeaderboard → 函数配置 → 超时时间 20s
```

## 部署后自检

```bash
# 用 CLI 直接调用一次，看返回结构
tcb fn invoke getLeaderboard --params '{"dimension":"overall"}' --envId cloudbase-d8g85bw7g5e62e210
```

期望返回：

```json
{
  "ok": true,
  "dimension": "overall",
  "totalUsers": 3,
  "truncated": false,
  "generatedAt": "2026-11-07T...",
  "rows": [
    { "openid": "xxx", "nickname": "阿布", "counts": {"cities":5,"attractions":15,"food":8,"culture":3}, "score": 48, "total": 26 }
  ]
}
```

看到 `ok: true` 且 `rows` 有内容，就说明通了。

## 常见问题

**Q：页面显示「云函数调用失败，请确认 getLeaderboard 已部署」？**
函数没部署，或函数名拼错（必须是 `getLeaderboard`），或部署到了别的环境。

**Q：页面显示「请求超时」？**
超时时间还是默认 3 秒。去函数配置改成 20s。

**Q：`rows` 为空但确实有打卡数据？**
按 `_openid` 分组，如果历史数据是**匿名登录**写入的，`_openid` 可能为空，会被过滤掉。
在控制台数据库里看一眼 `web_checkins` 的 `_openid` 字段是否有值。

**Q：为什么不在前端直接读？**
因为 `web_checkins` 权限是「仅创建者可读写」，前端只能读到自己那条。
云函数跑在服务端，有管理员权限可以读全量 —— 这也是选方案 A 的原因：**打卡明细永远不出服务端**，
前端只拿到聚合后的 Top 50（昵称 + 四个数字 + 综合分）。

## 数据流

```
浏览器  ──callFunction('getLeaderboard', {dimension})──▶  云函数（管理员权限）
                                                              │
                                                   分页读 web_checkins 全量
                                                   按 _openid 分组统计
                                                   读 web_profiles 取昵称
                                                   排序取前 50
                                                              │
浏览器  ◀────── { ok, rows:[{nickname, counts, score, total}] } ─────┘
```

返回体里**不含**任何 `item_key`、地点、时间等明细字段。

---

# 自建行程云端同步与分享（web_trips / web_comments）

## 一、新建集合 `web_trips`

控制台 → 数据库 → 新建集合 **`web_trips`**。

| 字段 | 类型 | 说明 |
| --- | --- | --- |
| `_openid` | string | SDK 自动写入，创建者标识 |
| `title` | string | 行程标题（AI 保存时为「AI 规划行程」） |
| `days` | array | 与本地 `TripDay[]` 同结构（含 slot / custom / transport） |
| `cities` | array | 行程包含的城市 id |
| `pocket` | array | 未排期的自定义/交通条目 |
| `shareId` | string | 6 位分享短 id，首次分享时生成 |
| `localId` | string | 本地 `tripId`，跨设备对齐用 |
| `updated_at` | string(ISO) | 最后更新时间 |

**权限**：`所有用户可读，仅创建者可写`
（分享页需要匿名可读；写操作只允许本人，避免被篡改）

> 读写策略：登录用户先写本地（乐观、无延迟），900ms 防抖后 upsert 到云端；
> 首屏先渲染本地，再异步拉云端按 `localId + updated_at` 合并，较新者胜出。
> 未登录 / 未配置 CloudBase 时全部走 localStorage，功能不受影响。

## 二、新建集合 `web_comments`

| 字段 | 类型 | 说明 |
| --- | --- | --- |
| `_openid` | string | SDK 自动写入 |
| `targetId` | string | `route_<routeId>` 或 `trip_share_<shareId>` |
| `content` | string | 留言正文（≤500 字，前端截断） |
| `nickname` | string | 邮箱前缀脱敏昵称 |
| `created_at` | string(ISO) | 时间倒序排序依据 |

**权限**：`所有用户可读，仅创建者可写`

**建议索引**：`targetId`（升序）+ `created_at`（降序），分享页留言量大时避免全表扫描。

## 三、新建集合 `web_comment_likes`（评论点赞）

| 字段 | 类型 | 说明 |
| --- | --- | --- |
| `_openid` | string | SDK 自动写入，点赞人 |
| `comment_id` | string | 被点赞评论的 `_id`（web_comments 文档 id） |
| `created_at` | string(ISO) | 点赞时间（仅用于排查，不参与排序） |

**权限**：`所有用户可读，仅创建者可写`

> 为什么单独开一个集合、而不是在 `web_comments` 上存 `likes` 数组：
> 评论集合是「仅创建者可写」，别人点赞时改不动那条文档；点赞单独成集合后，
> 每个人只能增删自己那一行，天然满足「取消点赞 = 删自己那条」，也不会出现并发覆盖。

**建议索引**：`comment_id`（升序）—— 列表页按评论 id 批量查点赞数（`in` 查询）。
可选再加 `_openid` 组合索引，用于「我点过哪些」。

## 四、集合权限一览（评论相关）

| 集合 | 权限 | 说明 |
| --- | --- | --- |
| `web_comments` | 所有用户可读，仅创建者可写 | 删除按钮依赖「仅创建者可写」，别人删不掉 |
| `web_comment_likes` | 所有用户可读，仅创建者可写 | 取消点赞 = 删除自己那行 |
| `web_profiles` | 所有用户可读，仅创建者可写 | 分享页要显示作者昵称，必须可读 |
| `web_checkins` | 仅创建者可读写 | 等级/排行榜均由云函数以管理员权限聚合，客户端不需要直读 |

> 等级数据源是**网页端的 `web_checkins`**，不是小程序的 `user_progress`（两个端各存各的，
> 只在网页打卡的用户在小程序表里没有记录）。前端把评论作者的去重 openid 丢给云函数
> `getUserLevels`，云函数以管理员权限聚合后**只回 `{ openid: 综合分 }`**，
> 前端再用 `/api/level-stats` 的阈值换算 Lv —— 客户端全程看不到任何打卡明细。

### 防刷
前端按 `targetId` 记录 `localStorage.tt_comment_rate`，同一用户 1 分钟只能发 1 条；
这是**体验级限制**，真正的强约束需要在云函数或安全规则里加时间窗校验。

## 三、分享流程

```
/my-trip 点「分享」
   ├─ 未登录 → 弹登录框（提示「登录后才能生成分享链接」）
   └─ 已登录 → 确保云端有该行程 → 无 shareId 则生成 6 位 → 展示
                ${origin}/${locale}/share/${shareId}
                                        │
/share/[shareId] 匿名可读 ── where({shareId}).limit(1) ──▶ web_trips
   ├─ 只读渲染（日期/时段/城市标签/交通条带）
   ├─ 「Copy to My Trips」→ 需登录 → 新增一份属于当前用户的文档 → 跳 /my-trip
   └─ 底部「Traveler Tips」留言区 → web_comments
```

## 四、常见问题

**Q：分享链接打开是「分享链接不存在或已失效」？**
1. 该行程是否已登录状态下点过分享（未登录不会写云端，只在本地有 shareId）；
2. `web_trips` 权限是否为「所有用户可读」；
3. 控制台搜索 `shareId` 字段确认文档存在。

**Q：复制到我的行程没反应？**
需登录，且 `web_trips` 允许创建者写入（默认权限即可）。

**Q：登录后本地已有多个行程，会不会覆盖云端？**
按 `localId`（即 `tripId`）逐条比对，谁的 `updated_at` 更新用谁的；不同 tripId 各自保留。

---

# 留言昵称：从 web_profiles 取真实昵称（2026-11-08）

## 问题
`CommentSection` 之前用 `user.email.split('@')[0]` 当昵称，所以留言显示 `jest87` 这类邮箱前缀，
和用户在个人中心设置的昵称完全无关。

## 现在的取值链
```
web_profiles.nickname（当前 _openid 那条）
      ↓ 查不到 / 为空 / 云端报错
Traveler_<登录 uid 尾 4 位>
```
- 唯一实现点：`lib/comments.ts` 的 `resolveNickname()`，内部复用 `lib/profile-store.ts`
  的 `fetchMyProfile()`（`web_profiles` 是「仅创建者可读写」，所以 `limit(1).get()`
  天然只返回本人那条，不需要额外 where）。
- `addComment({ nickname })` 的 `nickname` 变成**可选**：不传或传空串时，函数内部自己再解析一次。
  这样即使调用方漏传，也不会再把空值/邮箱前缀写进库。
- 云端读取异常一律静默降级为 `Traveler_xxxx`，**绝不因为昵称查不到而让发留言失败**。

## UI
输入框下方显示「以 阿布 发布」（`comments_posting_as`，含 `{name}` 占位，17 语种），
让用户在发布前就能确认别人会看到什么名字。

个人中心保存昵称成功后会 `window.dispatchEvent(new CustomEvent('tt-profile-updated'))`，
留言区监听该事件重新解析昵称 —— 改完昵称不用刷新页面。

## 历史数据
已入库的旧留言（邮箱前缀）**不做迁移**，保持原样；只影响新留言。

## 验证
- 用 tsc 转译 `lib/comments.ts` / `lib/profile-store.ts` 本体，配假 CloudBase 跑 14 条断言，
  全部通过：昵称命中、空白回退、异常回退、空昵称不写库、显式昵称优先、超长截断 32、未登录返回空。
- 全仓已无 `split('@')` 用法（`grep` 为 0 命中）。

## 注意（顺带发现）
未登录访客读 `web_comments` 会返回 `unauthenticated / credentials not found`：
CloudBase 数据库接口即使集合设为「所有用户可读」，也要求**先有登录态**。
若希望游客能看到留言，需要在控制台开启**匿名登录**（登录授权 → 匿名登录 → 开启），
否则留言列表对未登录用户始终为空（当前就是静默降级为空列表，不会报错）。
