import { useState } from 'react';
import { Check, Copy } from 'lucide-react';
import { DOMAIN_MAP, KIND_MAP } from '@/data/catalog';
import type { Term } from '@/schema/term';
import { TermDemo } from './demos/registry';

interface TermCardProps {
  term: Term;
  locale: 'zh' | 'en';
  onOpen: (term: Term) => void;
}

export function TermCard({ term, locale, onOpen }: TermCardProps) {
  const [copied, setCopied] = useState(false);
  const domain = DOMAIN_MAP.get(term.domain);
  const kind = KIND_MAP.get(term.kind);
  const accent = domain?.accent ?? '#161618';

  const handleCopy = async (event: React.MouseEvent) => {
    event.stopPropagation();
    try {
      await navigator.clipboard.writeText(term.promptExample);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      // 忽略剪贴板受限环境
    }
  };

  return (
    <article
      className="group flex flex-col rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] transition-colors hover:border-[var(--border-strong)]"
    >
      <div
        onClick={() => onOpen(term)}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            onOpen(term);
          }
        }}
        className="cursor-pointer rounded-t-xl focus-visible:outline-offset-[-2px]"
      >
        <TermDemo term={term} accent={accent} mode="card" locale={locale} />
      </div>

      <div className="flex flex-1 flex-col p-4">
        <div className="mb-2 flex items-center justify-between gap-2 text-[11px]">
          <span className="inline-flex items-center gap-1.5 min-w-0 text-[var(--ink-secondary)]">
            <span
              className="h-1.5 w-1.5 shrink-0 rounded-full"
              style={{ backgroundColor: accent }}
              aria-hidden="true"
            />
            <span className="truncate">{locale === 'zh' ? domain?.nameZh : domain?.nameEn}</span>
          </span>
          <span className="shrink-0 font-code text-[10.5px] text-[var(--ink-muted)]">
            {term.mentions}×
          </span>
        </div>

        <button
          type="button"
          onClick={() => onOpen(term)}
          className="text-left cursor-pointer"
        >
          <h2 className="font-editorial text-lg font-semibold leading-snug text-[var(--ink-primary)] group-hover:text-[var(--accent-brand)] transition-colors">
            {term.en}
          </h2>
          <p className="mt-0.5 text-xs font-medium text-[var(--ink-secondary)]">{term.zh}</p>
        </button>

        <p className="mt-2.5 flex-1 text-xs leading-relaxed text-[var(--ink-secondary)] line-clamp-3">
          {term.summary}
        </p>

        <div className="mt-3.5 flex items-center justify-between gap-2 border-t border-[var(--border-subtle)] pt-3">
          <span className="rounded bg-[var(--bg-subtle)] px-1.5 py-0.5 text-[10.5px] font-medium text-[var(--ink-secondary)] truncate">
            {locale === 'zh' ? kind?.nameZh : kind?.nameEn}
          </span>

          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex shrink-0 items-center gap-1 rounded-md border border-[var(--border-subtle)] px-2 py-1 text-[11px] font-medium text-[var(--ink-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--ink-primary)] transition-colors cursor-pointer"
          >
            {copied ? (
              <>
                <Check className="h-3 w-3 text-[var(--accent-ok)]" aria-hidden="true" />
                <span className="text-[var(--accent-ok)]">{locale === 'zh' ? '已复制' : 'Copied'}</span>
              </>
            ) : (
              <>
                <Copy className="h-3 w-3" aria-hidden="true" />
                <span>{locale === 'zh' ? '复制问法' : 'Prompt'}</span>
              </>
            )}
          </button>
        </div>
      </div>
    </article>
  );
}

/** 紧凑索引列表行 */
export function TermTableRow({ term, locale, onOpen }: TermCardProps) {
  const domain = DOMAIN_MAP.get(term.domain);
  const kind = KIND_MAP.get(term.kind);
  const accent = domain?.accent ?? '#161618';

  return (
    <button
      type="button"
      onClick={() => onOpen(term)}
      className="grid w-full grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)_auto] sm:grid-cols-[44px_minmax(0,1.4fr)_minmax(0,1.1fr)_minmax(0,2fr)_72px] items-center gap-3 border-b border-[var(--border-subtle)] px-4 py-3 text-left transition-colors hover:bg-[var(--bg-surface)] cursor-pointer"
    >
      <span className="hidden sm:inline font-code text-xs text-[var(--ink-muted)]">
        {String(term.id).padStart(3, '0')}
      </span>
      <div className="min-w-0">
        <div className="truncate font-editorial text-base font-semibold text-[var(--ink-primary)]">
          {term.en}
        </div>
        <div className="truncate text-xs text-[var(--ink-secondary)]">{term.zh}</div>
      </div>
      <div className="flex items-center gap-1.5 min-w-0 text-xs text-[var(--ink-secondary)]">
        <span className="h-1.5 w-1.5 shrink-0 rounded-full" style={{ backgroundColor: accent }} aria-hidden="true" />
        <span className="truncate">{locale === 'zh' ? domain?.nameZh : domain?.nameEn}</span>
      </div>
      <div className="hidden sm:block truncate text-xs text-[var(--ink-secondary)]">
        {term.summary}
      </div>
      <div className="flex items-center justify-end gap-2 font-code text-xs text-[var(--ink-muted)]">
        <span className="hidden sm:inline text-[10px]">{locale === 'zh' ? kind?.nameZh : kind?.nameEn}</span>
        <span>{term.mentions}×</span>
      </div>
    </button>
  );
}
