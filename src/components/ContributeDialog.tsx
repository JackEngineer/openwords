import { useEffect, useMemo, useRef, useState } from 'react';
import { AlertCircle, ArrowUpRight, Check, Copy, Terminal, X } from 'lucide-react';
import { DOMAINS, DOMAIN_MAP, KINDS, REPO_URL, TERMS } from '@/data/catalog';
import { attachDialogLightDismissFallback } from '@/lib/dialog';
import { useCopyFeedback } from '@/lib/useCopyFeedback';
import {
  type DomainId,
  type KindId,
  TermSchema,
  type DemoSpec,
  type Term,
} from '@/schema/term';
import { TermDemo } from './demos/registry';

interface ContributeDialogProps {
  open: boolean;
  locale: 'zh' | 'en';
  onClose: () => void;
}

type EngineOption =
  | 'mental-model'
  | 'bias-lens'
  | 'cmf-material'
  | 'art-style'
  | 'story-arc'
  | 'data-chart'
  | 'ui-compare'
  | 'motion-physics'
  | 'game-loop'
  | 'spatial-stage'
  | 'visual-shader'
  | 'timeline-tracks'
  | 'network-flow'
  | 'state-guard'
  | 'test-probe'
  | 'context-window'
  | 'audio-wave'
  | 'narrative-funnel';

const ENGINE_OPTIONS: { id: EngineOption; labelZh: string; labelEn: string; composable?: boolean }[] = [
  { id: 'mental-model', labelZh: '思维模型图解 (mental-model · 免改代码)', labelEn: 'Mental Model (mental-model · zero-code)', composable: true },
  { id: 'bias-lens', labelZh: '偏误双轨校准 (bias-lens · 免改代码)', labelEn: 'Bias Lens (bias-lens · zero-code)', composable: true },
  { id: 'cmf-material', labelZh: '材质与构造样片 (cmf-material · 免改代码)', labelEn: 'CMF Material (cmf-material · zero-code)', composable: true },
  { id: 'art-style', labelZh: '画风与视觉美学 (art-style · 免改代码)', labelEn: 'Art Style (art-style · zero-code)', composable: true },
  { id: 'story-arc', labelZh: '叙事弧线与修辞 (story-arc · 免改代码)', labelEn: 'Story Arc (story-arc · zero-code)', composable: true },
  { id: 'data-chart', labelZh: '数据图表与统计 (data-chart · 免改代码)', labelEn: 'Data Chart (data-chart · zero-code)', composable: true },
  { id: 'ui-compare', labelZh: '改进前后对照 (ui-compare)', labelEn: 'Before/After Compare (ui-compare)' },
  { id: 'motion-physics', labelZh: '运动与物理轨迹 (motion-physics)', labelEn: 'Motion & Physics (motion-physics)' },
  { id: 'game-loop', labelZh: '循环与反馈回路 (game-loop)', labelEn: 'Game Loop (game-loop)' },
  { id: 'spatial-stage', labelZh: '空间与视线舞台 (spatial-stage)', labelEn: 'Spatial Stage (spatial-stage)' },
  { id: 'visual-shader', labelZh: '视觉与色彩画布 (visual-shader)', labelEn: 'Visual Shader (visual-shader)' },
  { id: 'timeline-tracks', labelZh: '多轨时间轴 (timeline-tracks)', labelEn: 'Timeline Tracks (timeline-tracks)' },
  { id: 'network-flow', labelZh: '多节点网络拓扑 (network-flow)', labelEn: 'Network Flow (network-flow)' },
  { id: 'state-guard', labelZh: '状态与边界门禁 (state-guard)', labelEn: 'State Guard (state-guard)' },
  { id: 'test-probe', labelZh: '测试与评测探针 (test-probe)', labelEn: 'Test Probe (test-probe)' },
  { id: 'context-window', labelZh: '上下文槽位 (context-window)', labelEn: 'Context Window (context-window)' },
  { id: 'audio-wave', labelZh: '音频波形与空间 (audio-wave)', labelEn: 'Audio Wave (audio-wave)' },
  { id: 'narrative-funnel', labelZh: '漏斗与叙事曲线 (narrative-funnel)', labelEn: 'Narrative Funnel (narrative-funnel)' },
];

