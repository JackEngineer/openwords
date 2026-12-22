import fs from 'node:fs';
import path from 'node:path';
import { TERM_BLUEPRINTS } from './term-blueprints.mjs';

const RAW_SHEET_PATH =
  process.argv[2] ??
  '/Users/liwangyang/.gemini/antigravity/brain/2a930b6e-d007-4776-a0dc-0e8f9d406daa/scratch/sheet_raw.json';

const DATA_DIR = path.resolve(process.cwd(), 'data');
const TERMS_DIR = path.join(DATA_DIR, 'terms');

const DOMAIN_META = [
  {
    id: 'game-feel',
    nameZh: '游戏开发与手感',
    nameEn: 'Game Feel & Mechanics',
    accent: '#C84B31',
    descriptionZh: '消除游戏与强交互产品「能跑但不好玩、手感发粘」的通病。',
    descriptionEn: 'Eliminate sluggish controls and flat feedback in interactive experiences.',
    expectedCount: 40,
  },
  {
    id: 'software-engineering',
    nameZh: '软件工程与分布式系统',
    nameEn: 'Software & Distributed Systems',
    accent: '#2B4C7E',
    descriptionZh: '消除并发死锁、假测试与脆弱架构，把约束左移到编译与测试期。',
    descriptionEn: 'Prevent race conditions, vacuous tests, and brittle architecture by shifting checks left.',
    expectedCount: 35,
  },
  {
    id: 'ai-agent',
    nameZh: 'AI 与 Agent 工程',
    nameEn: 'AI & Agent Engineering',
    accent: '#0E7490',
    descriptionZh: '提升上下文工程、检索、评测、护栏与多 Agent 编排的工业级可靠性。',
    descriptionEn: 'Improve reliability across context engineering, RAG, evals, guardrails, and orchestration.',
    expectedCount: 24,
  },
  {
    id: 'ui-ux',
    nameZh: 'UI/UX 与交互',
    nameEn: 'UI/UX & Interaction',
    accent: '#2D6A4F',
    descriptionZh: '降低感知延迟与认知负荷，补齐状态容错、无障碍与顺滑微交互。',
    descriptionEn: 'Reduce perceived latency and cognitive load with resilient, accessible interactions.',
    expectedCount: 21,
  },
  {
    id: 'visual-design',
    nameZh: '前端与视觉设计',
    nameEn: 'Frontend & Visual Design',
    accent: '#9A3412',
    descriptionZh: '告别模板味，精准召唤版式网格、材质肌理与克制动效。',
    descriptionEn: 'Replace generic templates with grid typography, texture, and purposeful motion.',
    expectedCount: 17,
  },
  {
    id: 'graphics-cinema',
    nameZh: '图形渲染与影视摄影',
    nameEn: 'Graphics & Cinematography',
    accent: '#6D28D9',
    descriptionZh: '用光学物理与电影剪辑语言精准控制 3D 渲染、景深与视频节奏。',
    descriptionEn: 'Direct 3D lighting, lens optics, and editing rhythm with precise film terminology.',
    expectedCount: 16,
  },
  {
    id: 'content-growth',
    nameZh: '内容创作与增长营销',
    nameEn: 'Content & Growth',
    accent: '#B45309',
    descriptionZh: '精准控制脚本钩子、留存叙事、转化漏斗与 AI 搜索引用。',
    descriptionEn: 'Shape hooks, narrative retention, conversion funnels, and AI search citations.',
    expectedCount: 15,
  },
  {
    id: 'product-docs',
    nameZh: '产品设计与文档规范',
    nameEn: 'Product & Documentation',
    accent: '#3F6212',
    descriptionZh: '提升产品沉淀价值、新手引导效率与模块化技术文档可读性。',
    descriptionEn: 'Build lasting product value, faster onboarding, and modular documentation.',
    expectedCount: 9,
  },
  {
    id: 'audio-design',
    nameZh: '音频与声音设计',
    nameEn: 'Audio & Sound Design',
    accent: '#0F766E',
    descriptionZh: '通过空间音频、遮挡、闪避与动态配乐补齐听觉沉浸感。',
    descriptionEn: 'Add spatial depth, occlusion, ducking, and adaptive music for audio clarity.',
    expectedCount: 7,
  },
];

const DOMAIN_ZH_TO_ID = new Map(DOMAIN_META.map((d) => [d.nameZh, d.id]));

const KIND_META = [
  {
    id: 'mechanism',
    nameZh: '交互与物理机制',
    nameEn: 'Mechanism',
    descriptionZh: '直接改变输入响应、物理反馈、信号流或运行行为的具体机制。',
    descriptionEn: 'Concrete mechanisms controlling input, physics, signals, or runtime behavior.',
  },
  {
    id: 'pattern',
    nameZh: '架构与工程模式',
    nameEn: 'Pattern',
    descriptionZh: '可复用的系统结构、流程编排、内容框架与状态组织方式。',
    descriptionEn: 'Reusable structural patterns for systems, workflows, content, and state.',
  },
  {
    id: 'visual-style',
    nameZh: '视觉、光学与剪辑',
    nameEn: 'Visual & Edit',
    descriptionZh: '决定构图、光影、材质、版式肌理或声画转场的表现手法。',
    descriptionEn: 'Techniques for layout, lighting, shaders, textures, and editorial cuts.',
  },
  {
    id: 'principle',
    nameZh: '法则、心理与叙事',
    nameEn: 'Principle',
    descriptionZh: '指导取舍决策的设计原则、认知规律与叙事心理学方法。',
    descriptionEn: 'Laws, cognitive principles, and narrative rules that guide tradeoffs.',
  },
  {
    id: 'verification',
    nameZh: '测试、评测与护栏',
    nameEn: 'Verification',
    descriptionZh: '用于验证正确性、量化质量与拦截风险的测试与安全手段。',
    descriptionEn: 'Testing methods, evals, metrics, and guardrails that prove correctness.',
  },
];

