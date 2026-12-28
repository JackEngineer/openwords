import fs from 'node:fs';
import path from 'node:path';
import {
  DomainSchema,
  KindSchema,
  RecipeSchema,
  TermEnTranslationSchema,
  TermSchema,
} from '../src/schema/term.ts';
import { deriveAgentSpec, extractDemoInsight } from '../src/lib/agentSpec.ts';

const ROOT_DIR = process.cwd();
const DATA_DIR = path.join(ROOT_DIR, 'data');
const TERMS_DIR = path.join(DATA_DIR, 'terms');
const TERMS_EN_DIR = path.join(DATA_DIR, 'terms-en');
const PROMPTS_DIR = path.join(DATA_DIR, 'prompts');
const PUBLIC_DIR = path.join(ROOT_DIR, 'public');
const LLMS_DIR = path.join(PUBLIC_DIR, 'llms');
const LLMS_EN_DIR = path.join(LLMS_DIR, 'en');
const API_DIR = path.join(PUBLIC_DIR, 'api');
const API_DOMAINS_DIR = path.join(API_DIR, 'domains');

const REPO_URL = 'https://github.com/JackEngineer/openwords';
const SITE_URL = 'https://jackengineer.github.io/openwords/';

function readJson(filePath) {
  return JSON.parse(fs.readFileSync(filePath, 'utf8'));
}

function writeFileEnsureDir(filePath, content) {
  fs.mkdirSync(path.dirname(filePath), { recursive: true });
  fs.writeFileSync(filePath, content, 'utf8');
}

function resolveEnTerm(term, enEntryRaw) {
  const enEntry = TermEnTranslationSchema.parse(enEntryRaw);
  return {
    ...term,
    summary: enEntry.summary,
    promptExample: enEntry.promptExample,
    tags: enEntry.tags,
    demo: enEntry.demo,
  };
}

/** 渲染单个领域 Markdown 分片中的精简高密度词条 */
function formatDomainTermMarkdown(term, locale, compact) {
  const insight = extractDemoInsight(term.demo);
  const spec = deriveAgentSpec(term, locale);
  const metaParts = [`\`${term.slug}\``, `\`${term.kind}\``];
  if (insight.metric) {
    metaParts.push(insight.metric);
  }
  const heading =
    locale === 'zh'
      ? `### ${term.zh} (${term.en}) — ${metaParts.join(' · ')}`
      : `### ${term.en} — ${metaParts.join(' · ')}`;

  const lines = [heading, term.summary];
  if (compact) {
    if (insight.contrast) {
      lines.push(
        locale === 'zh'
          ? `- 对比：避开「${insight.contrast.avoid}」 → 改为「${insight.contrast.prefer}」`
          : `- Contrast: Avoid "${insight.contrast.avoid}" -> Prefer "${insight.contrast.prefer}"`,
      );
    }
    lines.push(locale === 'zh' ? `- 执行：${term.promptExample}` : `- Do: ${term.promptExample}`);
  } else {
    lines.push(locale === 'zh' ? `- 触发：${spec.triggers.join('、')}` : `- Triggers: ${spec.triggers.join(', ')}`);
    lines.push(locale === 'zh' ? `- 执行：${spec.directive}` : `- Directive: ${spec.directive}`);
    lines.push(locale === 'zh' ? `- 验收：${spec.check}` : `- Check: ${spec.check}`);
  }
  return lines.join('\n');
}

/** 生成精简版领域路由索引 public/llms.txt（严格 <= 8,192 字节） */
function buildLlmsIndex(domains, kinds, terms, recipes, promptCount) {
  const lines = [
    '# OpenWords',
    '',
    `> 跨领域专业机制、工程模式、思维模型与设计法则词库（${terms.length} 词 · ${domains.length} 领域 · ${kinds.length} 类型 · ${recipes.length} 配方 · ${promptCount} 条实战提示词）。`,
    '',
    '## Agent 快速接入',
    '',
    '- Skill 安装：`npx skills add JackEngineer/openwords`',
    '- 离线 CLI/MCP：`node skills/openwords/scripts/openwords.mjs search "<symptom>"`',
    '- 全量索引：[llms-full.txt](./llms-full.txt) · [terms.json](./terms.json) · [recipes.json](./api/recipes.json)',
    '',
    '## 按领域按需拉取（勿全量注入）',
    '',
    '| Domain | 领域 | ZH | EN | JSON |',
    '| --- | --- | --- | --- | --- |',
  ];

  for (const d of domains) {
    const count = terms.filter((t) => t.domain === d.id).length;
    lines.push(
      `| \`${d.id}\` (${count}) | ${d.nameZh} | [zh](./llms/${d.id}.md) | [en](./llms/en/${d.id}.md) | [json](./api/domains/${d.id}.json) |`,
    );
  }

  const renderRecipeSection = (mode) => {
    const section = [
      '',
      mode === 'full'
        ? '## 高频场景配方（症状 → 术语组合）'
        : '## 高频场景配方（完整症状与步骤见 [recipes.json](./api/recipes.json)）',
      '',
    ];
    for (const r of recipes) {
      const slugs =
        mode === 'minimal' ? r.terms.join(', ') : r.terms.map((s) => `\`${s}\``).join(', ');
      const desc = mode === 'full' ? r.symptomZh : r.titleZh;
      section.push(`- \`${r.id}\`: ${desc} → ${slugs}`);
    }
    return section;
  };

  const footerLines = [
    '',
    '## 链接',
    '',
    `- [OpenWords](${SITE_URL}) · [GitHub](${REPO_URL}) (MIT)`,
    '',
  ];

  // 按 8,192 B 硬预算分级收敛配方摘要，确保全部配方与词条映射完整保留
  for (const mode of ['full', 'compact', 'minimal']) {
    const output = [...lines, ...renderRecipeSection(mode), ...footerLines].join('\n');
    if (Buffer.byteLength(output, 'utf8') <= 8192 || mode === 'minimal') {
      return output;
    }
  }

  return [...lines, ...renderRecipeSection('minimal'), ...footerLines].join('\n');
}

