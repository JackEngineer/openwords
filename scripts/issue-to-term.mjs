import fs from 'node:fs';
import path from 'node:path';
import {
  buildDefaultDemo,
  buildFallbackEnEntry,
  buildFallbackPrompts,
  COMPOSABLE_ENGINES,
  hasCjkDeep,
  parseIssueBody,
  scanCatalogState,
  slugify,
  writeTermEntry,
} from './lib/term-entry.mjs';

/**
 * 将 GitHub Issue Form 正文自动草拟为可入库的 OpenWords 词条（zh + en + 5 场景 prompts）。
 * 若设置 OPENAI_API_KEY（及可选 OPENAI_BASE_URL / OPENAI_MODEL），将调用兼容接口补全高质量英文与提示词；
 * 未配置密钥或调用失败时优雅回退到确定性零费用骨架，并严格校验英文零汉字。
 *
 * 用法：
 *   node scripts/issue-to-term.mjs --issue-file issue.json [--meta-out meta.json] [--dry-run]
 */

function parseArgs(argv) {
  const args = {};
  for (let i = 0; i < argv.length; i++) {
    const token = argv[i];
    if (!token.startsWith('--')) continue;
    const key = token.slice(2);
    const next = argv[i + 1];
    if (!next || next.startsWith('--')) {
      args[key] = true;
    } else {
      args[key] = next;
      i++;
    }
  }
  return args;
}

function chooseDefaultEngine(domain) {
  if (domain === 'cognitive-biases') return 'bias-lens';
  if (domain === 'cmf-architecture') return 'cmf-material';
  if (domain === 'art-styles' || domain === 'video-animation') return 'art-style';
  if (domain === 'narrative-rhetoric') return 'story-arc';
  if (domain === 'data-statistics') return 'data-chart';
  return 'mental-model';
}

async function draftWithOptionalLlm(input) {
  const apiKey = process.env.OPENAI_API_KEY?.trim();
  if (!apiKey) return null;

  const baseUrl = (process.env.OPENAI_BASE_URL?.trim() || 'https://api.openai.com/v1').replace(/\/+$/, '');
  const model = process.env.OPENAI_MODEL?.trim() || 'gpt-4o-mini';

  const systemPrompt = [
    'You generate bilingual lexicon entries for OpenWords.',
    'Return ONLY valid JSON with keys: tagsZh (2-4 short Chinese tags), enEntry (summary, promptExample, tags matching tagsZh length, demo matching engine/variant/shape/pattern/category and array lengths with ZERO Chinese characters), prompts (array of exactly 5 objects with scenario and prompt in Simplified Chinese).',
  ].join(' ');

  const userPrompt = JSON.stringify({
    en: input.en,
    zh: input.zh,
    domain: input.domain,
    kind: input.kind,
    summaryZh: input.summary,
    promptExampleZh: input.promptExample,
    demoZh: input.demoZh,
  });

  const res = await fetch(`${baseUrl}/chat/completions`, {
    method: 'POST',
    headers: {
      'content-type': 'application/json',
      authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model,
      temperature: 0.3,
      response_format: { type: 'json_object' },
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userPrompt },
      ],
    }),
  });

  if (!res.ok) {
    console.warn(`LLM 增强失败（HTTP ${res.status}），回退为确定性骨架。`);
    return null;
  }
  const data = await res.json();
  const content = data?.choices?.[0]?.message?.content;
  if (!content) return null;

  try {
    return JSON.parse(content);
  } catch {
    console.warn('LLM 返回非法 JSON，回退为确定性骨架。');
    return null;
  }
}

