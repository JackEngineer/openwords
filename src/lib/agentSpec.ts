import type { AgentSpec, DemoSpec, KindId, Term } from '@/schema/term';

export interface DemoInsight {
  metric?: string;
  contrast?: {
    avoid: string;
    prefer: string;
  };
  stages: string[];
}

/** 从 13 种判别联合演示规格中提取量化指标、正反对比与阶段节点 */
export function extractDemoInsight(demo: DemoSpec): DemoInsight {
  switch (demo.engine) {
    case 'custom':
      return {
        stages: [demo.caption],
      };
    case 'motion-physics':
      return {
        metric: demo.metric,
        contrast: {
          avoid: demo.beforeLabel,
          prefer: demo.afterLabel,
        },
        stages: demo.labels,
      };
    case 'game-loop':
      return {
        metric: demo.metric,
        stages: demo.nodes,
      };
    case 'spatial-stage':
      return {
        metric: demo.metric,
        stages: [...demo.labels, demo.focusNote],
      };
    case 'ui-compare':
      return {
        metric: demo.metric,
        contrast: {
          avoid: `${demo.beforeTitle}: ${demo.beforeDetail}`,
          prefer: `${demo.afterTitle}: ${demo.afterDetail}`,
        },
        stages: [demo.beforeTitle, demo.afterTitle],
      };
    case 'visual-shader':
      return {
        metric: demo.metric,
        stages: demo.labels,
      };
    case 'timeline-tracks':
      return {
        metric: demo.metric,
        stages: [...demo.tracks, demo.marker],
      };
    case 'network-flow':
      return {
        metric: demo.metric,
        stages: [...demo.nodes, demo.edgeLabel],
      };
    case 'state-guard':
      return {
        contrast: {
          avoid: demo.blockedLabel,
          prefer: demo.safeLabel,
        },
        stages: [demo.inputLabel, demo.gateLabel],
      };
    case 'test-probe':
      return {
        metric: demo.metric,
        contrast: {
          avoid: demo.badLabel,
          prefer: demo.goodLabel,
        },
        stages: demo.stages,
      };
    case 'context-window':
      return {
        metric: demo.metric,
        stages: demo.slots,
      };
    case 'audio-wave':
      return {
        metric: demo.metric,
        stages: [...demo.channels, demo.note],
      };
    case 'narrative-funnel':
      return {
        metric: demo.metric,
        stages: demo.steps,
      };
    case 'mental-model':
      return {
        metric: demo.metric,
        stages: [...demo.nodes, demo.formula],
      };
    case 'bias-lens':
      return {
        metric: demo.metric,
        contrast: {
          avoid: demo.claimLabel,
          prefer: demo.rebutLabel,
        },
        stages: demo.cues,
      };
    case 'cmf-material':
      return {
        metric: demo.metric,
        stages: [...demo.labels, demo.finishSpec],
      };
    case 'art-style':
      return {
        metric: demo.metric,
        stages: [...demo.labels, demo.strokeSpec],
      };
    case 'story-arc':
      return {
        metric: demo.metric,
        stages: [...demo.beats, demo.turningPoint],
      };
    case 'data-chart':
      return {
        metric: demo.metric,
        stages: [...demo.labels, demo.annotation],
      };
  }
}

