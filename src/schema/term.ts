import { z } from 'zod';

/** 9 大专业领域标识 */
export const DomainIdSchema = z.enum([
  'game-feel',
  'software-engineering',
  'ai-agent',
  'ui-ux',
  'visual-design',
  'graphics-cinema',
  'content-growth',
  'product-docs',
  'audio-design',
]);

export type DomainId = z.infer<typeof DomainIdSchema>;

/** 5 大概念类型标识 */
export const KindIdSchema = z.enum([
  'mechanism',
  'pattern',
  'visual-style',
  'principle',
  'verification',
]);

export type KindId = z.infer<typeof KindIdSchema>;

/** 26 个核心高频词专属互动实验室标识 */
export const CustomLabIdSchema = z.enum([
  // 游戏手感（7）
  'coyote-time',
  'hitstop',
  'impact-frame',
  'input-buffering',
  'bullet-magnetism',
  'squash-stretch',
  'screen-shake',
  // UI/UX（7）
  'optimistic-ui',
  'safe-triangle',
  'progressive-disclosure',
  'skeleton-screen',
  'fitts-law',
  'hicks-law',
  'debounce-throttle',
  // 前端视觉（3）
  'nine-patch',
  'glassmorphism',
  'swiss-grid',
  // 软件与分布式（3）
  'linearizability',
  'deadlock-freedom',
  'blue-green-deployment',
  // AI 与 Agent（2）
  'context-rot',
  'hybrid-search',
  // 渲染剪辑与音频（4）
  'fresnel-effect',
  'j-cut-l-cut',
  'sound-occlusion',
  'audio-ducking',
]);

export type CustomLabId = z.infer<typeof CustomLabIdSchema>;

/** 12 个参数化领域动画引擎名称 */
export const ParametricEngineIdSchema = z.enum([
  'motion-physics',
  'game-loop',
  'spatial-stage',
  'ui-compare',
  'visual-shader',
  'timeline-tracks',
  'network-flow',
  'state-guard',
  'test-probe',
  'context-window',
  'audio-wave',
  'narrative-funnel',
]);

export type ParametricEngineId = z.infer<typeof ParametricEngineIdSchema>;

