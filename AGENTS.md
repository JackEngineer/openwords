# AGENTS.md — OpenWords 知识地图

本文件帮助后续维护者与智能体快速定位任务入口。

## 项目概览

OpenWords 是基于 Vite 6 + React 19 + TypeScript (`strict: true`) + Tailwind CSS v4 + Zod 构建的静态开源词库网站。当前收录 463 个术语、14 大领域、5 种概念类型与 2,315 条按领域懒加载的实战提示词（每词 5 个业务场景），全部词条均有唯一动画演示。

## 按任务查阅

| 任务 | 入口文件 |
| --- | --- |
| 修改术语数据结构或动画参数 Schema | `src/schema/term.ts` |
| 增删改术语、提示词与配方数据 | `data/terms/*.json`、`data/terms-en/*.json`、`data/prompts/*.json`、`data/domains.json`、`data/recipes.json` |
| 调整 Agent 执行规约派生与规则格式 | `src/lib/agentSpec.ts` |
| 重新从表格导数或调整词条剧本 | `scripts/import-sheet.mjs`、`scripts/term-blueprints.mjs` |
| 校验数据与生成开放产物/插件包 | `scripts/validate-data.mjs`、`scripts/audit-demos.mjs`、`scripts/generate-llms.mjs`、`scripts/build-agent-plugin.mjs` |
| 浏览器端 WebMCP 注册 | `src/lib/webmcp.ts` |
| 调整筛选、排序或 URL 状态同步 | `src/lib/filterTerms.ts` |
| 新增或优化 15 类参数化动画引擎 | `src/components/demos/engines/`、`src/components/demos/useDemoClock.ts` |
| 新增或优化 26 个专属互动实验室 | `src/components/demos/labs/`、`src/components/demos/primitives.tsx`、`src/components/demos/registry.tsx` |
| 修改双主题色彩令牌与原生弹窗过渡 | `src/styles/tokens.css`、`src/index.css`、`index.html` |
| 调整主界面与弹窗交互 | `src/App.tsx`、`src/components/*.tsx` |

## 工程约定

- **权威数据源**：`src/schema/term.ts` 为唯一类型源，勿在业务代码手写平行接口。
- **插件与开放产物同源**：`public/llms.txt`、`public/llms/**/*.md`、`public/api/**/*.json`、`skills/`、`plugin.json` 与 `mcp_config.json` 均由 `pnpm generate:llms` 生成，勿手工改写派生文件。
- **现代 Web 规范**：弹窗统一使用原生 `<dialog closedby="any">` + `showModal()`，保留 `src/lib/dialog.ts` 指针降级；明暗切换维持 `light-dark()` 与 `meta[name="color-scheme"]` 同步机制。
- **无障碍与动效**：持续动画须支持视口暂停与显式播放/暂停按钮（不设 `aria-pressed`），遵守 `prefers-reduced-motion` 与 WCAG 2.3.1。
- **验证命令**：改动后依次执行 `pnpm generate:llms && pnpm validate && pnpm audit:demos && pnpm typecheck && pnpm test && pnpm build`。
- **Git 提交**：使用简体中文 Conventional Commits。
