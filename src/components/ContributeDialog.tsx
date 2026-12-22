import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowUpRight, Check, Copy, X } from 'lucide-react';
import { DOMAINS, DOMAIN_MAP, KINDS, REPO_URL, TERMS } from '@/data/catalog';
import { attachDialogLightDismissFallback } from '@/lib/dialog';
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
  | 'ui-compare'
  | 'motion-physics'
  | 'network-flow'
  | 'state-guard'
  | 'test-probe'
  | 'context-window'
  | 'narrative-funnel';

const ENGINE_OPTIONS: { id: EngineOption; labelZh: string; labelEn: string }[] = [
  { id: 'ui-compare', labelZh: '改进前后对照 (ui-compare)', labelEn: 'Before/After Compare (ui-compare)' },
  { id: 'motion-physics', labelZh: '运动与物理轨迹 (motion-physics)', labelEn: 'Motion & Physics (motion-physics)' },
  { id: 'network-flow', labelZh: '多节点网络拓扑 (network-flow)', labelEn: 'Network Flow (network-flow)' },
  { id: 'state-guard', labelZh: '状态与边界门禁 (state-guard)', labelEn: 'State Guard (state-guard)' },
  { id: 'test-probe', labelZh: '测试与评测探针 (test-probe)', labelEn: 'Test Probe (test-probe)' },
  { id: 'context-window', labelZh: '上下文槽位 (context-window)', labelEn: 'Context Window (context-window)' },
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

function buildPreviewDemo(engine: EngineOption, title: string, locale: 'zh' | 'en'): DemoSpec {
  const isZh = locale === 'zh';
  const safe = title.trim() || (isZh ? '新机制' : 'New concept');
  switch (engine) {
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

export function ContributeDialog({ open, locale, onClose }: ContributeDialogProps) {
  const isZh = locale === 'zh';
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [en, setEn] = useState('Zero-trust boundary');
  const [zh, setZh] = useState<string>(DEFAULT_SAMPLE.zh.zhName);
  const [domain, setDomain] = useState<DomainId>('software-engineering');
  const [kind, setKind] = useState<KindId>('pattern');
  const [summary, setSummary] = useState<string>(DEFAULT_SAMPLE.zh.summary);
  const [promptExample, setPromptExample] = useState<string>(DEFAULT_SAMPLE.zh.promptExample);
  const [sourceUrl, setSourceUrl] = useState('');
  const [engine, setEngine] = useState<EngineOption>('state-guard');
  const [copied, setCopied] = useState(false);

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
    return {
      id: TERMS.length + 1,
      slug,
      en: trimmedEn,
      zh: trimmedZh || trimmedEn,
      domain,
      kind,
      summary: summary.trim(),
      promptExample: promptExample.trim(),
      ...(trimmedUrl ? { sourceUrl: trimmedUrl } : {}),
      tags: [isZh ? trimmedZh || '新词条' : trimmedEn || 'New term'],
      demo: buildPreviewDemo(engine, isZh ? zh || en : en || zh, locale),
    };
  }, [slug, en, zh, domain, kind, summary, promptExample, sourceUrl, engine, isZh, locale]);

  const parsed = useMemo(() => TermSchema.safeParse(candidate), [candidate]);
  const jsonText = useMemo(() => JSON.stringify(candidate, null, 2), [candidate]);
  const accent = DOMAIN_MAP.get(domain)?.accent ?? '#161618';

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(jsonText);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      // 忽略剪贴板受限异常
    }
  };

  const issueTitle = isZh
    ? `[新词] ${en.trim()} (${zh.trim()})`
    : `[New term] ${en.trim()}`;
  const issueUrl = `${REPO_URL}/issues/new?template=new-term.yml&title=${encodeURIComponent(issueTitle)}`;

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

          {/* 右侧预览与 JSON 输出 */}
          <div className="flex flex-col gap-4">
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
                  className="inline-flex items-center gap-1 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2 py-1 text-[11px] font-medium text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] cursor-pointer"
                >
                  {copied ? <Check className="h-3 w-3 text-[var(--accent-ok)]" aria-hidden="true" /> : <Copy className="h-3 w-3" aria-hidden="true" />}
                  <span>
                    {copied
                      ? isZh
                        ? '已复制 JSON'
                        : 'Copied JSON'
                      : isZh
                        ? '复制 JSON'
                        : 'Copy JSON'}
                  </span>
                </button>
              </div>
              <pre className="max-h-44 overflow-auto font-code text-[11px] leading-relaxed text-[var(--ink-secondary)]">
                {jsonText}
              </pre>
            </div>

            <a
              href={issueUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-1.5 rounded-lg px-4 py-2 text-xs font-medium text-white transition-opacity hover:opacity-90"
              style={{ backgroundColor: accent }}
            >
              <span>{isZh ? '去 GitHub 提交此词条' : 'Open GitHub Issue'}</span>
              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
          </div>
        </div>
      </div>
    </dialog>
  );
}
