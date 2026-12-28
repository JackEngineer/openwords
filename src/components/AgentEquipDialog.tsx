import { useEffect, useMemo, useRef, useState } from 'react';
import { AlertCircle, Check, Copy, Terminal, X } from 'lucide-react';
import { DOMAINS, REPO_URL } from '@/data/catalog';
import { attachDialogLightDismissFallback } from '@/lib/dialog';
import { useCopyFeedback } from '@/lib/useCopyFeedback';
import type { DomainId } from '@/schema/term';

interface AgentEquipDialogProps {
  open: boolean;
  locale: 'zh' | 'en';
  onClose: () => void;
}

type EquipTab = 'skill' | 'mcp' | 'agents';

const DEFAULT_DOMAINS: DomainId[] = ['software-engineering', 'ui-ux'];
const SITE_LLMS_URL = 'https://jackengineer.github.io/openwords/llms.txt';
const SKILL_INSTALL_CMD = 'npx skills add JackEngineer/openwords';
const MCP_CONFIG_JSON = JSON.stringify(
  {
    mcpServers: {
      openwords: {
        command: 'node',
        args: ['<path-to-openwords>/skills/openwords/scripts/openwords.mjs', '--mcp'],
      },
    },
  },
  null,
  2,
);

function buildAgentsSnippet(selectedDomains: DomainId[], locale: 'zh' | 'en'): string {
  const activeDomains = DOMAINS.filter((d) => selectedDomains.includes(d.id));
  if (locale === 'zh') {
    const lines = [
      '## OpenWords 专业词库约束',
      '',
      '实现非琐碎功能或审查前，按以下索引按需读取对应领域分片，勿全量载入：',
      `- 总索引：${SITE_LLMS_URL}`,
      ...activeDomains.map(
        (d) =>
          `- ${d.nameZh}：https://jackengineer.github.io/openwords/llms/${d.id}.md`,
      ),
      '',
      '本地已装 Skill 时优先运行 `openwords.mjs search "<symptom>"` 并仅拉取 2-4 个关键 `slug`。',
    ];
    return lines.join('\n');
  }
  const lines = [
    '## OpenWords Domain References',
    '',
    'Before non-trivial work or review, fetch only the matching domain shard:',
    `- Index: ${SITE_LLMS_URL}`,
    ...activeDomains.map(
      (d) =>
        `- ${d.nameEn}: https://jackengineer.github.io/openwords/llms/en/${d.id}.md`,
    ),
    '',
    'When the OpenWords skill is installed, run `openwords.mjs search "<symptom>"` and retrieve 2-4 slugs.',
  ];
  return lines.join('\n');
}

