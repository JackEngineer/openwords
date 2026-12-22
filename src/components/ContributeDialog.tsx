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

const ENGINE_OPTIONS: { id: EngineOption; label: string }[] = [
  { id: 'ui-compare', label: '改进前后对照 (ui-compare)' },
  { id: 'motion-physics', label: '运动与物理轨迹 (motion-physics)' },
  { id: 'network-flow', label: '多节点网络拓扑 (network-flow)' },
  { id: 'state-guard', label: '状态与边界门禁 (state-guard)' },
  { id: 'test-probe', label: '测试与评测探针 (test-probe)' },
  { id: 'context-window', label: '上下文槽位 (context-window)' },
  { id: 'narrative-funnel', label: '漏斗与叙事曲线 (narrative-funnel)' },
];

function buildPreviewDemo(engine: EngineOption, title: string): DemoSpec {
  const safe = title.trim() || '新机制';
  switch (engine) {
    case 'ui-compare':
      return {
        engine: 'ui-compare',
        variant: 'latency',
        beforeTitle: '未应用该术语',
        afterTitle: `应用 ${safe}`,
        beforeDetail: '缺乏清晰反馈与状态约束',
        afterDetail: '即时响应并保持状态可预期',
        metric: '体验对照',
      };
    case 'motion-physics':
      return {
        engine: 'motion-physics',
        variant: 'trajectory',
        labels: ['起点', safe, '落点'],
        metric: '平滑过渡曲线',
        beforeLabel: '生硬跳变',
        afterLabel: '物理阻尼衔接',
      };
    case 'network-flow':
      return {
        engine: 'network-flow',
        variant: 'liveness',
        nodes: ['请求', safe, '响应'],
        edgeLabel: '数据流转',
        metric: '高可靠链路',
      };
    case 'state-guard':
      return {
        engine: 'state-guard',
        variant: 'parse-boundary',
        inputLabel: '外部输入',
        gateLabel: safe,
        safeLabel: '合法放行',
        blockedLabel: '非法拦截',
      };
    case 'test-probe':
      return {
        engine: 'test-probe',
        variant: 'shift-left',
        stages: ['输入', safe, '断言'],
        goodLabel: '有效拦截',
        badLabel: '遗漏风险',
        metric: '左移验证',
      };
    case 'context-window':
      return {
        engine: 'context-window',
        variant: 'context-eng',
        slots: ['指令', safe, '示例', '输出'],
        highlightSlot: 1,
        metric: '信噪比优化',
      };
    case 'narrative-funnel':
      return {
        engine: 'narrative-funnel',
        variant: 'funnel',
        steps: ['吸引注意', safe, '达成转化'],
        metric: '结构化叙事',
        shape: 'funnel',
      };
  }
}