function extractUrl(cell) {
  const s = String(cell ?? '').trim();
  const mdMatch = s.match(/\[[^\]]*\]\((https?:\/\/[^)]+)\)/);
  if (mdMatch) return mdMatch[1].trim();
  if (/^https?:\/\//.test(s)) return s;
  throw new Error(`无法提取有效 URL: ${s}`);
}

function parseIntLoose(cell) {
  const cleaned = String(cell ?? '').replace(/,/g, '').trim();
  const n = Number.parseInt(cleaned, 10);
  if (!Number.isFinite(n)) {
    throw new Error(`无法解析数字: ${cell}`);
  }
  return n;
}

function slugify(en) {
  return en
    .toLowerCase()
    .replace(/['’]/g, '')
    .replace(/pass\^k/g, 'pass-caret-k')
    .replace(/&/g, ' and ')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function parseSections(rawText) {
  const sections = {};
  const re = /^--- (.+?) ---$/gm;
  const headers = [];
  let match;
  while ((match = re.exec(rawText)) !== null) {
    headers.push({ name: match[1].trim(), idx: match.index, end: re.lastIndex });
  }
  for (let i = 0; i < headers.length; i++) {
    const start = headers[i].end;
    const end = i + 1 < headers.length ? headers[i + 1].idx : rawText.length;
    sections[headers[i].name] = JSON.parse(rawText.slice(start, end).trim());
  }
  return sections;
}

function main() {
  if (!fs.existsSync(RAW_SHEET_PATH)) {
    throw new Error(`找不到原始导表文件: ${RAW_SHEET_PATH}`);
  }
  const rawText = fs.readFileSync(RAW_SHEET_PATH, 'utf8');
  const sections = parseSections(rawText);

  const termRows = sections['术语总表'];
  const sourceRows = sections['来源帖汇总'];
  if (!Array.isArray(termRows) || !Array.isArray(sourceRows)) {
    throw new Error('导表缺少「术语总表」或「来源帖汇总」工作表');
  }

  fs.mkdirSync(TERMS_DIR, { recursive: true });

  // 1. 导出 domains.json 与 kinds.json
  fs.writeFileSync(
    path.join(DATA_DIR, 'domains.json'),
    JSON.stringify(DOMAIN_META, null, 2) + '\n',
    'utf8',
  );
  fs.writeFileSync(
    path.join(DATA_DIR, 'kinds.json'),
    JSON.stringify(KIND_META, null, 2) + '\n',
    'utf8',
  );

  // 2. 导出 sources.json
  const sources = sourceRows.slice(1).map((r) => {
    const [id, author, topic, termCount, publishedAt, likes, views, summary, url] = r;
    return {
      id: parseIntLoose(id),
      author: String(author).trim(),
      topic: String(topic).trim(),
      termCount: parseIntLoose(termCount),
      publishedAt: String(publishedAt).trim(),
      likes: parseIntLoose(likes),
      views: parseIntLoose(views),
      summary: String(summary).trim(),
      url: extractUrl(url),
    };
  });
  fs.writeFileSync(
    path.join(DATA_DIR, 'sources.json'),
    JSON.stringify(sources, null, 2) + '\n',
    'utf8',
  );

  // 3. 解析并按领域分组导出 184 条术语
  const buckets = new Map(DOMAIN_META.map((d) => [d.id, []]));
  const seenSlugs = new Set();

  for (const r of termRows.slice(1)) {
    const [idRaw, enRaw, zhRaw, domainZhRaw, summaryRaw, promptRaw, mentionsRaw, authorsRaw, urlRaw] = r;
    const id = parseIntLoose(idRaw);
    const en = String(enRaw).trim();
    const zh = String(zhRaw).trim();
    const domainId = DOMAIN_ZH_TO_ID.get(String(domainZhRaw).trim());
    if (!domainId) {
      throw new Error(`未知领域名称: ${domainZhRaw} (id=${id})`);
    }
    const blueprint = TERM_BLUEPRINTS[id];
    if (!blueprint) {
      throw new Error(`term-blueprints.mjs 缺少编号 ${id} (${en}) 的剧本配置`);
    }
    const slug = slugify(en);
    if (!slug || seenSlugs.has(slug)) {
      throw new Error(`slug 异常或重复: ${slug} (id=${id}, en=${en})`);
    }
    seenSlugs.add(slug);

    const authors = String(authorsRaw)
      .split('/')
      .map((a) => a.trim())
      .filter(Boolean);

    const term = {
      id,
      slug,
      en,
      zh,
      domain: domainId,
      kind: blueprint.kind,
      summary: String(summaryRaw).trim(),
      promptExample: String(promptRaw).trim(),
      mentions: parseIntLoose(mentionsRaw),
      authors,
      sourceUrl: extractUrl(urlRaw),
      tags: blueprint.tags,
      demo: blueprint.demo,
    };

    buckets.get(domainId).push(term);
  }

  let total = 0;
  for (const meta of DOMAIN_META) {
    const list = buckets.get(meta.id).sort((a, b) => a.id - b.id);
    total += list.length;
    fs.writeFileSync(
      path.join(TERMS_DIR, `${meta.id}.json`),
      JSON.stringify(list, null, 2) + '\n',
      'utf8',
    );
    console.log(`已写入 data/terms/${meta.id}.json (${list.length} 条)`);
  }

  console.log(`导入完成：${total} 条术语、${DOMAIN_META.length} 个领域、${KIND_META.length} 种类型、${sources.length} 条来源帖。`);
}

main();
