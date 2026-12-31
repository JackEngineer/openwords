# 贡献指南

欢迎向 OpenWords 提交新词条、改进释义或优化交互动画演示。

## 一、新增或修改词条

词条按领域拆分为 21 个文件，位于 `data/terms/`：

- `game-feel.json`（游戏开发与手感）
- `software-engineering.json`（软件工程与分布式系统）
- `ai-agent.json`（AI 与 Agent 工程）
- `ui-ux.json`（UI/UX 与交互）
- `visual-design.json`（前端与视觉设计）
- `graphics-cinema.json`（图形渲染与影视摄影）
- `content-growth.json`（内容创作与增长营销）
- `product-docs.json`（产品设计与文档规范）
- `audio-design.json`（音频与声音设计）
- `typography-graphic.json`（字体排版与平面设计）
- `security-privacy.json`（安全与隐私工程）
- `mental-models.json`（思维模型与决策框架）
- `cognitive-biases.json`（逻辑谬误与认知偏误）
- `cmf-architecture.json`（建筑空间与工业设计 CMF）
- `art-styles.json`（画风与视觉美学）
- `narrative-rhetoric.json`（叙事写作与修辞手法）
- `business-strategy.json`（商业战略与博弈论）
- `data-statistics.json`（数据可视化与统计方法）
- `video-animation.json`（视频画风与动画美学）
- `systems-complexity.json`（系统动力学与复杂科学）
- `negotiation-contracts.json`（谈判博弈与法务合同）

### 字段要求

权威 Schema 定义在 `src/schema/term.ts`。每条词条必须包含：

- `id`：全局唯一且连续的正整数编号
- `slug`：小写字母、数字和连字符组成的唯一标识
- `en` / `zh`：英文原词与简洁中文译名
- `domain`：对应文件名所属的 21 大领域之一
- `kind`：`mechanism` / `pattern` / `visual-style` / `principle` / `verification`
- `summary`：一句话说清机制或作用，避免空话
- `promptExample`：用户可直接复制发给 AI 的具体句式
- `tags`：1 到 6 个中文短标签
- `demo`：符合 `DemoSpecSchema` 的动画参数，或注册在 `CUSTOM_LABS` 中的定制实验室

以下字段为可选：

- `sourceUrl`：干净的 HTTPS 参考链接（支持文档、论文、书籍、博客或讨论帖，不限来源，不要放 Markdown 链接语法）
- `authors`：贡献者或提及者标识数组
- `mentions`：参考提及次数（正整数）

## 二、选择动画引擎

动画引擎采用**双轨制**：

- **开放组合轨道（免改 TS/Zod/TSX）**：`mental-model`（思维模型）、`bias-lens`（偏误双轨）、`cmf-material`（材质与构造）、`art-style`（画风与视觉美学）、`story-arc`（叙事弧线与修辞）、`data-chart`（数据图表与统计），直接用 JSON 参数驱动。
- **精品定制轨道（严格 1:1 唯一）**：
  - `motion-physics`：轨迹对比、延迟补偿、动量、边缘修正
  - `game-loop`：循环节点、概率曲线、保底阶梯、经济回收
  - `spatial-stage`：剪影、地标、视线规划、LOD、空气透视
  - `ui-compare`：改进前后双态对比卡片
  - `visual-shader`：排版、滤镜、渲染光影与风格演示
  - `timeline-tracks`：多轨时间轴、声画错位与工作流编排
  - `network-flow`：多节点拓扑、流转、缓存与仲裁
  - `state-guard`：输入经过门禁分为合法放行与异常拦截
  - `test-probe`：测试、评测与左移验证流程
  - `context-window`：Token 槽位、检索重排与文档索引
  - `audio-wave`：多声道波形与音频优先级
  - `narrative-funnel`：张力曲线、漏斗、金字塔与悬念环

如果某个高频词值得做可拖拽、可调节参数或可交互试玩的实验室：

1. 在 `src/schema/term.ts` 的 `CustomLabIdSchema` 添加新 ID。
2. 在 `src/components/demos/labs/` 实现组件并遵循明暗主题令牌与 `prefers-reduced-motion`。
3. 在 `src/components/demos/registry.tsx` 的 `CUSTOM_LABS` 注册。

## 三、30 秒投稿与一键脚手架

1. **零环境投稿**：点击网页右上角「贡献词条」，填写术语并预览动画，点击「带全字段跳转 GitHub 提交」，全部字段自动预填到 `.github/ISSUE_TEMPLATE/new-term.yml`。
2. **本地一键加词**：运行 `pnpm add:term --en "Second brain" --zh "第二大脑" --domain mental-models --kind pattern --engine mental-model`，自动查重 `slug`、分配 `id` 并生成中英词条与 5 条提示词骨架（加 `--dry-run` 可先预览）。
3. **自动草拟 PR（维护者专属）**：维护者在带 `new-term` 标签的 Issue 下评论 `/draft`，`.github/workflows/issue-to-term-pr.yml` 将自动调用 `scripts/issue-to-term.mjs`（若仓库配置 `OPENAI_API_KEY` 则自动补全英文翻译与 5 场景提示词，否则零费用生成确定性骨架）、跑通全套校验并创建关联 PR。
4. **自动聚合**：`src/data/catalog.ts` 已改为 `import.meta.glob` 自动聚合分片，新增领域无需修改聚合入口。

## 四、提交前自检

```bash
pnpm validate
pnpm audit:demos
pnpm typecheck
pnpm test
pnpm build
```

`validate` 默认不再强锁 `expectedCount` 与连续 `id`；`public/terms.json` 与 `public/llms.txt` 由部署 CI 自动生成，无需在常规 PR 中手工同步（如需本地核对可运行 `pnpm generate:llms && pnpm validate -- --check-public`）。