export function ContributeDialog({ open, locale, onClose }: ContributeDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [en, setEn] = useState('Zero-trust boundary');
  const [zh, setZh] = useState('零信任边界');
  const [domain, setDomain] = useState<DomainId>('software-engineering');
  const [kind, setKind] = useState<KindId>('pattern');
  const [summary, setSummary] = useState('每次跨边界调用都必须显式校验身份、权限与载荷结构，不默认信任内网来源。');
  const [promptExample, setPromptExample] = useState('请按零信任边界原则重审所有内部 RPC 接口的鉴权与入参解析。');
  const [author, setAuthor] = useState('@your_handle');
  const [sourceUrl, setSourceUrl] = useState('https://x.com/poteto/status/2128224903812006072');
  const [engine, setEngine] = useState<EngineOption>('state-guard');
  const [copied, setCopied] = useState(false);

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

  const candidate = useMemo(
    () => ({
      id: TERMS.length + 1,
      slug,
      en: en.trim(),
      zh: zh.trim(),
      domain,
      kind,
      summary: summary.trim(),
      promptExample: promptExample.trim(),
      mentions: 1,
      authors: [author.trim().startsWith('@') ? author.trim() : `@${author.trim()}`],
      sourceUrl: sourceUrl.trim(),
      tags: [zh.trim() || '新词条'],
      demo: buildPreviewDemo(engine, zh || en),
    }),
    [slug, en, zh, domain, kind, summary, promptExample, author, sourceUrl, engine],
  );

  const parsed = useMemo(() => TermSchema.safeParse(candidate), [candidate]);
  const jsonText = useMemo(() => JSON.stringify(candidate, null, 2), [candidate]);
  const accent = DOMAIN_MAP.get(domain)?.accent ?? '#161618';

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(jsonText);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      // 忽略异常
    }
  };

  const issueUrl = `${REPO_URL}/issues/new?template=new-term.yml&title=${encodeURIComponent(
    `[新词] ${en.trim()} (${zh.trim()})`,
  )}`;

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
            {locale === 'zh' ? '贡献新词条' : 'Contribute a term'}
          </h1>
          <form method="dialog">
            <button
              type="submit"
              aria-label={locale === 'zh' ? '关闭弹窗' : 'Close'}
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
                <span className="font-medium text-[var(--ink-secondary)]">英文术语</span>
                <input
                  value={en}
                  onChange={(e) => setEn(e.target.value)}
                  className="h-9 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2.5 text-sm text-[var(--ink-primary)]"
                />
              </label>
              <label className="space-y-1">
                <span className="font-medium text-[var(--ink-secondary)]">中文译名</span>
                <input
                  value={zh}
                  onChange={(e) => setZh(e.target.value)}
                  className="h-9 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2.5 text-sm text-[var(--ink-primary)]"
                />
              </label>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <label className="space-y-1">
                <span className="font-medium text-[var(--ink-secondary)]">所属领域</span>
                <select
                  value={domain}
                  onChange={(e) => setDomain(e.target.value as DomainId)}
                  className="h-9 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2 text-xs text-[var(--ink-primary)]"
                >
                  {DOMAINS.map((d) => (
                    <option key={d.id} value={d.id}>{d.nameZh}</option>
                  ))}
                </select>
              </label>
              <label className="space-y-1">
                <span className="font-medium text-[var(--ink-secondary)]">概念类型</span>
                <select
                  value={kind}
                  onChange={(e) => setKind(e.target.value as KindId)}
                  className="h-9 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2 text-xs text-[var(--ink-primary)]"
                >
                  {KINDS.map((k) => (
                    <option key={k.id} value={k.id}>{k.nameZh}</option>
                  ))}
                </select>
              </label>
            </div>

            <label className="block space-y-1">
              <span className="font-medium text-[var(--ink-secondary)]">通俗解释</span>
              <textarea
                rows={2}
                value={summary}
                onChange={(e) => setSummary(e.target.value)}
                className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-2.5 text-xs text-[var(--ink-primary)]"
              />
            </label>

            <label className="block space-y-1">
              <span className="font-medium text-[var(--ink-secondary)]">AI 提问用法示例</span>
              <textarea
                rows={2}
                value={promptExample}
                onChange={(e) => setPromptExample(e.target.value)}
                className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-2.5 text-xs text-[var(--ink-primary)]"
              />
            </label>

            <div className="grid grid-cols-2 gap-3">
              <label className="space-y-1">
                <span className="font-medium text-[var(--ink-secondary)]">作者句柄</span>
                <input
                  value={author}
                  onChange={(e) => setAuthor(e.target.value)}
                  className="h-9 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2.5 text-xs text-[var(--ink-primary)]"
                />
              </label>
              <label className="space-y-1">
                <span className="font-medium text-[var(--ink-secondary)]">动画引擎</span>
                <select
                  value={engine}
                  onChange={(e) => setEngine(e.target.value as EngineOption)}
                  className="h-9 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2 text-xs text-[var(--ink-primary)]"
                >
                  {ENGINE_OPTIONS.map((opt) => (
                    <option key={opt.id} value={opt.id}>{opt.label}</option>
                  ))}
                </select>
              </label>
            </div>

            <label className="block space-y-1">
              <span className="font-medium text-[var(--ink-secondary)]">来源链接</span>
              <input
                value={sourceUrl}
                onChange={(e) => setSourceUrl(e.target.value)}
                className="h-9 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2.5 text-xs text-[var(--ink-primary)]"
              />
            </label>
          </div>

          {/* 右侧预览与 JSON 输出 */}
          <div className="flex flex-col gap-4">
            <div>
              <div className="mb-2 flex items-center justify-between text-xs">
                <span className="font-medium text-[var(--ink-secondary)]">
                  {locale === 'zh' ? '动画实时预览' : 'Live preview'}
                </span>
                <span
                  className="font-code text-[11px]"
                  style={{ color: parsed.success ? 'var(--accent-ok)' : 'var(--accent-danger)' }}
                >
                  {parsed.success ? '✓ 结构校验通过' : '✕ 字段未通过校验'}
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
                  <span>{copied ? '已复制 JSON' : '复制 JSON'}</span>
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
              <span>{locale === 'zh' ? '去 GitHub 提交此词条' : 'Open GitHub Issue'}</span>
              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
          </div>
        </div>
      </div>
    </dialog>
  );
}
