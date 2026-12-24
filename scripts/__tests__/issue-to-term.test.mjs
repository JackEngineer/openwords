import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import {
  extractParenId,
  hasCjkDeep,
  parseIssueBody,
  stripCodeFence,
} from '../lib/term-entry.mjs';

describe('Issue 自动草拟词条工具验证', () => {
  it('extractParenId 能从下拉展示文案提取领域与类型枚举 ID', () => {
    expect(extractParenId('思维模型与决策框架 (mental-models)')).toBe('mental-models');
    expect(extractParenId('交互与物理机制 (mechanism)')).toBe('mechanism');
    expect(extractParenId('cmf-architecture')).toBe('cmf-architecture');
  });

  it('stripCodeFence 能剥离 JSON 代码块围栏', () => {
    expect(stripCodeFence('```json\n{"a":1}\n```')).toBe('{"a":1}');
    expect(stripCodeFence('{"a":2}')).toBe('{"a":2}');
  });

  it('parseIssueBody 完整解析 Issue Form 全字段并忽略 _No response_', () => {
    const body = `### 英文术语

Second brain

### 中文译名

第二大脑

### 所属领域

思维模型与决策框架 (mental-models)

### 概念类型

架构与工程模式 (pattern)

### 标签（逗号分隔，可选）

知识管理，长期记忆

### 通俗解释

把分散笔记组织成可检索、可联结的外部知识网络。

### AI 提问用法示例

帮我按第二大脑方法拆解这批阅读笔记。

### 参考链接（可选）

_No response_

### 通过网页贡献构造器生成的 JSON（可选）

\`\`\`json
{
  "demo": {
    "engine": "mental-model",
    "variant": "second-brain",
    "shape": "orbit",
    "nodes": ["收集", "提炼", "联结", "输出"],
    "formula": "输入 → 卡片 → 产出",
    "metric": "复用率提升"
  }
}
\`\`\`
`;
    const parsed = parseIssueBody(body);
    expect(parsed.en).toBe('Second brain');
    expect(parsed.zh).toBe('第二大脑');
    expect(parsed.domain).toBe('mental-models');
    expect(parsed.kind).toBe('pattern');
    expect(parsed.tags).toEqual(['知识管理', '长期记忆']);
    expect(parsed.sourceUrl).toBe('');
    expect(parsed.jsonSnippet?.demo?.shape).toBe('orbit');
  });

  it('issue-to-term.mjs --dry-run 复用组合引擎 JSON 并确保英文零汉字', () => {
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'ow-issue-'));
    const issuePath = path.join(tmpDir, 'issue.json');
    fs.writeFileSync(
      issuePath,
      JSON.stringify({
        number: 999,
        title: '[新词] Second brain (第二大脑)',
        body: `### 英文术语\n\nSecond brain\n\n### 中文译名\n\n第二大脑\n\n### 所属领域\n\n思维模型与决策框架 (mental-models)\n\n### 概念类型\n\n架构与工程模式 (pattern)\n\n### 通俗解释\n\n构建可检索的外部知识网络。\n\n### AI 提问用法示例\n\n用第二大脑方法整理这些资料。\n\n### 通过网页贡献构造器生成的 JSON（可选）\n\n\`\`\`json\n{"demo":{"engine":"mental-model","variant":"custom-preview","shape":"orbit","nodes":["收集","提炼","联结","输出"],"formula":"输入 → 联结 → 输出","metric":"复用提升"}}\n\`\`\`\n`,
      }),
      'utf8',
    );

    const stdout = execFileSync(
      process.execPath,
      ['scripts/issue-to-term.mjs', '--issue-file', issuePath, '--dry-run'],
      { encoding: 'utf8', env: { ...process.env, OPENAI_API_KEY: '' } },
    );
    const out = JSON.parse(stdout);
    expect(out.meta.slug).toBe('second-brain');
    expect(out.meta.usedLlm).toBe(false);
    expect(out.termZh.demo.shape).toBe('orbit');
    expect(out.termZh.demo.variant).toBe('second-brain');
    expect(out.termEn.demo.shape).toBe('orbit');
    expect(out.termEn.demo.nodes).toHaveLength(out.termZh.demo.nodes.length);
    expect(hasCjkDeep(out.termEn)).toBe(false);
    expect(out.prompts).toHaveLength(5);
    fs.rmSync(tmpDir, { recursive: true, force: true });
  });

  it('issue-to-term.mjs 对齐 3 节点 lens 组合引擎英文结构', () => {
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'ow-lens-'));
    const issuePath = path.join(tmpDir, 'issue.json');
    fs.writeFileSync(
      issuePath,
      JSON.stringify({
        number: 1001,
        body: `### 英文术语\n\nRegret lens test\n\n### 中文译名\n\n遗憾透镜\n\n### 所属领域\n\n思维模型与决策框架 (mental-models)\n\n### 概念类型\n\n法则、心理与叙事 (principle)\n\n### 通俗解释\n\n测试 3 节点透镜结构对齐。\n\n### AI 提问用法示例\n\n测试示例。\n\n### 通过网页贡献构造器生成的 JSON（可选）\n\n\`\`\`json\n{"demo":{"engine":"mental-model","variant":"test","shape":"lens","nodes":["噪音","视角","遗憾"],"formula":"min(遗憾)","metric":"剥离噪音"}}\n\`\`\`\n`,
      }),
      'utf8',
    );
    const stdout = execFileSync(
      process.execPath,
      ['scripts/issue-to-term.mjs', '--issue-file', issuePath, '--dry-run'],
      { encoding: 'utf8', env: { ...process.env, OPENAI_API_KEY: '' } },
    );
    const out = JSON.parse(stdout);
    expect(out.termEn.demo.shape).toBe('lens');
    expect(out.termEn.demo.nodes).toHaveLength(3);
    expect(hasCjkDeep(out.termEn)).toBe(false);
    fs.rmSync(tmpDir, { recursive: true, force: true });
  });

  it('issue-to-term.mjs 拦截已存在的重复 slug', () => {
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'ow-dup-'));
    const issuePath = path.join(tmpDir, 'dup.json');
    fs.writeFileSync(
      issuePath,
      JSON.stringify({
        number: 1000,
        body: '### 英文术语\n\nCoyote time\n\n### 中文译名\n\n土狼时间\n\n### 所属领域\n\n游戏开发与手感 (game-feel)\n\n### 概念类型\n\n交互与物理机制 (mechanism)\n\n### 通俗解释\n\n重复词条测试。\n\n### AI 提问用法示例\n\n重复词条测试。\n',
      }),
      'utf8',
    );

    expect(() => {
      execFileSync(
        process.execPath,
        ['scripts/issue-to-term.mjs', '--issue-file', issuePath, '--dry-run'],
        { encoding: 'utf8', stdio: 'pipe', env: { ...process.env, OPENAI_API_KEY: '' } },
      );
    }).toThrow();
    fs.rmSync(tmpDir, { recursive: true, force: true });
  });
});