const CHECK_TEMPLATE: Record<KindId, { zh: (term: Term, insight: DemoInsight) => string; en: (term: Term, insight: DemoInsight) => string }> = {
  mechanism: {
    zh: (t, i) =>
      i.metric
        ? `验证关键参数或窗口已对齐「${i.metric}」，并在边界输入下实测 ${t.en} 生效。`
        : `在真实交互或运行路径中实测触发 ${t.en}，确认边界条件不会回退为旧行为。`,
    en: (t, i) =>
      i.metric
        ? `Verify key thresholds match "${i.metric}" and confirm ${t.en} activates under boundary inputs.`
        : `Exercise the real interaction or runtime path and confirm ${t.en} activates on edge cases.`,
  },
  pattern: {
    zh: (t, i) =>
      i.contrast
        ? `对照 diff 确认已消除「${i.contrast.avoid}」，并落地「${i.contrast.prefer}」。`
        : `检查模块边界与状态流转是否符合 ${t.en}，无平行状态或临时补丁。`,
    en: (t, i) =>
      i.contrast
        ? `Check the diff removes "${i.contrast.avoid}" and implements "${i.contrast.prefer}".`
        : `Verify module boundaries and state flow follow ${t.en} with no duplicate state.`,
  },
  'visual-style': {
    zh: (t, i) =>
      i.metric
        ? `在明暗双主题或目标分辨率下复核视觉层级，确认指标满足「${i.metric}」。`
        : `在目标视口下目视核对 ${t.en} 的对比度、层次与留白，确认无粗糙模板感。`,
    en: (t, i) =>
      i.metric
        ? `Inspect both themes or target viewports and confirm "${i.metric}" holds.`
        : `Inspect contrast, hierarchy, and spacing at target viewports to confirm ${t.en} reads cleanly.`,
  },
  principle: {
    zh: (t, i) =>
      i.contrast
        ? `自检设计取舍：避免「${i.contrast.avoid}」，优先达成「${i.contrast.prefer}」。`
        : `复盘最终方案，指出至少一处体现 ${t.en} 的具体取舍或可观测证据。`,
    en: (t, i) =>
      i.contrast
        ? `Review tradeoffs: confirm "${i.contrast.avoid}" is avoided in favor of "${i.contrast.prefer}".`
        : `Point to at least one concrete design tradeoff or observable check enforcing ${t.en}.`,
  },
  verification: {
    zh: (t, i) =>
      i.contrast
        ? `构造反例验证检查会拦住「${i.contrast.avoid}」，且正常路径满足「${i.contrast.prefer}」。`
        : `为 ${t.en} 编写会因真实缺陷而失败的断言或检查，并确认在修复前红、修复后绿。`,
    en: (t, i) =>
      i.contrast
        ? `Prove the check rejects "${i.contrast.avoid}" and passes on "${i.contrast.prefer}".`
        : `Add a check for ${t.en} that fails on a real defect and passes only after the fix.`,
  },
};

function dedupeStrings(items: string[], max: number): string[] {
  const seen = new Set<string>();
  const out: string[] = [];
  for (const raw of items) {
    const clean = raw.trim();
    if (!clean) continue;
    const key = clean.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(clean);
    if (out.length >= max) break;
  }
  return out;
}

/** 根据权威词条与演示规格派生面向 AI Agent 的可执行规约 */
export function deriveAgentSpec(term: Term, locale: 'zh' | 'en'): AgentSpec {
  const insight = extractDemoInsight(term.demo);
  const triggers = dedupeStrings(
    [
      ...term.tags,
      ...(insight.contrast ? [insight.contrast.avoid] : []),
      ...(locale === 'zh' ? [term.zh, term.en] : [term.en]),
    ],
    5,
  );

  const directiveParts = [term.promptExample.trim()];
  if (insight.contrast) {
    directiveParts.push(
      locale === 'zh'
        ? `避免：${insight.contrast.avoid}；改为：${insight.contrast.prefer}。`
        : `Avoid: ${insight.contrast.avoid}. Prefer: ${insight.contrast.prefer}.`,
    );
  }
  if (insight.metric) {
    directiveParts.push(
      locale === 'zh' ? `参考基准：${insight.metric}。` : `Target benchmark: ${insight.metric}.`,
    );
  }

  return {
    triggers,
    directive: directiveParts.join(' '),
    check: CHECK_TEMPLATE[term.kind][locale](term, insight),
    ...(insight.metric ? { metric: insight.metric } : {}),
    ...(insight.contrast ? { contrast: insight.contrast } : {}),
  };
}

/** 生成单条词条可直接粘贴进 AGENTS.md 或聊天框的精简规则块 */
export function formatTermAgentRule(term: Term, locale: 'zh' | 'en'): string {
  const spec = deriveAgentSpec(term, locale);
  if (locale === 'zh') {
    const lines = [
      `### ${term.zh} (${term.en})`,
      `- 触发：${spec.triggers.slice(0, 3).join('、')}`,
      `- 指令：${spec.directive}`,
      `- 验收：${spec.check}`,
    ];
    return lines.join('\n');
  }
  const lines = [
    `### ${term.en}`,
    `- Trigger: ${spec.triggers.slice(0, 3).join(', ')}`,
    `- Directive: ${spec.directive}`,
    `- Check: ${spec.check}`,
  ];
  return lines.join('\n');
}