async function main() {
  const args = parseArgs(process.argv.slice(2));
  const issueFile = args['issue-file'];
  const dryRun = Boolean(args['dry-run']);
  const metaOut = args['meta-out'];
  const dataDir = path.resolve(args['data-dir'] ?? path.join(process.cwd(), 'data'));

  if (!issueFile || !fs.existsSync(issueFile)) {
    throw new Error('请通过 --issue-file 提供有效的 Issue JSON 文件（含 number/title/body）');
  }

  const issue = JSON.parse(fs.readFileSync(issueFile, 'utf8'));
  const parsed = parseIssueBody(issue.body ?? '');

  if (!parsed.en) {
    throw new Error('Issue 正文缺少必填字段「英文术语」');
  }
  if (!parsed.summary) {
    throw new Error('Issue 正文缺少必填字段「通俗解释」');
  }
  if (!parsed.promptExample) {
    throw new Error('Issue 正文缺少必填字段「AI 提问用法示例」');
  }

  const { domains, maxId, maxPromptNum, slugLocations } = scanCatalogState(dataDir);
  if (!domains.some((d) => d.id === parsed.domain)) {
    throw new Error(`未知领域 "${parsed.domain}"，可选：${domains.map((d) => d.id).join(', ')}`);
  }

  const slug = slugify(parsed.en);
  if (!slug) throw new Error(`无法从 "${parsed.en}" 生成合法 slug`);
  const existing = slugLocations.get(slug);
  if (existing) {
    throw new Error(`词条已存在：${slug}（位于 ${existing.domain}.json，id=${existing.id}）`);
  }

  // 若用户在网页弹窗选择了开放组合轨道引擎，直接沿用其 JSON demo；否则按领域选默认组合引擎
  const snippetDemo = parsed.jsonSnippet?.demo;
  const preferredEngine =
    snippetDemo && COMPOSABLE_ENGINES.has(snippetDemo.engine)
      ? snippetDemo.engine
      : chooseDefaultEngine(parsed.domain);
  const demoZh =
    snippetDemo && COMPOSABLE_ENGINES.has(snippetDemo.engine)
      ? { ...snippetDemo, variant: slug }
      : buildDefaultDemo(preferredEngine, slug, parsed.zh, parsed.en, false);

  const fallbackTagsZh = parsed.tags.length > 0 ? parsed.tags : [parsed.zh.slice(0, 6) || '新词条'];
  let tagsZh = fallbackTagsZh;
  let termEn = buildFallbackEnEntry(
    parsed.en,
    parsed.domain,
    parsed.kind,
    preferredEngine,
    slug,
    parsed.zh,
    demoZh,
  );
  let prompts = buildFallbackPrompts(parsed.en, parsed.zh, maxPromptNum);
  let usedLlm = false;

  const enriched = await draftWithOptionalLlm({
    en: parsed.en,
    zh: parsed.zh,
    domain: parsed.domain,
    kind: parsed.kind,
    summary: parsed.summary,
    promptExample: parsed.promptExample,
    demoZh,
  });

  if (enriched) {
    if (Array.isArray(enriched.tagsZh) && enriched.tagsZh.length >= 1 && enriched.tagsZh.length <= 6) {
      tagsZh = enriched.tagsZh.map((t) => String(t).trim()).filter(Boolean);
    }
    const candidateEn = enriched.enEntry;
    if (
      candidateEn &&
      typeof candidateEn === 'object' &&
      !hasCjkDeep(candidateEn) &&
      candidateEn.summary &&
      candidateEn.promptExample &&
      Array.isArray(candidateEn.tags) &&
      candidateEn.tags.length >= 1 &&
      candidateEn.demo?.engine === demoZh.engine
    ) {
      termEn = {
        summary: String(candidateEn.summary).trim(),
        promptExample: String(candidateEn.promptExample).trim(),
        tags: candidateEn.tags.map((t) => String(t).trim()).filter(Boolean).slice(0, 6),
        demo: { ...candidateEn.demo, variant: slug },
      };
      usedLlm = true;
    }
    if (Array.isArray(enriched.prompts) && enriched.prompts.length >= 1) {
      prompts = enriched.prompts.slice(0, 5).map((p, idx) => ({
        id: `P${String(maxPromptNum + idx + 1).padStart(4, '0')}`,
        seq: idx + 1,
        scenario: String(p.scenario ?? `${parsed.zh} · 场景 ${idx + 1}`).trim(),
        prompt: String(p.prompt ?? '').trim(),
      })).filter((p) => p.scenario && p.prompt);
      if (prompts.length === 0) {
        prompts = buildFallbackPrompts(parsed.en, parsed.zh, maxPromptNum);
      }
    }
  }

  const id = maxId + 1;
  const termZh = {
    id,
    slug,
    en: parsed.en,
    zh: parsed.zh,
    domain: parsed.domain,
    kind: parsed.kind,
    summary: parsed.summary,
    promptExample: parsed.promptExample,
    ...(parsed.sourceUrl ? { sourceUrl: parsed.sourceUrl } : {}),
    tags: tagsZh,
    demo: demoZh,
  };

  const meta = {
    id,
    slug,
    en: parsed.en,
    zh: parsed.zh,
    domain: parsed.domain,
    kind: parsed.kind,
    engine: demoZh.engine,
    issueNumber: issue.number ?? null,
    usedLlm,
    branch: `term/${slug}`,
    commitMessage: `feat(data): 新增词条 ${parsed.zh}（${parsed.en}）`,
  };

  if (dryRun) {
    console.log(JSON.stringify({ meta, termZh, termEn, prompts }, null, 2));
    return;
  }

  writeTermEntry(dataDir, { domain: parsed.domain, slug, termZh, termEn, prompts });
  if (metaOut) {
    fs.writeFileSync(metaOut, JSON.stringify(meta, null, 2) + '\n', 'utf8');
  }
  console.log(`已草拟 #${id} ${slug} -> ${parsed.domain}（LLM=${usedLlm}，prompts=${prompts.length}）。`);
}

main().catch((err) => {
  console.error(err.message || err);
  process.exit(1);
});
