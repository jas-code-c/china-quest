# FAQ 页的 GEO（生成式引擎优化）实现说明

## 一、为什么这样写：GEO 的三个硬要求

生成式引擎（ChatGPT / Perplexity / Google AI Overviews）抓取 FAQ 时，本质在做三件事：
**找到问答对 → 判断哪句是问题、哪句是答案 → 引用时能定位到具体条目**。
所以页面不是「好看就行」，而要满足三条结构约束。

### 1. 语义标签：`<dl>` / `<dt>` / `<dd>`

```html
<dl>
  <div>
    <dt id="faq-visa"><button aria-expanded="true" aria-controls="faq-panel-visa">Q 来中国需要办签证吗？</button></dt>
    <dd id="faq-panel-visa"><p>A 目前多数国家…</p></dd>
  </div>
  …
</dl>
```

- `<dt>` 是问题、`<dd>` 是答案 —— 这是 HTML 规范里唯一的「术语-定义」配对语义，比 `<div class="q">` 强得多
- `<dl>` 里允许用 `<div>` 做分组（HTML5 规范明确允许），所以既能成组又能挂手风琴
- 每条 `dt` 有稳定锚点 `id="faq-visa"`，AI 引用时可以指向 `/zh/faq#faq-visa`

可见的 `Q` / `A` 徽标是给人和模型的双重提示（纯视觉，`aria-hidden="true"`，不干扰朗读）。

### 2. 答案必须真的在 HTML 里

手风琴最容易踩的坑：用 `hidden` 属性或 `display:none` 折叠，**部分抓取器会认为答案不存在**。

本项目用的是 **CSS Grid 高度动画**：

```html
<dd class="grid grid-rows-[0fr] opacity-0 transition-all">
  <div class="overflow-hidden"> …答案文本… </div>
</dd>
```

折叠时高度为 0、透明，但**文本节点始终在 DOM 中**。实测 `/zh/faq` 的 HTML 里 5 条答案全部可检索到。

### 3. JSON-LD `FAQPage`

页面 `<head>` 之外内联一段结构化数据（`app/[locale]/faq/page.tsx`）：

```json
{
  "@context": "https://schema.org",
  "@type": "FAQPage",
  "inLanguage": "zh",
  "mainEntity": [
    { "@type": "Question", "name": "来中国需要办签证吗？",
      "acceptedAnswer": { "@type": "Answer", "text": "目前多数国家…" } }
  ]
}
```

- 生成方式：与页面**同一份语言包**渲染，不会出现「页面文案与结构化数据不一致」
- 注入时 `JSON.stringify(...).replace(/</g, '\\u003c')`，防止答案里的 `<` 提前闭合 `</script>`
- 17 语种各自内联本语种版本，`inLanguage` 同步标注

## 二、元数据

`generateMetadata` 输出（以英文为例）：

| 字段 | 内容 |
| --- | --- |
| title | China Travel FAQ: Visa, Payment, Internet & Transport Tips |
| description | Essential answers for foreign tourists visiting China: 30-day visa-free policy, Alipay/WeChat Pay setup, eSIM internet, and high-speed rail booking. |
| canonical | `/{locale}/faq` |
| hreflang | 17 语种 + `x-default` → `/en/faq` |
| keywords | China travel FAQ、China visa free 30 days、Alipay foreign card… |
| openGraph | type=article + 本地化标题/描述 |

> 注意：`&` 在 HTML 源码里会被转义成 `&amp;`（浏览器显示仍是 `&`），这是正常现象，
> 用脚本校验标题时要先解码实体，否则会误报「标题不匹配」。

## 三、内容取舍（避免 GEO 反噬）

结构化数据最怕「内容与事实不符」，因为 AI 会直接引用错误信息。所以：

- **签证**：写明「目前」「政策调整频繁，以国家移民管理局官网为准」，不写具体截止日期
- **支付**：写「200 元以下免手续费、以上约 3%」，并强调「以 App 内实际提示为准」
- **上网**：区分「本地 SIM 受境内网络规则约束」与「国际漫游数据绕行境外」，不做绝对断言
- **语言**：给可操作建议（相机翻译、语音模式），不承诺「到处都能用英语」

每条末尾的 `faq_note` 统一提示「政策、费率与 App 支持情况会变动，出行前请核实官方渠道」。

## 四、性能

FAQ 页是纯静态（SSG），17 语种全部预渲染：

```
● /[locale]/faq   1.02 kB   88.8 kB
```

- 无客户端数据请求，手风琴是唯一交互（`useState`）
- 首屏 JS 增量极小，LCP 基本等于 HTML 到达时间

## 五、新增/修改 FAQ 的方式

```bash
# 1) 改文案（17 语种）：scripts/add-faq-keys.mjs 里的 L.<locale> 对象
node scripts/add-faq-keys.mjs

# 2) 新增一个问题：加 faq_q6 / faq_a6，并在 page.tsx 的 FAQ_IDS 里追加锚点名
node scripts/add-faq-keys.mjs && npm run build
```

`FAQ_IDS` 顺序即页面顺序，锚点 id 形如 `faq-<id>`，改动后请保持 URL 稳定（外部可能已引用）。

## 六、自检清单

| 检查项 | 期望 |
| --- | --- |
| HTML 中 `<dt>` / `<dd>` 数量 | 各 5 |
| 5 条答案是否都能在 HTML 源码里搜到 | 是（折叠状态也在） |
| JSON-LD 能否被 `JSON.parse` | 是，且 `mainEntity.length === 5` |
| 17 语种 title/description | 与语言包一致 |
| 360px 窄屏 Header | 不裁切（已把登录按钮在移动端图标化） |
| RTL（ar） | 问答右对齐、边框在右侧、徽标镜像 |
