# OpenWords

> “Learn new words. You can only ask for what you can imagine.”

在线访问：[https://jackengineer.github.io/openwords/](https://jackengineer.github.io/openwords/)

开源专业词汇活体图鉴，当前已汇总 **656** 个跨领域专业术语、**21** 大领域、**5** 种概念类型与 **3,280** 条实战提示词（每词 5 个业务场景），欢迎收录来自文档、论文、书籍、博客或社区讨论的新词。

每个词条均包含：
- 中英文对照术语与双维度分类（领域 + 概念类型）
- 简明通俗解释与可直接复制使用的 AI 提问示例
- 动态演示或专属交互实验室（26 个高频词定制实验室 + 18 类参数化动画引擎）
- 可选参考链接

OpenWords is an open-source, interactive visual lexicon of 656 terms across twenty-one domains, with 3,280 copy-ready prompt examples. Every entry pairs a plain explanation, a copy-ready AI prompt example, and a live animation demo.

## 本地运行

需要 Node.js 20+ 与 pnpm 10+（仓库 `packageManager` 锁定 pnpm 10.14.0，CI 使用 Node.js 22）。

```bash
pnpm install
pnpm dev
```

常用命令：

| 命令 | 说明 |
| --- | --- |
| `pnpm dev` | 启动本地开发服务器 |
| `pnpm add:term` | 一键脚手架新增词条（查重、分配 id、生成中英词条与提示词骨架） |
| `pnpm validate` | 用 Zod 严格校验 `data/` 下全部词条与元数据 |
| `pnpm audit:demos` | 严格审计全部词条的动画演示规格 |
| `pnpm generate:llms` | 重新生成 `public/` 开放产物（`terms.json`、`llms.txt` 分片、`api/` JSON）与 Agent 插件包（`skills/`、`plugin.json`、`mcp_config.json`） |
| `pnpm typecheck` | 运行 TypeScript 严格类型检查 |
| `pnpm test` | 运行 Vitest 全量单测（含 656 词双模式渲染校验） |
| `pnpm build` | 构建生产静态产物至 `dist/` |

## 目录结构

```text
openwords/
├── data/
│   ├── domains.json          # 21 大领域元数据
│   ├── kinds.json            # 5 种概念类型元数据
│   ├── recipes.json          # 跨词条任务配方
│   ├── terms/*.json          # 按领域拆分的 656 条词条数据
│   ├── terms-en/*.json       # 英文词条覆盖包（零汉字）
│   └── prompts/*.json        # 按领域分片的 3,280 条实战提示词（懒加载）
├── public/                   # 以下均为 pnpm generate:llms 生成，勿手工改写
│   ├── terms.json            # 完整开放 JSON 词库
│   ├── llms.txt              # AI 友好站点索引（另有 llms/ 分片与 llms-full.txt）
│   └── api/                  # 按领域拆分的结构化 JSON 与 recipes.json
├── skills/                   # 生成的跨平台 Skill 插件包（勿手工改写）
├── scripts/
│   ├── add-term.mjs          # 一键加词脚手架
│   ├── import-sheet.mjs      # 原始导表确定性导入脚本
│   ├── term-blueprints.mjs   # 首批 299 词的类型与动画剧本映射
│   ├── validate-data.mjs     # Zod 强校验门禁
│   ├── audit-demos.mjs       # 动画演示严格审计
│   ├── generate-llms.mjs     # 生成开放 JSON 与 llms.txt 分片
│   └── build-agent-plugin.mjs # 生成 Skill 插件包与插件清单
├── film/                     # 宣传片制作脚本（与主站独立的子项目）
└── src/
    ├── schema/term.ts        # 权威 Zod 模型与类型定义
    ├── data/catalog.ts       # 边界解析后的数据目录与查询索引
    ├── lib/                  # 筛选排序、主题切换、Agent 规约与对话框降级工具
    └── components/
        ├── demos/            # 统一舞台、18 类参数化引擎与 26 个专属实验室
        └── *.tsx             # 顶栏、双维筛选、卡片、详情弹窗与贡献构造器
```

## 让 AI Agent 自动使用 OpenWords

OpenWords 提供零后端的跨平台插件包、离线 CLI/MCP 检索器与分级 `llms.txt` 分片：

### 1. 安装跨平台 Skill 插件

```bash
npx skills add JackEngineer/openwords
```

包含 3 个技能：
- `openwords`（自动触发）：在写界面、游戏手感、系统架构、测试、Agent 链路与内容文档前，先通过离线脚本 `search` / `recipe` 精准匹配并拉取 2–4 个高杠杆机制词。
- `/openwords-reframe`（显式调用）：用排名术语与跨邻域同构借词重塑模糊想法。
- `/openwords-audit`（显式调用）：拉取目标领域 `verification` 与 `principle` 清单审查代码、界面或文稿。

### 2. 离线 CLI 与 stdio MCP Server

```bash
node skills/openwords/scripts/openwords.mjs search "submenu closes when moving cursor diagonally"
node skills/openwords/scripts/openwords.mjs retrieve "safe-triangle,hover-intent"
node skills/openwords/scripts/openwords.mjs recipe "platformer jump feel"
node skills/openwords/scripts/openwords.mjs audit software-engineering
node skills/openwords/scripts/openwords.mjs --mcp
```

多宿主插件清单位于根目录 `plugin.json` 与 `mcp_config.json`。

### 3. 分级静态索引（网页抓取与 Context7）

- `/llms.txt`：轻量领域意图路由索引（< 8 KB）
- `/llms/<domain>.md` 与 `/llms/en/<domain>.md`：21 大领域中英纯净 Markdown 分片（均 < 25 KB）
- `/api/domains/<domain>.json` 与 `/api/recipes.json`：含 `agentSpec` 的结构化 JSON 分片
- `/llms-full.txt` 与 `/terms.json`：完整离线全量备份

## 3 分钟贡献新词

1. **零环境投稿**：点击网页右上角「贡献词条」，填写术语并选择动画引擎，实时预览效果，点击「带全字段跳转 GitHub 提交」即可。
2. **本地加词**：运行 `pnpm add:term --en "Second brain" --zh "第二大脑" --domain mental-models --kind pattern --engine mental-model`，自动查重、分配 id 并生成中英词条与 5 条提示词骨架（加 `--dry-run` 可先预览）。
3. **提交前自检**：运行 `pnpm validate && pnpm audit:demos && pnpm typecheck && pnpm test && pnpm build`，确认全部通过后提交 PR。`public/` 下的开放产物由部署 CI 自动生成，常规 PR 无需手工同步，也请勿手工改写生成文件。

详细规范请查看 [CONTRIBUTING.md](./CONTRIBUTING.md)。

## 致谢

感谢 [@poteto](https://x.com/poteto/status/2128224903812006072) 发起的最初启发，以及所有参与词条与演示共创的社区贡献者。

## 许可

[MIT](./LICENSE)