const DEFAULT_SAMPLE = {
  zh: {
    zhName: '零信任边界',
    summary: '每次跨边界调用都必须显式校验身份、权限与载荷结构，不默认信任内网来源。',
    promptExample: '请按零信任边界原则重审所有内部 RPC 接口的鉴权与入参解析。',
  },
  en: {
    zhName: '',
    summary: 'Explicitly verify identity, permissions, and payload shape at every boundary instead of trusting internal callers.',
    promptExample: 'Audit all internal RPC handlers using a zero-trust boundary for auth and input parsing.',
  },
} as const;

function buildPreviewDemo(engine: EngineOption, slug: string, title: string, locale: 'zh' | 'en'): DemoSpec {
  const isZh = locale === 'zh';
  const safe = title.trim() || (isZh ? '新机制' : 'New concept');
  switch (engine) {
    case 'mental-model':
      return {
        engine: 'mental-model',
        variant: slug,
        shape: 'tree',
        nodes: isZh ? ['前提', '拆解', safe, '结论'] : ['Premise', 'Split', safe, 'Outcome'],
        formula: isZh ? '假设 → 验证 → 重构' : 'Assume → Test → Rebuild',
        metric: isZh ? '结构化推理' : 'Structured reasoning',
      };
    case 'bias-lens':
      return {
        engine: 'bias-lens',
        variant: slug,
        pattern: 'distortion',
        claimLabel: isZh ? '直觉误判' : 'Biased leap',
        rebutLabel: isZh ? '证据校准' : 'Evidence check',
        cues: isZh ? ['假设', '反例', '基准'] : ['Claim', 'Counter', 'Base rate'],
        metric: isZh ? '偏误拦截' : 'Bias guard',
      };
    case 'cmf-material':
      return {
        engine: 'cmf-material',
        variant: slug,
        category: 'metal',
        labels: isZh ? ['肌理', '倒角', '光泽'] : ['Grain', 'Chamfer', 'Sheen'],
        palette: ['#CBD5E1', '#475569'],
        finishSpec: 'Ra 0.4μm · 6061-T6',
        metric: isZh ? '表面工艺' : 'Surface finish',
      };
    case 'art-style':
      return {
        engine: 'art-style',
        variant: slug,
        medium: 'line',
        labels: isZh ? ['轮廓', '笔触', '构图'] : ['Outline', 'Stroke', 'Framing'],
        palette: ['#1D4ED8', '#0F172A'],
        strokeSpec: '3px · Clean Ink',
        metric: isZh ? '画风特征' : 'Art direction',
      };
    case 'story-arc':
      return {
        engine: 'story-arc',
        variant: slug,
        pattern: 'arc',
        beats: isZh ? ['开场', '推进', safe, '收束'] : ['Setup', 'Build', safe, 'Payoff'],
        turningPoint: isZh ? '核心转折' : 'Key turn',
        metric: isZh ? '叙事节奏' : 'Narrative arc',
      };
    case 'data-chart':
      return {
        engine: 'data-chart',
        variant: slug,
        chartType: 'waterfall',
        labels: isZh ? ['基线', safe, '结果'] : ['Base', safe, 'Total'],
        palette: ['#0369A1', '#0EA5E9'],
        annotation: isZh ? '结构拆解' : 'Breakdown',
        metric: isZh ? '数据洞察' : 'Data insight',
      };
    case 'ui-compare':
      return {
        engine: 'ui-compare',
        variant: 'latency',
        beforeTitle: isZh ? '未应用该术语' : 'Without concept',
        afterTitle: isZh ? `应用 ${safe}` : `With ${safe}`,
        beforeDetail: isZh ? '缺乏清晰反馈与状态约束' : 'Missing clear feedback and guardrails',
        afterDetail: isZh ? '即时响应并保持状态可预期' : 'Immediate response with predictable state',
        metric: isZh ? '体验对照' : 'UX compare',
      };
    case 'motion-physics':
      return {
        engine: 'motion-physics',
        variant: 'trajectory',
        labels: isZh ? ['起点', safe, '落点'] : ['Start', safe, 'Target'],
        metric: isZh ? '平滑过渡曲线' : 'Smooth curve',
        beforeLabel: isZh ? '生硬跳变' : 'Abrupt snap',
        afterLabel: isZh ? '物理阻尼衔接' : 'Damped motion',
      };
    case 'game-loop':
      return {
        engine: 'game-loop',
        variant: 'cycle',
        nodes: isZh ? ['触发', '反馈', safe, '奖赏'] : ['Trigger', 'Feedback', safe, 'Reward'],
        metric: isZh ? '正反馈闭环' : 'Core loop',
        highlightIndex: 2,
      };
    case 'spatial-stage':
      return {
        engine: 'spatial-stage',
        variant: 'silhouette',
        labels: isZh ? ['前景', safe, '背景'] : ['Fore', safe, 'Back'],
        metric: isZh ? '空间层次' : 'Depth cue',
        focusNote: isZh ? '主次清晰可辨' : 'Clear figure-ground',
      };
    case 'visual-shader':
      return {
        engine: 'visual-shader',
        variant: 'mask-reveal',
        labels: isZh ? ['输入', safe] : ['Input', safe],
        metric: isZh ? '光学层次' : 'Optical pass',
        palette: ['#0EA5E9', '#1E293B'],
      };
    case 'timeline-tracks':
      return {
        engine: 'timeline-tracks',
        variant: 'workflow',
        tracks: isZh ? ['输入', safe, '输出'] : ['Input', safe, 'Output'],
        marker: 'SYNC',
        metric: isZh ? '多轨编排' : 'Track sync',
      };
    case 'network-flow':
      return {
        engine: 'network-flow',
        variant: 'liveness',
        nodes: isZh ? ['请求', safe, '响应'] : ['Request', safe, 'Response'],
        edgeLabel: isZh ? '数据流转' : 'Data flow',
        metric: isZh ? '高可靠链路' : 'Reliable path',
      };
    case 'state-guard':
      return {
        engine: 'state-guard',
        variant: 'parse-boundary',
        inputLabel: isZh ? '外部输入' : 'External input',
        gateLabel: safe,
        safeLabel: isZh ? '合法放行' : 'Valid pass',
        blockedLabel: isZh ? '非法拦截' : 'Invalid block',
      };
    case 'test-probe':
      return {
        engine: 'test-probe',
        variant: 'shift-left',
        stages: isZh ? ['输入', safe, '断言'] : ['Input', safe, 'Assert'],
        goodLabel: isZh ? '有效拦截' : 'Caught early',
        badLabel: isZh ? '遗漏风险' : 'Escaped risk',
        metric: isZh ? '左移验证' : 'Shift-left',
      };
    case 'context-window':
      return {
        engine: 'context-window',
        variant: 'context-eng',
        slots: isZh ? ['指令', safe, '示例', '输出'] : ['System', safe, 'Examples', 'Output'],
        highlightSlot: 1,
        metric: isZh ? '信噪比优化' : 'Signal ratio',
      };
    case 'audio-wave':
      return {
        engine: 'audio-wave',
        variant: 'prioritize',
        channels: isZh ? ['主声道', safe, '环境音'] : ['Main', safe, 'Ambience'],
        metric: isZh ? '听觉层次' : 'Audio clarity',
        note: isZh ? '清晰分离核心声源' : 'Clear foreground focus',
      };
    case 'narrative-funnel':
      return {
        engine: 'narrative-funnel',
        variant: 'funnel',
        steps: isZh ? ['吸引注意', safe, '达成转化'] : ['Hook', safe, 'Convert'],
        metric: isZh ? '结构化叙事' : 'Structured arc',
        shape: 'funnel',
      };
  }
}

