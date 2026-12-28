import fs from 'node:fs';
import path from 'node:path';
import { DemoSpecSchema } from '../src/schema/term.ts';

const ROOT = process.cwd();
const DATA_DIR = path.join(ROOT, 'data');
const ENGINES_DIR = path.join(ROOT, 'src/components/demos/engines');
const LABS_DIR = path.join(ROOT, 'src/components/demos/labs');

function readJson(p) {
  return JSON.parse(fs.readFileSync(p, 'utf8'));
}

/** 开放组合轨道引擎：由数据参数直接驱动，不强制注册 variant 枚举 */
const COMPOSABLE_ENGINES = new Set(['mental-model', 'bias-lens', 'cmf-material', 'art-style', 'story-arc', 'data-chart']);

function collectSchemaVariants() {
  const map = new Map();
  for (const opt of DemoSpecSchema.options) {
    const shape = opt.shape;
    const engineLit = shape.engine.value;
    if (engineLit === 'custom' || COMPOSABLE_ENGINES.has(engineLit)) continue;
    const variants = shape.variant?.options ? [...shape.variant.options] : [];
    map.set(engineLit, variants);
  }
  return map;
}

function collectAllTerms() {
  const domains = readJson(path.join(DATA_DIR, 'domains.json'));
  const terms = [];
  const enBySlug = new Map();
  for (const d of domains) {
    const list = readJson(path.join(DATA_DIR, 'terms', `${d.id}.json`));
    const enObj = readJson(path.join(DATA_DIR, 'terms-en', `${d.id}.json`));
    for (const t of list) terms.push(t);
    for (const [slug, val] of Object.entries(enObj)) enBySlug.set(slug, val);
  }
  terms.sort((a, b) => a.id - b.id);
  return { terms, enBySlug };
}

function readAllTsx(dir) {
  return fs
    .readdirSync(dir)
    .filter((f) => f.endsWith('.tsx'))
    .map((f) => ({
      name: f,
      fullPath: path.join(dir, f),
      content: fs.readFileSync(path.join(dir, f), 'utf8'),
    }));
}