export function AgentEquipDialog({ open, locale, onClose }: AgentEquipDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [tab, setTab] = useState<EquipTab>('skill');
  const [selectedDomains, setSelectedDomains] = useState<DomainId[]>(DEFAULT_DOMAINS);
  const { copy, getStatus, lastEvent, reset: resetCopy } = useCopyFeedback();
  const isZh = locale === 'zh';

  useEffect(() => {
    resetCopy();
  }, [open, locale, resetCopy]);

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

  const handleCloseEvent = () => {
    const dialog = dialogRef.current;
    if (dialog) dialog.returnValue = '';
    onClose();
  };

  const agentsSnippet = useMemo(
    () => buildAgentsSnippet(selectedDomains, locale),
    [selectedDomains, locale],
  );

  const toggleDomain = (id: DomainId) => {
    setSelectedDomains((prev) => {
      if (prev.includes(id)) {
        return prev.length > 1 ? prev.filter((d) => d !== id) : prev;
      }
      return [...prev, id];
    });
  };

  const copyText = async (key: string, text: string) => {
    await copy(text, key);
  };

  const copyLiveMessage = !lastEvent
    ? ''
    : lastEvent.status === 'failed'
      ? isZh
        ? '复制失败，请手动复制'
        : 'Copy failed, please copy manually'
      : isZh
        ? '已复制到剪贴板'
        : 'Copied to clipboard';

  const CopyBtn = ({ id, text, label }: { id: string; text: string; label?: string }) => {
    const status = getStatus(id);
    return (
      <button
        type="button"
        onClick={() => copyText(id, text)}
        className={`inline-flex shrink-0 items-center gap-1 rounded-lg border bg-[var(--bg-surface)] px-2.5 py-1 text-[11px] font-medium transition-colors cursor-pointer ${
          status === 'failed'
            ? 'border-[var(--accent-danger)] text-[var(--accent-danger)]'
            : 'border-[var(--border-subtle)] text-[var(--ink-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--ink-primary)]'
        }`}
      >
        {status === 'copied' ? (
          <>
            <Check className="h-3 w-3 text-[var(--accent-ok)]" aria-hidden="true" />
            <span className="text-[var(--accent-ok)]">{isZh ? '已复制' : 'Copied'}</span>
          </>
        ) : status === 'failed' ? (
          <>
            <AlertCircle className="h-3 w-3 text-[var(--accent-danger)]" aria-hidden="true" />
            <span>{isZh ? '复制失败' : 'Copy failed'}</span>
          </>
        ) : (
          <>
            <Copy className="h-3 w-3" aria-hidden="true" />
            <span>{label ?? (isZh ? '复制' : 'Copy')}</span>
          </>
        )}
      </button>
    );
  };

  const tabs: Array<{ id: EquipTab; label: string }> = [
    { id: 'skill', label: 'Skill' },
    { id: 'mcp', label: 'MCP' },
    { id: 'agents', label: 'AGENTS.md' },
  ];

  return (
    <dialog
      ref={dialogRef}
      closedby="any"
      aria-labelledby="equip-ai-dialog-title"
      onClose={handleCloseEvent}
    >
      {open && (
      <div className="flex flex-col">
        <div className="sticky top-0 z-10 flex items-center justify-between gap-3 border-b border-[var(--border-subtle)] bg-[var(--bg-surface)] px-5 py-3.5 sm:px-6">
          <div className="flex items-center gap-2">
            <Terminal className="h-4 w-4 text-[var(--accent-brand)]" aria-hidden="true" />
            <h1
              id="equip-ai-dialog-title"
              className="font-editorial text-lg font-semibold text-[var(--ink-primary)]"
            >
              {isZh ? '装备 AI' : 'Equip AI'}
            </h1>
          </div>

          <form method="dialog">
            <button
              type="submit"
              aria-label={isZh ? '关闭弹窗' : 'Close dialog'}
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] hover:border-[var(--border-strong)] transition-colors cursor-pointer"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </form>
        </div>

        <span role="status" aria-live="polite" className="sr-only">
          {copyLiveMessage}
        </span>

        <div className="space-y-5 p-5 sm:p-6">
          {/* 分段页签 */}
          <div
            role="tablist"
            aria-label={isZh ? '接入方式' : 'Integration method'}
            className="inline-flex rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-1"
          >
            {tabs.map((item) => {
              const active = tab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setTab(item.id)}
                  className={`rounded-lg px-3.5 py-1.5 font-code text-xs font-medium transition-all cursor-pointer ${
                    active
                      ? 'bg-[var(--bg-surface)] text-[var(--ink-primary)] shadow-xs ring-1 ring-[var(--border-subtle)]'
                      : 'text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </div>

          {tab === 'skill' && (
            <div className="space-y-4">
              <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-4">
                <div className="mb-2 flex items-center justify-between gap-2">
                  <span className="font-code text-xs font-medium text-[var(--ink-secondary)]">
                    {isZh ? '一键安装' : 'Install'}
                  </span>
                  <CopyBtn id="skill-cmd" text={SKILL_INSTALL_CMD} />
                </div>
                <pre className="overflow-x-auto font-code text-xs text-[var(--ink-primary)]">
                  <code>{SKILL_INSTALL_CMD}</code>
                </pre>
              </div>

              <div className="grid gap-2.5 sm:grid-cols-2">
                <div className="flex items-center justify-between gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3.5 py-3">
                  <code className="font-code text-xs text-[var(--ink-primary)]">/openwords-reframe</code>
                  <CopyBtn
                    id="reframe-cmd"
                    text="/openwords-reframe"
                  />
                </div>
                <div className="flex items-center justify-between gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3.5 py-3">
                  <code className="font-code text-xs text-[var(--ink-primary)]">/openwords-audit</code>
                  <CopyBtn
                    id="audit-cmd"
                    text="/openwords-audit"
                  />
                </div>
              </div>
            </div>
          )}

          {tab === 'mcp' && (
            <div className="space-y-4">
              <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-4">
                <div className="mb-2 flex items-center justify-between gap-2">
                  <span className="font-code text-xs font-medium text-[var(--ink-secondary)]">
                    mcp_config.json
                  </span>
                  <CopyBtn id="mcp-json" text={MCP_CONFIG_JSON} />
                </div>
                <pre className="overflow-x-auto font-code text-[11.5px] leading-relaxed text-[var(--ink-primary)]">
                  <code>{MCP_CONFIG_JSON}</code>
                </pre>
              </div>

              <div className="flex items-center justify-between gap-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3.5 py-2.5">
                <code className="truncate font-code text-xs text-[var(--ink-secondary)]">
                  {SITE_LLMS_URL}
                </code>
                <CopyBtn id="llms-url" text={SITE_LLMS_URL} />
              </div>
            </div>
          )}

          {tab === 'agents' && (
            <div className="space-y-4">
              <div className="flex flex-wrap gap-1.5">
                {DOMAINS.map((domain) => {
                  const selected = selectedDomains.includes(domain.id);
                  return (
                    <button
                      key={domain.id}
                      type="button"
                      aria-pressed={selected}
                      onClick={() => toggleDomain(domain.id)}
                      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-medium transition-colors cursor-pointer ${
                        selected
                          ? 'border-[var(--border-strong)] bg-[var(--bg-surface)] text-[var(--ink-primary)] shadow-xs'
                          : 'border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[var(--ink-muted)] hover:text-[var(--ink-primary)]'
                      }`}
                    >
                      <span
                        className="h-1.5 w-1.5 rounded-full"
                        style={{ backgroundColor: domain.accent }}
                        aria-hidden="true"
                      />
                      <span>{isZh ? domain.nameZh : domain.nameEn}</span>
                    </button>
                  );
                })}
              </div>

              <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-4">
                <div className="mb-2 flex items-center justify-between gap-2">
                  <span className="font-code text-xs font-medium text-[var(--ink-secondary)]">
                    AGENTS.md / CLAUDE.md
                  </span>
                  <CopyBtn id="agents-md" text={agentsSnippet} />
                </div>
                <pre className="overflow-x-auto whitespace-pre-wrap font-code text-[11.5px] leading-relaxed text-[var(--ink-primary)]">
                  <code>{agentsSnippet}</code>
                </pre>
              </div>
            </div>
          )}

          <div className="flex items-center justify-end gap-4 border-t border-[var(--border-subtle)] pt-3.5 text-xs text-[var(--ink-secondary)]">
            <a
              href="./llms.txt"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-[var(--ink-primary)] underline underline-offset-2"
            >
              llms.txt
            </a>
            <a
              href={REPO_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-[var(--ink-primary)] underline underline-offset-2"
            >
              GitHub
            </a>
          </div>
        </div>
      </div>
      )}
    </dialog>
  );
}
