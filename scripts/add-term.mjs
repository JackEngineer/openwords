import fs from 'node:fs';
import path from 'node:path';

/**
 * 一键新增词条 CLI：自动查重 slug、分配 max(id)+1，并同步写入中英文分片与 5 场景提示词骨架。
 * 用法：
 *   pnpm add:term --en "Second brain" --zh "第二大脑" --domain mental-models --kind pattern \
 *     --engine mental-model --summary "一句话解释" --prompt "AI 提问示例" [--url "https://..."] [--tags "知识管理,记忆"] [--dry-run]
 */

const DATA_DIR = path.resolve(process.cwd(), 'data');
const TERMS_DIR = path.join(DATA_DIR, 'terms');
const TERMS_EN_DIR = path.join(DATA_DIR, 'terms-en');
const PROMPTS_DIR = path.join(DATA_DIR, 'prompts');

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

function slugify(en) {
  return String(en)
    .toLowerCase()
    .replace(/['’]/g, '')
    .replace(/&/g, ' and ')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function buildDefaultDemo(engine, slug, labelZh, labelEn, isEn) {
  if (engine === 'bias-lens') {
    return {
      engine: 'bias-lens',
      variant: slug,
      pattern: 'distortion',
      claimLabel: isEn ? 'Biased leap' : '直觉误判',
      rebutLabel: isEn ? 'Evidence check' : '证据校准',
      cues: isEn ? ['Claim', 'Counter', 'Base rate'] : ['假设', '反例', '基准'],
      metric: isEn ? 'Bias guard' : '偏误拦截',
    };
  }
  if (engine === 'cmf-material') {
    return {
      engine: 'cmf-material',
      variant: slug,
      category: 'metal',
      labels: isEn ? ['Grain', 'Edge', 'Sheen'] : ['肌理', '倒角', '光泽'],
      palette: ['#CBD5E1', '#475569'],
      finishSpec: 'Ra 0.4μm',
      metric: isEn ? 'Surface finish' : '表面工艺',
    };
  }
  return {
    engine: 'mental-model',
    variant: slug,
    shape: 'tree',
    nodes: isEn ? ['Premise', 'Split', labelEn.slice(0, 10), 'Outcome'] : ['前提', '拆解', labelZh.slice(0, 6), '结论'],
    formula: isEn ? 'Input -> Check -> Output' : '输入 → 验证 → 输出',
    metric: isEn ? 'Structured view' : '结构化图解',
  };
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

  if (!en) {
    console.error('缺少必填参数 --en，示例：pnpm add:term --en "Second brain" --zh "第二大脑" --domain mental-models');
    process.exit(1);
  }

  const domains = JSON.parse(fs.readFileSync(path.join(DATA_DIR, 'domains.json'), 'utf8'));
  if (!domains.some((d) => d.id === domain)) {
    console.error(`未知领域 ${domain}，可选：${domains.map((d) => d.id).join(', ')}`);
    process.exit(1);
  }

  const slug = slugify(en);
  let maxId = 0;
  let maxPromptNum = 0;
  for (const d of domains) {
    const tList = JSON.parse(fs.readFileSync(path.join(TERMS_DIR, `${d.id}.json`), 'utf8'));
    for (const t of tList) {
      if (t.id > maxId) maxId = t.id;
      if (t.slug === slug) {
        console.error(`slug 已存在：${slug}（位于 ${d.id}.json，id=${t.id}）`);
        process.exit(1);
      }
    }
    const pPath = path.join(PROMPTS_DIR, `${d.id}.json`);
    if (fs.existsSync(pPath)) {
      const pMap = JSON.parse(fs.readFileSync(pPath, 'utf8'));
      for (const items of Object.values(pMap)) {
        for (const item of items) {
          const n = Number.parseInt(String(item.id).replace(/^P/, ''), 10);
          if (Number.isFinite(n) && n > maxPromptNum) maxPromptNum = n;
        }
      }
    }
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

  const termEn = {
    summary: `Core mechanism and practical usage of ${en}.`,
    promptExample: `Apply ${en} to analyze this problem and recommend concrete next steps.`,
    tags: [domain, kind],
    demo: buildDefaultDemo(engine, slug, zh, en, true),
  };

  const scenarios = ['快速诊断', '方案设计', '评审排雷', '重构优化', '教学拆解'];
  const prompts = scenarios.map((scenario, idx) => ({
    id: `P${String(maxPromptNum + idx + 1).padStart(4, '0')}`,
    seq: idx + 1,
    scenario: `${zh} · ${scenario}`,
    prompt: `请基于 ${en}（${zh}）完成「${scenario}」：[粘贴你的场景背景与约束]，给出结构化结论与可执行清单。`,
  }));

  if (dryRun) {
    console.log(JSON.stringify({ termZh, termEn, prompts }, null, 2));
    return;
  }

  const zhFile = path.join(TERMS_DIR, `${domain}.json`);
  const enFile = path.join(TERMS_EN_DIR, `${domain}.json`);
  const prFile = path.join(PROMPTS_DIR, `${domain}.json`);

  const zhArr = JSON.parse(fs.readFileSync(zhFile, 'utf8'));
  zhArr.push(termZh);
  zhArr.sort((a, b) => a.id - b.id);
  fs.writeFileSync(zhFile, JSON.stringify(zhArr, null, 2) + '\n', 'utf8');

  const enObj = JSON.parse(fs.readFileSync(enFile, 'utf8'));
  enObj[slug] = termEn;
  fs.writeFileSync(enFile, JSON.stringify(enObj, null, 2) + '\n', 'utf8');

  const prObj = JSON.parse(fs.readFileSync(prFile, 'utf8'));
  prObj[slug] = prompts;
  fs.writeFileSync(prFile, JSON.stringify(prObj, null, 2) + '\n', 'utf8');

  console.log(`已添加 #${id} ${slug} -> ${domain}（中英词条 + 5 条提示词骨架）。请完善英文释义后运行 pnpm validate && pnpm audit:demos。`);
}

main();