function main() {
  const dumpPath = process.argv.includes('--dump')
    ? process.argv[process.argv.indexOf('--dump') + 1]
    : null;
  const strict = process.argv.includes('--strict');

  const schemaVariants = collectSchemaVariants();
  const { terms, enBySlug } = collectAllTerms();
  const engineFiles = readAllTsx(ENGINES_DIR);
  const labFiles = readAllTsx(LABS_DIR);
  const allEngineCode = engineFiles.map((f) => f.content).join('\n');

  const ENGINE_FN_MAP = {
    'motion-physics': 'MotionPhysicsEngine',
    'game-loop': 'GameLoopEngine',
    'spatial-stage': 'SpatialStageEngine',
    'ui-compare': 'UiCompareEngine',
    'visual-shader': 'VisualShaderEngine',
    'timeline-tracks': 'TimelineTracksEngine',
    'network-flow': 'NetworkFlowEngine',
    'state-guard': 'StateGuardEngine',
    'test-probe': 'TestProbeEngine',
    'context-window': 'ContextWindowEngine',
    'audio-wave': 'AudioWaveEngine',
    'narrative-funnel': 'NarrativeFunnelEngine',
    'mental-model': 'MentalModelEngine',
    'bias-lens': 'BiasLensEngine',
    'cmf-material': 'CmfMaterialEngine',
    'art-style': 'ArtStyleEngine',
    'story-arc': 'StoryArcEngine',
    'data-chart': 'DataChartEngine',
  };

  function extractFnBody(fnName) {
    const marker = `export function ${fnName}(`;
    const idx = allEngineCode.indexOf(marker);
    if (idx < 0) return '';
    const nextIdx = allEngineCode.indexOf('\nexport function ', idx + marker.length);
    return nextIdx < 0 ? allEngineCode.slice(idx) : allEngineCode.slice(idx, nextIdx);
  }

  let totalSchemaVariants = 0;
  let unhandledVariants = [];

  for (const [engine, variants] of schemaVariants.entries()) {
    totalSchemaVariants += variants.length;
    const fnScope = extractFnBody(ENGINE_FN_MAP[engine] ?? '');
    for (const v of variants) {
      const needleSingle = `'${v}'`;
      const needleDouble = `"${v}"`;
      const mentioned = fnScope.includes(needleSingle) || fnScope.includes(needleDouble);
      if (!mentioned) {
        unhandledVariants.push(`${engine}:${v}`);
      }
    }
  }

  // 检查 NarrativeFunnel 的 shape 枚举是否都在 NarrativeFunnelEngine 作用域内消费
  const funnelScope = extractFnBody('NarrativeFunnelEngine');
  const shapes = ['curve', 'funnel', 'pyramid', 'loop', 'matrix'];
  const unhandledShapes = shapes.filter(
    (s) => !funnelScope.includes(`'${s}'`) && !funnelScope.includes(`"${s}"`),
  );

  // 检查 SVG defs 内是否存在非 useId 派生的静态或 variant 级碰撞 ID
  const staticSvgIds = [];
  for (const f of [...engineFiles, ...labFiles]) {
    const matches = f.content.matchAll(/<(?:radialGradient|linearGradient|filter|clipPath|mask|pattern)\s+[^>]*id=(?:\{`[^`]*`|["'][^"']+["'])/g);
    for (const m of matches) {
      const snippet = m[0];
      if (!snippet.includes('uid') && !snippet.includes('svgId') && !snippet.includes('gradId') && !snippet.includes('idPrefix')) {
        staticSvgIds.push(`${f.name}: ${snippet}`);
      }
    }
  }

  // 检查中英文 demo 结构与数组长度一致性
  const localeMismatches = [];
  const ARRAY_KEYS = ['labels', 'nodes', 'tracks', 'stages', 'slots', 'channels', 'steps', 'cues', 'beats'];
  for (const t of terms) {
    const en = enBySlug.get(t.slug);
    if (!en) {
      localeMismatches.push(`${t.slug}: missing en entry`);
      continue;
    }
    if (t.demo.engine !== 'custom') {
      if (t.demo.variant !== en.demo.variant) {
        localeMismatches.push(`${t.slug}: variant zh=${t.demo.variant} en=${en.demo.variant}`);
      }
      if ('shape' in t.demo && t.demo.shape !== en.demo.shape) {
        localeMismatches.push(`${t.slug}: shape zh=${t.demo.shape} en=${en.demo.shape}`);
      }
      for (const k of ARRAY_KEYS) {
        if (k in t.demo && Array.isArray(t.demo[k])) {
          if (!Array.isArray(en.demo[k]) || t.demo[k].length !== en.demo[k].length) {
            localeMismatches.push(
              `${t.slug}: ${k}.length zh=${t.demo[k]?.length} en=${en.demo[k]?.length}`,
            );
          }
        }
      }
    }
  }

  // 检查 CustomLabs 在 card 模式下是否具备自动播放钩子（接受 playing 或动画 class）
  const staticCardLabs = [];
  const allLabCode = labFiles.map((f) => f.content).join('\n');
  const fnBlocks = allLabCode.split(/export function /g).slice(1);
  for (const block of fnBlocks) {
    const fnName = block.slice(0, block.indexOf('(')).trim();
    const paramsSig = block.slice(block.indexOf('('), block.indexOf(')') + 1);
    const usesPlaying =
      /\bplaying\b/.test(paramsSig) ||
      block.includes('ow-anim-') ||
      block.includes('ow-lab-');
    if (!usesPlaying) {
      staticCardLabs.push(fnName);
    }
  }

  if (dumpPath) {
    const lines = terms.map((t) => {
      const spec =
        t.demo.engine === 'custom'
          ? `custom:${t.demo.labId} | ${t.demo.caption}`
          : `${t.demo.engine}:${t.demo.variant}${'shape' in t.demo ? `(${t.demo.shape})` : ''} | metric=${t.demo.metric ?? t.demo.gateLabel ?? ''}`;
      return `#${String(t.id).padStart(3, '0')} [${t.domain}] ${t.zh} (${t.en}) -> ${spec}\n    释义: ${t.summary}`;
    });
    fs.mkdirSync(path.dirname(dumpPath), { recursive: true });
    fs.writeFileSync(dumpPath, lines.join('\n'), 'utf8');
  }

  // 检查全部词条的 demo key 唯一性（1 对 1 零复用碰撞）与 Schema 变体零悬空
  const seenDemoKeys = new Map();
  const duplicateDemoKeys = [];
  for (const t of terms) {
    const key =
      t.demo.engine === 'custom'
        ? `custom:${t.demo.labId}`
        : `${t.demo.engine}:${t.demo.variant}`;
    if (seenDemoKeys.has(key)) {
      duplicateDemoKeys.push(`${key} shared by ${seenDemoKeys.get(key)} and ${t.slug}`);
    } else {
      seenDemoKeys.set(key, t.slug);
    }
  }

  const unusedSchemaVariants = [];
  for (const [engine, variants] of schemaVariants.entries()) {
    for (const v of variants) {
      if (!seenDemoKeys.has(`${engine}:${v}`)) {
        unusedSchemaVariants.push(`${engine}:${v}`);
      }
    }
  }

  const report = {
    totalTerms: terms.length,
    uniqueDemoMechanics: seenDemoKeys.size,
    composableEngines: [...COMPOSABLE_ENGINES],
    totalSchemaVariants,
    handledVariants: totalSchemaVariants - unhandledVariants.length,
    unhandledVariantCount: unhandledVariants.length,
    unhandledVariants,
    unhandledShapes,
    duplicateDemoKeys,
    unusedSchemaVariants,
    staticSvgIdCollisions: staticSvgIds,
    staticCardLabsCount: staticCardLabs.length,
    staticCardLabs,
    localeMismatches,
  };

  console.log(JSON.stringify(report, null, 2));

  if (
    strict &&
    (unhandledVariants.length > 0 ||
      unhandledShapes.length > 0 ||
      duplicateDemoKeys.length > 0 ||
      unusedSchemaVariants.length > 0 ||
      staticSvgIds.length > 0 ||
      staticCardLabs.length > 0 ||
      localeMismatches.length > 0)
  ) {
    process.exit(1);
  }
}

main();
