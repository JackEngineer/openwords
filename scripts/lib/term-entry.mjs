import fs from 'node:fs';
import path from 'node:path';

export const CJK_RE = /[\u4e00-\u9fa5]/;

export const COMPOSABLE_ENGINES = new Set(['mental-model', 'bias-lens', 'cmf-material', 'art-style', 'story-arc', 'data-chart']);

export const VALID_KINDS = new Set([
  'mechanism',
  'pattern',
  'visual-style',
  'principle',
  'verification',
]);

export function slugify(en) {
  return String(en)
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/['’]/g, '')
    .replace(/pass\^k/g, 'pass-caret-k')
    .replace(/&/g, ' and ')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

/** 从类似 "思维模型与决策框架 (mental-models)" 的下拉值提取括弧内枚举 ID */
export function extractParenId(raw) {
  const s = String(raw ?? '').trim();
  const match = s.match(/\(([a-z0-9-]+)\)\s*$/i);
  return match ? match[1].toLowerCase() : s.toLowerCase();
}

export function stripCodeFence(raw) {
  const s = String(raw ?? '').trim();
  const match = s.match(/^```(?:json)?\s*([\s\S]*?)\s*```$/i);
  return match ? match[1].trim() : s;
}

/**
 * 解析 GitHub Issue Form 生成的 Markdown 正文。
 * 映射规则与 .github/ISSUE_TEMPLATE/new-term.yml 中的 label 严格对齐。
 */
export function parseIssueBody(body) {
  const sections = {};
  const re = /^###\s+(.+?)\s*$/gm;
  const matches = [];
  let m;
  while ((m = re.exec(String(body ?? ''))) !== null) {
    matches.push({ heading: m[1].trim(), end: re.lastIndex, start: m.index });
  }
  for (let i = 0; i < matches.length; i++) {
    const start = matches[i].end;
    const end = i + 1 < matches.length ? matches[i + 1].start : body.length;
    const val = body.slice(start, end).trim();
    sections[matches[i].heading] = val === '_No response_' ? '' : val;
  }

  const pick = (...labels) => {
    for (const label of labels) {
      if (sections[label]) return sections[label];
    }
    return '';
  };

  const en = pick('英文术语', 'English term');
  const zh = pick('中文译名', 'Translation (optional)') || en;
  const domain = extractParenId(pick('所属领域', 'Domain'));
  const kind = extractParenId(pick('概念类型', 'Type')) || 'pattern';
  const tagsRaw = pick('标签（逗号分隔，可选）', 'Tags');
  const summary = pick('通俗解释', 'Plain explanation');
  const promptExample = pick('AI 提问用法示例', 'AI prompt example');
  const sourceUrl = pick('参考链接（可选）', 'Reference URL (optional)');
  const jsonSnippetRaw = stripCodeFence(
    pick('通过网页贡献构造器生成的 JSON（可选）', 'JSON snippet'),
  );

  let jsonSnippet = null;
  if (jsonSnippetRaw) {
    try {
      const parsed = JSON.parse(jsonSnippetRaw);
      if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
        jsonSnippet = parsed;
      }
    } catch {
      // 忽略无效可选 JSON 片段，继续使用结构化表单字段
    }
  }

  const tags = tagsRaw
    ? tagsRaw
        .split(/[,，、]/)
        .map((s) => s.trim())
        .filter(Boolean)
        .slice(0, 6)
    : [];

  return {
    en,
    zh,
    domain,
    kind: VALID_KINDS.has(kind) ? kind : 'pattern',
    tags,
    summary,
    promptExample,
    sourceUrl: /^https?:\/\/\S+$/.test(sourceUrl) ? sourceUrl : '',
    jsonSnippet,
  };
}

export function buildDefaultDemo(engine, slug, labelZh, labelEn, isEn) {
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
  if (engine === 'art-style') {
    return {
      engine: 'art-style',
      variant: slug,
      medium: 'line',
      labels: isEn ? ['Outline', 'Stroke', 'Framing'] : ['轮廓', '笔触', '构图'],
      palette: ['#1D4ED8', '#0F172A'],
      strokeSpec: '3px · Clean Ink',
      metric: isEn ? 'Art direction' : '画风特征',
    };
  }
  if (engine === 'story-arc') {
    return {
      engine: 'story-arc',
      variant: slug,
      pattern: 'arc',
      beats: isEn ? ['Setup', 'Build', 'Turn', 'Payoff'] : ['铺垫', '推进', '转折', '收束'],
      turningPoint: isEn ? 'Key turn' : '核心转折',
      metric: isEn ? 'Narrative arc' : '叙事结构',
    };
  }
  if (engine === 'data-chart') {
    return {
      engine: 'data-chart',
      variant: slug,
      chartType: 'waterfall',
      labels: isEn ? ['Base', 'Delta', 'Total'] : ['基线', '变化', '汇总'],
      palette: ['#0369A1', '#0EA5E9'],
      annotation: isEn ? 'Breakdown' : '结构拆解',
      metric: isEn ? 'Data insight' : '统计洞见',
    };
  }
  return {
    engine: 'mental-model',
    variant: slug,
    shape: 'tree',
    nodes: isEn
      ? ['Premise', 'Split', String(labelEn || 'Core').slice(0, 10), 'Outcome']
      : ['前提', '拆解', String(labelZh || '核心').slice(0, 6), '结论'],
    formula: isEn ? 'Input -> Check -> Output' : '输入 → 验证 → 输出',
    metric: isEn ? 'Structured view' : '结构化图解',
  };
}

export function hasCjkDeep(value) {
  if (typeof value === 'string') return CJK_RE.test(value);
  if (Array.isArray(value)) return value.some(hasCjkDeep);
  if (value && typeof value === 'object') return Object.values(value).some(hasCjkDeep);
  return false;
}

export function scanCatalogState(dataDir) {
  const domains = JSON.parse(fs.readFileSync(path.join(dataDir, 'domains.json'), 'utf8'));
  const termsDir = path.join(dataDir, 'terms');
  const promptsDir = path.join(dataDir, 'prompts');

  let maxId = 0;
  let maxPromptNum = 0;
  const slugLocations = new Map();

  for (const d of domains) {
    const tList = JSON.parse(fs.readFileSync(path.join(termsDir, `${d.id}.json`), 'utf8'));
    for (const t of tList) {
      if (t.id > maxId) maxId = t.id;
      slugLocations.set(t.slug, { domain: d.id, id: t.id });
    }
    const pPath = path.join(promptsDir, `${d.id}.json`);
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

  return { domains, maxId, maxPromptNum, slugLocations };
}

export function buildFallbackPrompts(en, zh, maxPromptNum) {
  const scenarios = ['快速诊断', '方案设计', '评审排雷', '重构优化', '教学拆解'];
  return scenarios.map((scenario, idx) => ({
    id: `P${String(maxPromptNum + idx + 1).padStart(4, '0')}`,
    seq: idx + 1,
    scenario: `${zh} · ${scenario}`,
    prompt: `请基于 ${en}（${zh}）完成「${scenario}」：[粘贴你的场景背景与约束]，给出结构化结论与可执行清单。`,
  }));
}

export function alignEnDemo(demoZh, slug, en) {
  if (!demoZh || typeof demoZh !== 'object') {
    return buildDefaultDemo('mental-model', slug, en, en, true);
  }
  const safeWord = String(en || 'Core').split(/\s+/)[0].slice(0, 10) || 'Core';
  if (demoZh.engine === 'bias-lens') {
    const cuePool = ['Claim', 'Counter', 'Base rate', 'Context'];
    const count = Math.max(2, Math.min(4, Array.isArray(demoZh.cues) ? demoZh.cues.length : 3));
    return {
      engine: 'bias-lens',
      variant: slug,
      pattern: demoZh.pattern ?? 'distortion',
      claimLabel: 'Biased leap',
      rebutLabel: 'Evidence check',
      cues: cuePool.slice(0, count),
      metric: 'Bias guard',
    };
  }
  if (demoZh.engine === 'cmf-material') {
    const labelPool = ['Grain', 'Edge', 'Sheen', 'Tone'];
    const count = Math.max(2, Math.min(4, Array.isArray(demoZh.labels) ? demoZh.labels.length : 3));
    return {
      engine: 'cmf-material',
      variant: slug,
      category: demoZh.category ?? 'metal',
      labels: labelPool.slice(0, count),
      palette: Array.isArray(demoZh.palette) && demoZh.palette.length === 2
        ? demoZh.palette
        : ['#CBD5E1', '#475569'],
      finishSpec: String(demoZh.finishSpec ?? 'Ra 0.4μm').replace(/[\u4e00-\u9fa5]+/g, 'Spec'),
      metric: 'Surface finish',
    };
  }
  if (demoZh.engine === 'art-style') {
    const labelPool = ['Outline', 'Texture', 'Contrast', 'Depth'];
    const count = Math.max(2, Math.min(4, Array.isArray(demoZh.labels) ? demoZh.labels.length : 3));
    return {
      engine: 'art-style',
      variant: slug,
      medium: demoZh.medium ?? 'line',
      labels: labelPool.slice(0, count),
      palette: Array.isArray(demoZh.palette) && demoZh.palette.length === 2
        ? demoZh.palette
        : ['#1D4ED8', '#0F172A'],
      strokeSpec: String(demoZh.strokeSpec ?? 'Clean Ink').replace(/[\u4e00-\u9fa5]+/g, 'Style'),
      metric: 'Art direction',
    };
  }
  if (demoZh.engine === 'story-arc') {
    const beatPool = ['Setup', 'Build', 'Turn', 'Climax', 'Payoff'];
    const count = Math.max(2, Math.min(5, Array.isArray(demoZh.beats) ? demoZh.beats.length : 4));
    return {
      engine: 'story-arc',
      variant: slug,
      pattern: demoZh.pattern ?? 'arc',
      beats: beatPool.slice(0, count),
      turningPoint: 'Key turn',
      metric: 'Narrative arc',
    };
  }
  if (demoZh.engine === 'data-chart') {
    const labelPool = ['Base', 'Group A', 'Group B', 'Total'];
    const count = Math.max(2, Math.min(4, Array.isArray(demoZh.labels) ? demoZh.labels.length : 3));
    return {
      engine: 'data-chart',
      variant: slug,
      chartType: demoZh.chartType ?? 'waterfall',
      labels: labelPool.slice(0, count),
      palette: Array.isArray(demoZh.palette) && demoZh.palette.length === 2
        ? demoZh.palette
        : ['#0369A1', '#0EA5E9'],
      annotation: 'Statistical view',
      metric: 'Data insight',
    };
  }
  const nodePool = ['Premise', safeWord, 'Check', 'Outcome', 'Loop'];
  const count = Math.max(2, Math.min(5, Array.isArray(demoZh.nodes) ? demoZh.nodes.length : 4));
  return {
    engine: 'mental-model',
    variant: slug,
    shape: demoZh.shape ?? 'tree',
    nodes: nodePool.slice(0, count),
    formula: 'Input -> Check -> Output',
    metric: 'Structured view',
  };
}

export function buildFallbackEnEntry(en, domain, kind, engine, slug, zh, demoZh = null) {
  return {
    summary: `Core mechanism and practical usage of ${en}.`,
    promptExample: `Apply ${en} to analyze this problem and recommend concrete next steps.`,
    tags: [domain, kind],
    demo: demoZh
      ? alignEnDemo(demoZh, slug, en)
      : buildDefaultDemo(engine, slug, zh, en, true),
  };
}

export function writeTermEntry(dataDir, { domain, slug, termZh, termEn, prompts }) {
  const zhFile = path.join(dataDir, 'terms', `${domain}.json`);
  const enFile = path.join(dataDir, 'terms-en', `${domain}.json`);
  const prFile = path.join(dataDir, 'prompts', `${domain}.json`);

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
}
