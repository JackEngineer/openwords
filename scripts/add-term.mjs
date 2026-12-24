import path from 'node:path';
import {
  buildDefaultDemo,
  buildFallbackEnEntry,
  buildFallbackPrompts,
  scanCatalogState,
  slugify,
  writeTermEntry,
} from './lib/term-entry.mjs';

/**
 * 一键新增词条 CLI：复用共享工具模块查重 slug、分配 max(id)+1，并写入中英分片与 5 场景提示词骨架。
 * 用法：
 *   pnpm add:term --en "Second brain" --zh "第二大脑" --domain mental-models --kind pattern \
 *     --engine mental-model --summary "一句话解释" --prompt "AI 提问示例" [--url "https://..."] [--tags "知识管理,记忆"] [--dry-run]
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

function main() {
  const args = parseArgs(process.argv.slice(2));
  const en = String(args.en ?? '').trim();
  const zh = String(args.zh ?? en).trim();
  const domain = String(args.domain ?? 'mental-models').trim();
  const kind = String(args.kind ?? 'pattern').trim();
  const engine = String(args.engine ?? 'mental-model').trim();
  const summary = String(args.summary ?? `解释 ${zh}（${en}）的核心机制与适用边界。`).trim();
  const promptExample = String(args.prompt ?? `请用 ${en}（${zh}）的视角分析当前问题并给出可执行建议。`).trim();
  const sourceUrl = args.url ? String(args.url).trim() : undefined;
  const tagsZh = args.tags
    ? String(args.tags).split(',').map((s) => s.trim()).filter(Boolean).slice(0, 6)
    : [zh.slice(0, 6) || '新词条'];
  const dryRun = Boolean(args['dry-run']);
  const dataDir = path.resolve(process.cwd(), 'data');

  if (!en) {
    console.error('缺少必填参数 --en，示例：pnpm add:term --en "Second brain" --zh "第二大脑" --domain mental-models');
    process.exit(1);
  }

  const { domains, maxId, maxPromptNum, slugLocations } = scanCatalogState(dataDir);
  if (!domains.some((d) => d.id === domain)) {
    console.error(`未知领域 ${domain}，可选：${domains.map((d) => d.id).join(', ')}`);
    process.exit(1);
  }

  const slug = slugify(en);
  const existing = slugLocations.get(slug);
  if (existing) {
    console.error(`slug 已存在：${slug}（位于 ${existing.domain}.json，id=${existing.id}）`);
    process.exit(1);
  }

  const id = maxId + 1;
  const termZh = {
    id,
    slug,
    en,
    zh,
    domain,
    kind,
    summary,
    promptExample,
    ...(sourceUrl ? { sourceUrl } : {}),
    tags: tagsZh,
    demo: buildDefaultDemo(engine, slug, zh, en, false),
  };

  const termEn = buildFallbackEnEntry(en, domain, kind, engine, slug, zh);
  const prompts = buildFallbackPrompts(en, zh, maxPromptNum);

  if (dryRun) {
    console.log(JSON.stringify({ termZh, termEn, prompts }, null, 2));
    return;
  }

  writeTermEntry(dataDir, { domain, slug, termZh, termEn, prompts });
  console.log(`已添加 #${id} ${slug} -> ${domain}（中英词条 + 5 条提示词骨架）。请完善英文释义后运行 pnpm validate && pnpm audit:demos。`);
}

main();