/** 判别联合：术语动画演示规格 */
export const DemoSpecSchema = z.discriminatedUnion('engine', [
  z.object({
    engine: z.literal('custom'),
    labId: CustomLabIdSchema,
    caption: z.string().min(1),
  }),
  z.object({
    engine: z.literal('motion-physics'),
    variant: z.enum([
      'trajectory',
      'compensation',
      'hit-confirm',
      'momentum',
      'weight-transfer',
      'correction',
      'drift',
      'active-ragdoll',
      'cancel',
      'wavedash',
      'whiff',
      'strafe',
      'counter-strafe',
    ]),
    labels: z.array(z.string().min(1)).min(2).max(5),
    metric: z.string().min(1),
    beforeLabel: z.string().min(1),
    afterLabel: z.string().min(1),
  }),
  z.object({
    engine: z.literal('game-loop'),
    variant: z.enum([
      'cycle',
      'emergent',
      'pacing-40s',
      'juice',
      'reward-curve',
      'loot-tiers',
      'pity',
      'sink',
      'weight',
      'rubber-band',
      'shield',
      'director',
      'quest',
    ]),
    nodes: z.array(z.string().min(1)).min(2).max(6),
    metric: z.string().min(1),
    highlightIndex: z.number().int().min(0).max(5),
  }),
  z.object({
    engine: z.literal('spatial-stage'),
    variant: z.enum([
      'silhouette',
      'landmark',
      'sightline',
      'diegetic',
      'tutorial',
      'camera-lead',
      'lod',
      'aerial',
    ]),
    labels: z.array(z.string().min(1)).min(2).max(5),
    metric: z.string().min(1),
    focusNote: z.string().min(1),
  }),
  z.object({
    engine: z.literal('ui-compare'),
    variant: z.enum([
      'latency',
      'degradation',
      'scent',
      'empty',
      'validation',
      'confirm',
      'feedforward',
      'friction',
      'cognitive',
      'hierarchy',
      'recognition',
      'affordance',
      'enhancement',
      'a11y',
      'onboarding',
      'stored-value',
    ]),
    beforeTitle: z.string().min(1),
    afterTitle: z.string().min(1),
    beforeDetail: z.string().min(1),
    afterDetail: z.string().min(1),
    metric: z.string().min(1),
  }),
  z.object({
    engine: z.literal('visual-shader'),
    variant: z.enum([
      'mask-reveal',
      'stagger',
      'chromatic',
      'anisotropic',
      'displace',
      'volumetric',
      'editorial',
      'bauhaus',
      'risograph',
      'duotone',
      'etching',
      'isometric',
      'polish',
      'pbr',
      'gi',
      'ao',
      'sss',
      'tonemap',
      'bokeh',
      'bloom',
      'lut',
      'godrays',
    ]),
    labels: z.array(z.string().min(1)).min(2).max(4),
    metric: z.string().min(1),
    palette: z.tuple([z.string().min(4), z.string().min(4)]),
  }),
  z.object({
    engine: z.literal('timeline-tracks'),
    variant: z.enum([
      'async-ui',
      'match-cut',
      'jump-cut',
      'ab-roll',
      'prediction',
      'rollback',
      'workflow',
      'cold-open',
    ]),
    tracks: z.array(z.string().min(1)).min(2).max(4),
    marker: z.string().min(1),
    metric: z.string().min(1),
  }),
  z.object({
    engine: z.literal('network-flow'),
    variant: z.enum([
      'liveness',
      'local-first',
      'event-source',
      'control-data',
      'io-compute',
      'chaos',
      'observability',
      'idempotency',
      'warm-rollback',
      'shadow-quorum',
      'durable',
      'routing',
      'semantic-cache',
      'prompt-cache',
      'mcp-a2a',
      'planner-exec',
      'query-fanout',
      'single-source',
    ]),
    nodes: z.array(z.string().min(1)).min(2).max(5),
    edgeLabel: z.string().min(1),
    metric: z.string().min(1),
  }),
  z.object({
    engine: z.literal('state-guard'),
    variant: z.enum([
      'flags',
      'plural',
      'impossible-state',
      'parse-boundary',
      'audit',
      'auth',
      'state-machine',
      'redaction',
      'schema-version',
      'guardrail',
      'injection',
      'trifecta',
      'hitl',
      'sandbox',
      'hierarchy',
    ]),
    inputLabel: z.string().min(1),
    gateLabel: z.string().min(1),
    safeLabel: z.string().min(1),
    blockedLabel: z.string().min(1),
  }),
  z.object({
    engine: z.literal('test-probe'),
    variant: z.enum([
      'vacuous',
      'shift-left',
      'bit-identical',
      'oracle',
      'hill-climb',
      'golden',
      'tautological',
      'property',
      'mutation',
      'characterization',
      'metamorphic',
      'hermetic',
      'eval-driven',
      'llm-judge',
      'pass-k',
      'ttft',
      'reward-hack',
    ]),
    stages: z.array(z.string().min(1)).min(2).max(5),
    goodLabel: z.string().min(1),
    badLabel: z.string().min(1),
    metric: z.string().min(1),
  }),
  z.object({
    engine: z.literal('context-window'),
    variant: z.enum([
      'context-eng',
      'harness',
      'compaction',
      'structured',
      'contextual-rag',
      'llms-txt',
      'schema-markup',
      'citation',
    ]),
    slots: z.array(z.string().min(1)).min(3).max(6),
    highlightSlot: z.number().int().min(0).max(5),
    metric: z.string().min(1),
  }),
  z.object({
    engine: z.literal('audio-wave'),
    variant: z.enum([
      'prioritize',
      'hrtf',
      'reverb',
      'variation',
      'adaptive',
    ]),
    channels: z.array(z.string().min(1)).min(2).max(5),
    metric: z.string().min(1),
    note: z.string().min(1),
  }),
  z.object({
    engine: z.literal('narrative-funnel'),
    variant: z.enum([
      'curiosity',
      'open-loop',
      'but-therefore',
      're-hook',
      'pillars',
      'icp',
      'funnel',
      'lead-magnet',
      'swipe',
      'info-gain',
      'inverted-pyramid',
      'task-analysis',
      'minimalism',
      'topic-authoring',
      'ste',
    ]),
    steps: z.array(z.string().min(1)).min(2).max(5),
    metric: z.string().min(1),
    shape: z.enum(['curve', 'funnel', 'pyramid', 'loop', 'matrix']),
  }),
]);

export type DemoSpec = z.infer<typeof DemoSpecSchema>;

/** 领域元数据模型 */
export const DomainSchema = z.object({
  id: DomainIdSchema,
  nameZh: z.string().min(1),
  nameEn: z.string().min(1),
  accent: z.string().regex(/^#[0-9A-Fa-f]{6}$/),
  descriptionZh: z.string().min(1),
  descriptionEn: z.string().min(1),
  expectedCount: z.number().int().positive(),
});

export type Domain = z.infer<typeof DomainSchema>;

/** 概念类型元数据模型 */
export const KindSchema = z.object({
  id: KindIdSchema,
  nameZh: z.string().min(1),
  nameEn: z.string().min(1),
  descriptionZh: z.string().min(1),
  descriptionEn: z.string().min(1),
});

export type Kind = z.infer<typeof KindSchema>;

/** 单个专业术语模型 */
export const TermSchema = z.object({
  id: z.number().int().positive(),
  slug: z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
  en: z.string().min(1),
  zh: z.string().min(1),
  domain: DomainIdSchema,
  kind: KindIdSchema,
  summary: z.string().min(1),
  promptExample: z.string().min(1),
  mentions: z.number().int().positive().optional(),
  authors: z.array(z.string().min(1)).optional(),
  sourceUrl: z.string().url().optional(),
  tags: z.array(z.string().min(1)).min(1).max(6),
  demo: DemoSpecSchema,
});

export type Term = z.infer<typeof TermSchema>;

/** 英文词条覆盖包（按 slug 映射，严禁包含汉字） */
export const TermEnTranslationSchema = z.object({
  summary: z.string().min(1),
  promptExample: z.string().min(1),
  tags: z.array(z.string().min(1)).min(1).max(6),
  demo: DemoSpecSchema,
});

export type TermEnTranslation = z.infer<typeof TermEnTranslationSchema>;
