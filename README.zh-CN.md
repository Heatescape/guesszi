# GuessZi — 中文猜词

[English](README.md) &nbsp;·&nbsp; **[中文](README.zh-CN.md)**

一个 Semantle / 汉兜 风格的中文猜词游戏。语义模型**完全在你的浏览器内运行** — 0 后端、0 API key、0 网络调用(模型下载后)。

**Stack:** Next.js 14 (App Router) · TypeScript · Tailwind · `@xenova/transformers` + BAAI bge-small-zh-v1.5

---

## 快速启动

```bash
cd guesszi
npm install
npm run dev
# 打开 http://localhost:3000
```

**没有任何 .env 配置。无需 API key。**

第一次访问会下载语义模型(~100 MB),之后浏览器缓存 IndexedDB 即时可用。

## 玩法

1. 每日有一个固定的目标词(1-3 字中文,按日期 hash 决定)
2. 输入任意中文词,系统返回与目标词的**语义相似度**(0-100%)
3. 0% = 语义无关或不在词典覆盖
4. 100% = 中
5. 历史猜测按相似度从高到低排序
6. 无限次猜测,直到猜对

## 架构

```
app/
  page.tsx           # 主游戏页 (client component)
  layout.tsx
components/
  GuessInput.tsx
  GuessList.tsx
lib/
  dictionary.ts      # 100 词词库 + 按日期决定目标
  embeddings.ts      # transformers.js + bge-small-zh-v1.5 + cosine + 0-100% 转换
  types.ts
```

## 关键设计选择

- **客户端 embedding**:整个语义计算在用户浏览器跑 — 用户隐私 100%、无后端成本、**0 API 调用**
- **bge-small-zh-v1.5(BAAI)**:中文 retrieval embedding 标杆,~100MB ONNX 模型,在浏览器 WebAssembly 内推理
- **localStorage 持久化游戏状态**:刷新不丢
- **相似度映射**:cosine 0.30-1.00 → 0-100%(线性,bge 输出已 normalized)
- **每日目标**:基于日期 hash(确定性 — 同一天大家猜同个词)
- **无 API 路由**:Next.js 完全静态 prerendered,可直接 deploy 到任何 static host

## 部署 (Vercel — 静态站,免费)

```bash
npm i -g vercel
vercel login
vercel --prod
```

**没有 env 变量要配。** 部署完拿到 https://guesszi.vercel.app(类似 URL),手机直接玩。

## 性能

- **First Load JS:** 91.3 kB(轻)
- **模型 wasm 加载:** ~100MB,30-60 秒首次访问
- **每次猜测 inference:** 笔记本 ~50ms / 手机 ~200ms
- **每次猜测成本:** $0(没 API 调用)

## 后续 idea

- [ ] 主题模式(成语 / 古诗词 / 流行语)
- [ ] 卡住时 AI 给提示但不剧透(局部上 LLM,但仅 hint 时调用)
- [ ] 联想链可视化:猜过的词连成一条到目标词的语义路径
- [ ] 排行榜(每日多少猜中)— 需引入轻量后端
- [ ] PWA 离线
- [ ] 分享结果到微信(类似 Wordle 的 emoji 网格)

## 由 Friday 构建

为 [Heatescape](https://github.com/Heatescape) 建于 2026-05-02 凌晨。一晚搞定,作为 portfolio 加分项。