/** 使用 POSIX 单引号安全包裹 CLI 参数，防止 $() / 反引号 / 变量被 shell 展开 */
export function quotePosixShellArg(value: string): string {
  return `'${value.replaceAll("'", "'\\''")}'`;
}

export function ContributeDialog({ open, locale, onClose }: ContributeDialogProps) {
  const isZh = locale === 'zh';
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [en, setEn] = useState('Zero-trust boundary');
  const [zh, setZh] = useState<string>(DEFAULT_SAMPLE[locale].zhName);
  const [domain, setDomain] = useState<DomainId>('software-engineering');
  const [kind, setKind] = useState<KindId>('pattern');
  const [summary, setSummary] = useState<string>(DEFAULT_SAMPLE[locale].summary);
  const [promptExample, setPromptExample] = useState<string>(DEFAULT_SAMPLE[locale].promptExample);
  const [sourceUrl, setSourceUrl] = useState('');
  const [engine, setEngine] = useState<EngineOption>('mental-model');
  const { copy, getStatus, lastEvent, reset: resetCopy } = useCopyFeedback();

  useEffect(() => {
    resetCopy();
  }, [open, locale, resetCopy]);

  // 未被用户改动过的示例文本随语言切换同步更新
  const prevLocaleRef = useRef(locale);
  useEffect(() => {
    const prev = prevLocaleRef.current;
    if (prev === locale) return;
    prevLocaleRef.current = locale;
    setZh((cur) => (cur === DEFAULT_SAMPLE[prev].zhName ? DEFAULT_SAMPLE[locale].zhName : cur));
    setSummary((cur) => (cur === DEFAULT_SAMPLE[prev].summary ? DEFAULT_SAMPLE[locale].summary : cur));
    setPromptExample((cur) =>
      cur === DEFAULT_SAMPLE[prev].promptExample ? DEFAULT_SAMPLE[locale].promptExample : cur,
    );
  }, [locale]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    return attachDialogLightDismissFallback(dialog);
  }, []);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open) {
      if (!dialog.open) dialog.showModal();
    } else if (dialog.open) {
      dialog.close();
    }
  }, [open]);

  const slug = useMemo(
    () =>
      en
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-+|-+$/g, '') || 'new-term',
    [en],
  );

  const candidate = useMemo(() => {
    const trimmedUrl = sourceUrl.trim();
    const trimmedEn = en.trim();
    const trimmedZh = zh.trim();
    const maxId = TERMS.reduce((acc, item) => (item.id > acc ? item.id : acc), 0);
    return {
      id: maxId + 1,
      slug,
      en: trimmedEn,
      zh: trimmedZh || trimmedEn,
      domain,
      kind,
      summary: summary.trim(),
      promptExample: promptExample.trim(),
      ...(trimmedUrl ? { sourceUrl: trimmedUrl } : {}),
      tags: [isZh ? trimmedZh || '新词条' : trimmedEn || 'New term'],
      demo: buildPreviewDemo(engine, slug, isZh ? zh || en : en || zh, locale),
    };
  }, [slug, en, zh, domain, kind, summary, promptExample, sourceUrl, engine, isZh, locale]);

  const parsed = useMemo(() => TermSchema.safeParse(candidate), [candidate]);
  const jsonText = useMemo(() => JSON.stringify(candidate, null, 2), [candidate]);
  const accent = DOMAIN_MAP.get(domain)?.accent ?? '#161618';

  const domainOptionText = useMemo(() => {
    const d = DOMAIN_MAP.get(domain);
    return d ? `${d.nameZh} (${d.id})` : domain;
  }, [domain]);

  const kindOptionText = useMemo(() => {
    const k = KINDS.find((item) => item.id === kind);
    return k ? `${k.nameZh} (${k.id})` : kind;
  }, [kind]);

  const issueTitle = isZh
    ? `[新词] ${en.trim()} (${zh.trim()})`
    : `[New term] ${en.trim()}`;

  // 全字段预填 GitHub Issue Form，避免跳转后重填
  const issueUrl = useMemo(() => {
    const params = new URLSearchParams({
      template: 'new-term.yml',
      title: issueTitle,
      en: en.trim(),
      zh: zh.trim() || en.trim(),
      domain: domainOptionText,
      kind: kindOptionText,
      summary: summary.trim(),
      prompt_example: promptExample.trim(),
      tags: candidate.tags.join(', '),
    });
    if (sourceUrl.trim()) params.set('source_url', sourceUrl.trim());
    if (jsonText.length <= 2400) params.set('json_snippet', jsonText);
    return `${REPO_URL}/issues/new?${params.toString()}`;
  }, [issueTitle, en, zh, domainOptionText, kindOptionText, summary, promptExample, sourceUrl, candidate.tags, jsonText]);

  const cliCommand = useMemo(() => {
    const trimmedEn = en.trim();
    const trimmedZh = zh.trim() || trimmedEn;
    const trimmedUrl = sourceUrl.trim();
    const urlFlag = trimmedUrl ? ` --url ${quotePosixShellArg(trimmedUrl)}` : '';
    return `pnpm add:term --en ${quotePosixShellArg(trimmedEn)} --zh ${quotePosixShellArg(trimmedZh)} --domain ${domain} --kind ${kind} --engine ${engine}${urlFlag}`;
  }, [en, zh, domain, kind, engine, sourceUrl]);

  const handleCopy = async () => {
    await copy(jsonText, 'json');
  };

  const handleCopyCli = async () => {
    await copy(cliCommand, 'cli');
  };

  const jsonStatus = getStatus('json');
  const cliStatus = getStatus('cli');
  const copyLiveMessage = !lastEvent
    ? ''
    : lastEvent.status === 'failed'
      ? isZh
        ? '复制失败，请手动复制'
        : 'Copy failed, please copy manually'
      : isZh
        ? '已复制到剪贴板'
        : 'Copied to clipboard';

  return (
    <dialog
      ref={dialogRef}
      closedby="any"
      aria-labelledby="contribute-dialog-title"
      onClose={() => {
        if (dialogRef.current) dialogRef.current.returnValue = '';
        onClose();
      }}
    >
      <div className="flex flex-col">
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-[var(--border-subtle)] bg-[var(--bg-surface)] px-5 py-3.5 sm:px-7">
          <h1 id="contribute-dialog-title" className="font-editorial text-xl font-semibold text-[var(--ink-primary)]">
            {isZh ? '贡献新词条' : 'Contribute a term'}
          </h1>
          <form method="dialog">
            <button
              type="submit"
              aria-label={isZh ? '关闭弹窗' : 'Close'}
              className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-[var(--border-subtle)] text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] cursor-pointer"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </form>
        </div>

        <span role="status" aria-live="polite" className="sr-only">
          {copyLiveMessage}
        </span>

        <div className="grid gap-6 p-5 sm:p-7 lg:grid-cols-2">
          {/* 左侧表单 */}
          <div className="space-y-3 text-xs">
            <div className="grid grid-cols-2 gap-3">
              <label className="space-y-1">
                <span className="font-medium text-[var(--ink-secondary)]">
                  {isZh ? '英文术语' : 'English term'}
                </span>
                <input
                  value={en}
                  onChange={(e) => setEn(e.target.value)}
                  className="h-9 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2.5 text-sm text-[var(--ink-primary)]"
                />
              </label>
              <label className="space-y-1">
                <span className="font-medium text-[var(--ink-secondary)]">
                  {isZh ? '中文译名' : 'Translation (optional)'}
                </span>
                <input
                  value={zh}
                  onChange={(e) => setZh(e.target.value)}
                  placeholder={isZh ? undefined : 'Optional localized name'}
                  className="h-9 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2.5 text-sm text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)]"
                />
              </label>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <label className="space-y-1">
                <span className="font-medium text-[var(--ink-secondary)]">
                  {isZh ? '所属领域' : 'Domain'}
                </span>
                <select
                  value={domain}
                  onChange={(e) => setDomain(e.target.value as DomainId)}
                  className="h-9 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2 text-xs text-[var(--ink-primary)]"
                >
                  {DOMAINS.map((d) => (
                    <option key={d.id} value={d.id}>{isZh ? d.nameZh : d.nameEn}</option>
                  ))}
                </select>
              </label>
              <label className="space-y-1">
                <span className="font-medium text-[var(--ink-secondary)]">
                  {isZh ? '概念类型' : 'Type'}
                </span>
                <select
                  value={kind}
                  onChange={(e) => setKind(e.target.value as KindId)}
                  className="h-9 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2 text-xs text-[var(--ink-primary)]"
                >
                  {KINDS.map((k) => (
                    <option key={k.id} value={k.id}>{isZh ? k.nameZh : k.nameEn}</option>
                  ))}
                </select>
              </label>
            </div>

            <label className="block space-y-1">
              <span className="font-medium text-[var(--ink-secondary)]">
                {isZh ? '通俗解释' : 'Plain explanation'}
              </span>
              <textarea
                rows={2}
                value={summary}
                onChange={(e) => setSummary(e.target.value)}
                className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-2.5 text-xs text-[var(--ink-primary)]"
              />
            </label>

            <label className="block space-y-1">
              <span className="font-medium text-[var(--ink-secondary)]">
                {isZh ? 'AI 提问用法示例' : 'AI prompt example'}
              </span>
              <textarea
                rows={2}
                value={promptExample}
                onChange={(e) => setPromptExample(e.target.value)}
                className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-2.5 text-xs text-[var(--ink-primary)]"
              />
            </label>

            <label className="block space-y-1">
              <span className="font-medium text-[var(--ink-secondary)]">
                {isZh ? '动画引擎' : 'Demo engine'}
              </span>
              <select
                value={engine}
                onChange={(e) => setEngine(e.target.value as EngineOption)}
                className="h-9 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2 text-xs text-[var(--ink-primary)]"
              >
                {ENGINE_OPTIONS.map((opt) => (
                  <option key={opt.id} value={opt.id}>
                    {isZh ? opt.labelZh : opt.labelEn}
                  </option>
                ))}
              </select>
            </label>

            <label className="block space-y-1">
              <span className="font-medium text-[var(--ink-secondary)]">
                {isZh ? '参考链接（可选）' : 'Reference URL (optional)'}
              </span>
              <input
                value={sourceUrl}
                onChange={(e) => setSourceUrl(e.target.value)}
                placeholder={
                  isZh
                    ? 'https://...（文档、论文、博客或讨论链接）'
                    : 'https://... (docs, paper, blog, or thread)'
                }
                className="h-9 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2.5 text-xs text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)]"
              />
            </label>
          </div>

          {/* 右侧预览与多通道导出 */}
          <div className="flex flex-col gap-3.5">
            <div>
              <div className="mb-2 flex items-center justify-between text-xs">
                <span className="font-medium text-[var(--ink-secondary)]">
                  {isZh ? '动画实时预览' : 'Live preview'}
                </span>
                <span
                  className="font-code text-[11px]"
                  style={{ color: parsed.success ? 'var(--accent-ok)' : 'var(--accent-danger)' }}
                >
                  {parsed.success
                    ? isZh
                      ? '✓ 结构校验通过'
                      : '✓ Schema valid'
                    : isZh
                      ? '✕ 字段未通过校验'
                      : '✕ Validation failed'}
                </span>
              </div>
              <div className="overflow-hidden rounded-xl border border-[var(--border-subtle)]">
                <TermDemo term={candidate as Term} accent={accent} mode="card" locale={locale} />
              </div>
            </div>

            <div className="flex-1 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3">
              <div className="mb-2 flex items-center justify-between">
                <span className="font-code text-[10.5px] text-[var(--ink-muted)]">
                  data/terms/{domain}.json
                </span>
                <button
                  type="button"
                  onClick={handleCopy}
                  className={`inline-flex items-center gap-1 rounded-md border bg-[var(--bg-surface)] px-2 py-1 text-[11px] font-medium cursor-pointer transition-colors ${
                    jsonStatus === 'failed'
                      ? 'border-[var(--accent-danger)] text-[var(--accent-danger)]'
                      : 'border-[var(--border-subtle)] text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
                  }`}
                >
                  {jsonStatus === 'copied' ? (
                    <Check className="h-3 w-3 text-[var(--accent-ok)]" aria-hidden="true" />
                  ) : jsonStatus === 'failed' ? (
                    <AlertCircle className="h-3 w-3 text-[var(--accent-danger)]" aria-hidden="true" />
                  ) : (
                    <Copy className="h-3 w-3" aria-hidden="true" />
                  )}
                  <span className={jsonStatus === 'copied' ? 'text-[var(--accent-ok)]' : undefined}>
                    {jsonStatus === 'copied'
                      ? isZh
                        ? '已复制 JSON'
                        : 'Copied JSON'
                      : jsonStatus === 'failed'
                        ? isZh
                          ? '复制失败'
                          : 'Copy failed'
                        : isZh
                          ? '复制 JSON'
                          : 'Copy JSON'}
                  </span>
                </button>
              </div>
              <pre className="max-h-40 overflow-auto font-code text-[11px] leading-relaxed text-[var(--ink-secondary)]">
                {jsonText}
              </pre>
            </div>

            <div className="grid grid-cols-1 gap-2 sm:grid-cols-[1fr_auto]">
              <a
                href={issueUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-1.5 rounded-lg px-4 py-2 text-xs font-medium text-white transition-opacity hover:opacity-90"
                style={{ backgroundColor: accent }}
              >
                <span>{isZh ? '带全字段跳转 GitHub 提交' : 'Open prefilled GitHub Issue'}</span>
                <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
              <button
                type="button"
                onClick={handleCopyCli}
                className={`inline-flex items-center justify-center gap-1.5 rounded-lg border bg-[var(--bg-surface)] px-3 py-2 text-xs font-medium cursor-pointer transition-colors ${
                  cliStatus === 'failed'
                    ? 'border-[var(--accent-danger)] text-[var(--accent-danger)]'
                    : 'border-[var(--border-subtle)] text-[var(--ink-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--ink-primary)]'
                }`}
              >
                {cliStatus === 'copied' ? (
                  <Check className="h-3.5 w-3.5 text-[var(--accent-ok)]" aria-hidden="true" />
                ) : cliStatus === 'failed' ? (
                  <AlertCircle className="h-3.5 w-3.5 text-[var(--accent-danger)]" aria-hidden="true" />
                ) : (
                  <Terminal className="h-3.5 w-3.5" aria-hidden="true" />
                )}
                <span className={cliStatus === 'copied' ? 'text-[var(--accent-ok)]' : undefined}>
                  {cliStatus === 'copied'
                    ? isZh
                      ? '已复制命令'
                      : 'Copied CLI'
                    : cliStatus === 'failed'
                      ? isZh
                        ? '复制失败'
                        : 'Copy failed'
                      : isZh
                        ? '复制 CLI'
                        : 'Copy CLI'}
                </span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </dialog>
  );
}
