# OpenWords

> “Learn new words. You can only ask for what you can imagine.”

在线访问：[https://jackengineer.github.io/openwords/](https://jackengineer.github.io/openwords/)

开源专业词汇活体图鉴。灵感源于 X 用户 [@poteto](https://x.com/poteto/status/2128224903812006072) 的高互动原帖与社区共创接力，当前已汇总 **184** 个跨领域专业术语、**9** 大领域、**5** 种概念类型与 **22** 条来源帖。

每个词条均包含：
- 中英文对照术语与双维度分类（领域 + 概念类型）
- 简明通俗解释与可直接复制使用的 AI 提问示例
- 动态演示或专属交互实验室（26 个高频词定制实验室 + 12 类领域参数化动画引擎）
- 原帖来源追溯与作者筛选反查

OpenWords is an open-source, interactive visual lexicon inspired by @poteto’s thread. Every entry pairs a plain explanation, a copy-ready AI prompt example, and a live animation demo.

## 本地运行

需要 Node.js 20+ 与 pnpm 9+。

```bash
pnpm install
pnpm dev
```

常用命令：

| 命令 | 说明 |
| --- | --- |
| `pnpm dev` | 启动本地开发服务器 |
| `pnpm validate` | 用 Zod 严格校验 `data/` 下全部词条与元数据 |
| `pnpm generate:llms` | 重新生成 `public/terms.json` 与 `public/llms.txt` |
| `pnpm typecheck` | 运行 TypeScript 严格类型检查 |
| `pnpm test` | 运行 Vitest 全量单测（含 184 词双模式渲染校验） |
| `pnpm build` | 构建生产静态产物至 `dist/` |

## 目录结构

```text
openwords/
├── data/
│   ├── domains.json          # 9 大领域元数据
│   ├── kinds.json            # 5 种概念类型元数据
│   ├── sources.json          # 22 条社区来源帖
│   └── terms/*.json          # 按领域拆分的 184 条词条数据
├── public/
│   ├── terms.json            # 自动生成的完整开放 JSON 词库
│   └── llms.txt              # 自动生成的 AI 友好站点索引
├── scripts/
│   ├── import-sheet.mjs      # 原始导表确定性导入脚本
│   ├── term-blueprints.mjs   # 184 词类型与动画剧本映射
│   ├── validate-data.mjs     # Zod 强校验门禁
│   └── generate-llms.mjs     # 生成开放 JSON 与 llms.txt
└── src/
    ├── schema/term.ts        # 权威 Zod 模型与类型定义
    ├── data/catalog.ts       # 边界解析后的数据目录与查询索引
    ├── lib/                  # 筛选排序、主题切换与对话框降级工具
    └── components/
        ├── demos/            # 统一舞台、12 类参数化引擎与 26 个专属实验室
        └── *.tsx             # 顶栏、双维筛选、卡片、详情弹窗与贡献构造器
```

## 3 分钟贡献新词

1. 点击网页右上角「贡献词条」，填写术语并选择动画引擎，实时预览效果与 JSON 结构。
2. 复制通过校验的 JSON 片段，添加到 `data/terms/<领域>.json`。
3. 运行 `pnpm validate && pnpm generate:llms && pnpm test`，确认全部通过后提交 PR。

详细规范请查看 [CONTRIBUTING.md](./CONTRIBUTING.md)。

## 致谢

感谢 [@poteto](https://x.com/poteto/status/2128224903812006072) 发起的讨论，以及 `@ziwenxu_`、`@swyx`、`@dotey`、`@BentoBoiNFT`、`@johnbai`、`@superlinear_fm`、`@Hamburgerai`、`@AdiPolak`、`@techwith_ram` 等全部 22 条来源帖作者的分享。

## 许可

[MIT](./LICENSE)
