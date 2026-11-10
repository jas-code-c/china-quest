# AI 行程规划引擎（DeepSeek）接入说明

## 一、把 Key 填在哪里

只有一个地方：**项目根目录的 `.env.local`**

```bash
# travel-trace-web/.env.local

AI_API_KEY=sk-你的真实密钥
AI_BASE_URL=https://api.deepseek.com/v1
AI_MODEL=deepseek-chat
```

| 变量 | 必填 | 默认 | 说明 |
| --- | --- | --- | --- |
| `AI_API_KEY` | 是 | 无 | DeepSeek 控制台 → API keys 创建，形如 `sk-...` |
| `AI_BASE_URL` | 否 | `https://api.deepseek.com/v1` | 兼容任何 OpenAI 格式服务（如硅基流动、月之暗面、本地 vLLM） |
| `AI_MODEL` | 否 | `deepseek-chat` | 想要推理模型可改 `deepseek-reasoner` |

> ⚠️ **变量名没有 `NEXT_PUBLIC_` 前缀**，这是刻意的：密钥只在服务端 Route Handler 读取，
> 不会被打进浏览器 bundle。改完必须**重启**（`npm run dev` / `npm run start`），Next 只在启动时读 `.env.local`。

**占位符也算未配置**：`your_api_key`、空字符串、`undefined` 等都会被判为「未配置」，自动走演示模式，不会白白发一次 401 请求。

## 二、架构

```
浏览器 AIChatWidget
   │  POST /api/ai  { messages, locale, routeId }
   ▼
app/api/ai/route.ts（Node runtime，服务端）
   ├─ 有 Key → fetch {AI_BASE_URL}/chat/completions  stream:true
   │            ├─ 上游 SSE → parseOpenAIStream 只取 delta.content
   │            └─ 重新包装成纯文本流，边收边吐
   └─ 无 Key → mockStream（分块吐 Mock Markdown，打字机效果一致）
   ▼
浏览器逐块 append → react-markdown 实时渲染
```

**为什么前端不直接用 SSE 解析？** 上游是 SSE（`data: {...}`），前端只关心文本。
在服务端把 SSE 解成纯文本流，前端 `reader.read()` 拿到就能渲染，少一层解析、也避免把上游格式暴露给浏览器。

| 文件 | 职责 |
| --- | --- |
| `lib/ai.ts` | 配置读取、Prompt 组装、路线上下文压缩、SSE 解析、Mock 文案 |
| `app/api/ai/route.ts` | 流式转发、超时、错误码归一化、降级 |
| `components/AIChatWidget.tsx` | 悬浮窗、对话状态、打字机、停止/清空、错误重试 |
| `scripts/add-ai-keys.mjs` | 19 个文案 key × 17 语种 |

## 三、Prompt 工程（防瞎编的核心）

System Prompt 里有 6 条硬约束，其中最关键的两条：

1. **只许用给定数据**：`Never invent attractions, restaurants or cities that are not in the provided data.`
2. **超纲要承认**：用户问的城市不在 100 城里 → 直说，并推荐最近的覆盖城市。

上下文的注入方式：用户在路线详情页时，前端只传 `routeId`（如 `bj`），
**服务端**再用 `routes.getAllRoutes()` 取出该路线，压缩成下面这种紧凑文本：

```
ROUTE_ID: bj
CITY: 北京
ROUTE_NAME: 北京 · 皇城文化线
DAYS: 5
DIFFICULTY: 适中
SUMMARY: 五天穿越六百年皇城...
CURATED_ITEMS (the ONLY places you may recommend for this city):
  - D1 morning [attractions] 天安门广场
  - D1 noon [food] 北京烤鸭
  - ...
```

这样做的两个好处：

- **不把 170KB 的路线数据打进浏览器**（`route/[id]` 页面体积仍是 3.07 kB）
- 城市名跟随当前语种，模型输出的地名与页面展示一致

> ⚠️ 注意：`items` 用的是 `r.groups`（按类型分组），**不是** `r.items`——后者在 `buildRoute` 里已被重组，直接取会拿到 undefined。

## 四、流式协议（前后端约定）

服务端返回 `text/plain` 流，末尾带控制标记：

| 标记 | 含义 | 前端处理 |
| --- | --- | --- |
| `[[TT_DONE]]` | 正常结束 | 剥离，状态置 `done` |
| `[[TT_ERR:STREAM]]` | 生成中途断开 | 剥离，保留已生成内容 + 「生成已中断」 |
| `[[TT_ERR:ABORTED]]` | 用户点了停止 | 剥离，显示「已停止生成」 |

响应头 `X-Accel-Buffering: no` 是必须的——否则 Nginx 一类反代会把流攒成整块再吐出，打字机效果就没了。

## 五、错误码

| HTTP | code | 触发 | 前端提示 |
| --- | --- | --- | --- |
| 400 | `BAD_REQUEST` | 请求体非法 / 无消息 | 出错了 + 重试 |
| 401 | `INVALID_KEY` | Key 错误或无权限 | AI key invalid (401) |
| 402 | `NO_BALANCE` | 账户余额不足 | 余额不足 |
| 429 | `RATE_LIMIT` | 触发限流 | 稍后再试 |
| 502 | `UPSTREAM` | 上游 5xx / 网络不可达 | 无法连接 AI 服务 |
| 504 | `TIMEOUT` | 上游 30s 无响应 | 超时，请重试 |

**任何错误都不会白屏**：错误显示在对话气泡里，带「重试」按钮，重试会复用最后一条用户消息重新请求。

## 六、防滥用

- 只带最近 **12 条**消息（`MAX_MESSAGES`），单条截断 **2000 字**
- `max_tokens: 1400`，`temperature: 0.6`
- 上游首包超时 **30s**
- 客户端断开（关弹窗 / 点停止）会通过 `AbortSignal` 一路传到上游 `fetch`，**不浪费 token**

> 上线到公网前建议再加一层按 IP 的限流（如 Upstash Ratelimit 或云开发网关限流），
> 否则密钥额度可能被刷。

## 七、自测

```bash
# 无 Key：应返回 x-ai-mode: mock，逐块吐字
curl -N -X POST http://localhost:3200/api/ai \
  -H "Content-Type: application/json" \
  -d '{"locale":"zh","routeId":"bj","messages":[{"role":"user","content":"安排3天"}]}' -D -

# 有 Key：响应头应为 x-ai-mode: live
```

浏览器验证路径：

1. 打开 `/zh/route/bj` → 右下角「问 AI」→ 副标题应显示「已载入当前路线」
2. 点推荐问题 → 文字应逐字出现（不是一次性出现）
3. 生成中点「停止」→ 保留已有内容 + 「已停止生成」
4. 点「清空」→ 回到空状态
5. 顶部会显示模式徽章：`演示模式`（无 Key）/ `Live`（有 Key）