/** 生成全量参考 public/llms-full.txt */
function buildLlmsFull(domains, kinds, terms, recipes, promptCount) {
  const lines = [
    '# OpenWords (Full Reference)',
    '',
    `> 覆盖 ${domains.length} 大领域、${kinds.length} 种概念类型、${terms.length} 个专业术语、${recipes.length} 个场景配方与 ${promptCount} 条实战提示词。`,
    '',
    '## 场景配方',
    '',
  ];

  for (const r of recipes) {
    lines.push(`### ${r.titleZh} (${r.id})`);
    lines.push(`- 症状：${r.symptomZh}`);
    lines.push(`- 组合词条：${r.terms.map((s) => `\`${s}\``).join('、')}`);
    lines.push(`- 验收：${r.verifyZh}`);
    lines.push('');
  }

  lines.push('## 全部术语', '');
  for (const d of domains) {
    const list = terms.filter((t) => t.domain === d.id);
    lines.push(`## ${d.nameZh} (${d.nameEn}, ${list.length} 词)`, '', d.descriptionZh, '');
    for (const t of list) {
      lines.push(formatDomainTermMarkdown(t, 'zh', false), '');
    }
  }

  return lines.join('\n');
}

/** 生成单个领域的纯净 Markdown 分片（默认精简以控体积 <= 25 KB） */
function buildDomainMarkdown(domain, list, locale) {
  const header =
    locale === 'zh'
      ? [
          `# ${domain.nameZh} (${domain.nameEn})`,
          '',
          `> ${domain.descriptionZh} 共 ${list.length} 词。`,
          '',
          `返回索引：[llms.txt](../llms.txt) · JSON：[${domain.id}.json](../api/domains/${domain.id}.json)`,
          '',
        ]
      : [
          `# ${domain.nameEn}`,
          '',
          `> ${domain.descriptionEn} ${list.length} terms.`,
          '',
          `Index: [llms.txt](../../llms.txt) · JSON: [${domain.id}.json](../../api/domains/${domain.id}.json)`,
          '',
        ];

  const body = list.map((term) => formatDomainTermMarkdown(term, locale, true)).join('\n\n');
  let output = `${header.join('\n')}${body}\n`;

  // 超出单领域 25 KB 硬上限时自动裁剪至更紧致的一行格式
  if (Buffer.byteLength(output, 'utf8') > 24800) {
    const tightBody = list
      .map((term) => {
        const insight = extractDemoInsight(term.demo);
        const metricSuffix = insight.metric ? ` · ${insight.metric}` : '';
        return locale === 'zh'
          ? `- **${term.zh}** (${term.en}) \`${term.slug}\` [${term.kind}${metricSuffix}]：${term.summary} → ${term.promptExample}`
          : `- **${term.en}** \`${term.slug}\` [${term.kind}${metricSuffix}]: ${term.summary} -> ${term.promptExample}`;
      })
      .join('\n');
    output = `${header.join('\n')}${tightBody}\n`;
  }

  // 若 85 词级大领域仍超 25 KB，优先按完整句号/分号子句收敛，避免腰斩词汇
  if (Buffer.byteLength(output, 'utf8') > 24800) {
    const trimSummaryClean = (text, maxLen) => {
      if (text.length <= maxLen) return text;
      const head = text.slice(0, maxLen);
      const sepIdx = Math.max(head.lastIndexOf('；'), head.lastIndexOf('。'), head.lastIndexOf('，'), head.lastIndexOf('; '), head.lastIndexOf('. '));
      if (sepIdx >= Math.floor(maxLen * 0.45)) {
        return head.slice(0, sepIdx).trimEnd() + '…';
      }
      return `${head.trimEnd()}…`;
    };
    for (const maxLen of [86, 76, 68, 60, 52, 46]) {
      const ultraTightBody = list
        .map((term) => {
          const summary = trimSummaryClean(term.summary, maxLen);
          return locale === 'zh'
            ? `- **${term.zh}** \`${term.slug}\` [${term.kind}]：${summary}`
            : `- **${term.en}** \`${term.slug}\` [${term.kind}]: ${summary}`;
        })
        .join('\n');
      output = `${header.join('\n')}${ultraTightBody}\n`;
      if (Buffer.byteLength(output, 'utf8') <= 24800) break;
    }
  }

  return output;
}

