# GuessZi — 中文猜词

一个 Semantle/汉兜 风格的中文猜词游戏。每天换一个词,猜测时显示语义相似度。

**Live demo:** _部署后填_
**Stack:** Next.js 14 (App Router) · TypeScript · Tailwind · OpenAI text-embedding-3-small

---

## 快速启动

```bash
cd guesszi
npm install

# 配置 OpenAI key
cp .env.local.example .env.local
# 编辑 .env.local,填入你的 OPENAI_API_KEY

npm run dev
# 打开 http://localhost:3000
```

## 玩法

1. 每日有一个固定的目标词(1-3 字中文)
2. 输入任意中文词,系统返回与目标词的**语义相似度**(0-100%)
3. 0% = 在词典外或语义无关;100% = 中
4. 历史猜测按相似度从高到低排序
5. 无限次猜测,直到猜对

## 架构

```
app/
  page.tsx           # 主游戏页(client)
  api/guess/route.ts # 服务端 API:取目标 + 算 cosine similarity
  layout.tsx
components/
  GuessInput.tsx
  GuessList.tsx
lib/
  dictionary.ts      # 100 词词库 + 按日期决定目标
  embeddings.ts      # OpenAI 调用 + cosine + 0-100% 转换
  types.ts
```

## 关键设计选择

- **目标词只在服务端**:不发到 client,避免被 dev tools 偷看
- **embedding 内存缓存**:同一个词不重复调 OpenAI,每天目标词只算一次
- **localStorage 持久化游戏状态**:刷新不丢
- **相似度映射**:cosine 0.30-1.00 → 0-100%(线性)。底于 0.30 当作 "不在词库" 视觉化为 0%
- **每日目标**:基于日期 hash(确定性 + 同一天大家猜同个词)

## 部署 (Vercel)

```bash
# 一次性
npm i -g vercel
vercel login
vercel

# 在 Vercel dashboard 设置环境变量:
# OPENAI_API_KEY = sk-...
```

## 成本

- text-embedding-3-small:**$0.02 per 1M tokens**
- 每个中文词 ≈ 2-4 tokens
- 每次猜测 ≈ 1 次 API call(目标词缓存)
- **每次猜测成本 ≈ $0.0000001**(几乎免费)

## 后续 idea

- [ ] 主题模式(成语 / 古诗词 / 流行语)
- [ ] 卡住时 AI 给提示但不剧透
- [ ] 联想链可视化:猜过的词连成一条到目标词的语义路径
- [ ] 排行榜(每日多少猜中)
- [ ] PWA 离线
- [ ] 分享结果到微信(类似 Wordle 的 emoji 网格)

## 由 Friday 构建

为 [Heatescape](https://github.com/Heatescape) 建于 2026-05-02 凌晨。一晚搞定,作为 portfolio 加分项。
