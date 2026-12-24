# 贡献指南

欢迎向 OpenWords 提交新词条、改进释义或优化交互动画演示。

## 一、新增或修改词条

词条按领域拆分为 14 个文件，位于 `data/terms/`：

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

### 字段要求

权威 Schema 定义在 `src/schema/term.ts`。每条词条必须包含：

- `id`：全局唯一且连续的正整数编号
- `slug`：小写字母、数字和连字符组成的唯一标识
- `en` / `zh`：英文原词与简洁中文译名
- `domain`：对应文件名所属的 14 大领域之一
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

你可以直接使用 15 类参数化引擎之一，无需写 React 代码：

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

## 三、提交前自检

```bash
pnpm validate
pnpm generate:llms
pnpm typecheck
pnpm test
pnpm build
```

若新增词条导致总数变化，请同步更新 `data/domains.json` 中的 `expectedCount`（新增领域时同时更新 `src/schema/term.ts`、`src/data/catalog.ts` 与 `scripts/validate-data.mjs` 中的领域数量检查）。