function main() {
  const domains = readJson(path.join(DATA_DIR, 'domains.json')).map((d) => DomainSchema.parse(d));
  const kinds = readJson(path.join(DATA_DIR, 'kinds.json')).map((k) => KindSchema.parse(k));
  const recipes = readJson(path.join(DATA_DIR, 'recipes.json')).map((r) => RecipeSchema.parse(r));

  const termsZh = [];
  const termsEn = [];
  let promptCount = 0;

  for (const d of domains) {
    const listZh = readJson(path.join(TERMS_DIR, `${d.id}.json`)).map((t) => TermSchema.parse(t));
    const enMap = readJson(path.join(TERMS_EN_DIR, `${d.id}.json`));
    termsZh.push(...listZh);
    for (const t of listZh) {
      termsEn.push(resolveEnTerm(t, enMap[t.slug]));
    }
    const promptPath = path.join(PROMPTS_DIR, `${d.id}.json`);
    if (fs.existsSync(promptPath)) {
      const pObj = readJson(promptPath);
      for (const items of Object.values(pObj)) {
        if (Array.isArray(items)) promptCount += items.length;
      }
    }
  }

  termsZh.sort((a, b) => a.id - b.id);
  termsEn.sort((a, b) => a.id - b.id);

  // 1. 保留并同步完整开放 JSON public/terms.json
  const payload = {
    name: 'OpenWords',
    tagline: 'Learn new words. You can only ask for what you can imagine.',
    acknowledgement: 'Inspired by @poteto (https://x.com/poteto/status/2128224903812006072)',
    repository: REPO_URL,
    license: 'MIT',
    counts: {
      terms: termsZh.length,
      domains: domains.length,
      kinds: kinds.length,
      recipes: recipes.length,
      prompts: promptCount,
    },
    domains,
    kinds,
    terms: termsZh,
  };
  writeFileEnsureDir(path.join(PUBLIC_DIR, 'terms.json'), `${JSON.stringify(payload, null, 2)}\n`);

  // 2. 生成场景配方 API public/api/recipes.json
  writeFileEnsureDir(
    path.join(API_DIR, 'recipes.json'),
    `${JSON.stringify({ counts: { recipes: recipes.length }, recipes }, null, 2)}\n`,
  );

  // 3. 生成轻量意图路由索引 public/llms.txt 与全量备份 public/llms-full.txt
  const llmsIndex = buildLlmsIndex(domains, kinds, termsZh, recipes, promptCount);
  writeFileEnsureDir(path.join(PUBLIC_DIR, 'llms.txt'), llmsIndex);
  const llmsFull = buildLlmsFull(domains, kinds, termsZh, recipes, promptCount);
  writeFileEnsureDir(path.join(PUBLIC_DIR, 'llms-full.txt'), llmsFull);

  // 4. 生成全部领域的双语 Markdown 分片与 JSON 分片
  let maxShardBytes = 0;
  for (const d of domains) {
    const listZh = termsZh.filter((t) => t.domain === d.id);
    const listEn = termsEn.filter((t) => t.domain === d.id);
    const mdZh = buildDomainMarkdown(d, listZh, 'zh');
    const mdEn = buildDomainMarkdown(d, listEn, 'en');
    maxShardBytes = Math.max(
      maxShardBytes,
      Buffer.byteLength(mdZh, 'utf8'),
      Buffer.byteLength(mdEn, 'utf8'),
    );

    writeFileEnsureDir(path.join(LLMS_DIR, `${d.id}.md`), mdZh);
    writeFileEnsureDir(path.join(LLMS_EN_DIR, `${d.id}.md`), mdEn);

    const domainJson = {
      domain: d,
      count: listZh.length,
      terms: listZh.map((term, idx) => ({
        ...term,
        agentSpec: deriveAgentSpec(term, 'zh'),
        enSpec: deriveAgentSpec(listEn[idx], 'en'),
      })),
    };
    writeFileEnsureDir(
      path.join(API_DOMAINS_DIR, `${d.id}.json`),
      `${JSON.stringify(domainJson, null, 2)}\n`,
    );
  }

  console.log(
    `已生成分级开放产物：llms.txt (${Buffer.byteLength(llmsIndex, 'utf8')} B)、llms-full.txt (${Buffer.byteLength(llmsFull, 'utf8')} B)、${domains.length * 2} 个双语领域分片（最大 ${maxShardBytes} B）、${recipes.length} 条配方与 ${promptCount} 条实战提示词统计。`,
  );
}

main();
