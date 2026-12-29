import { memo, useEffect } from 'react';
import { AlertCircle, Check, Copy, Play, Plus, Sparkles } from 'lucide-react';
import { DOMAIN_MAP, KIND_MAP } from '@/data/catalog';
import { hasTermClip } from '@/data/termClips';
import { useCopyFeedback } from '@/lib/useCopyFeedback';
import type { Term } from '@/schema/term';
import { TermDemo } from './demos/registry';

interface TermCardProps {
  term: Term;
  locale: 'zh' | 'en';
  onOpen: (term: Term) => void;
  inBasket?: boolean;
  onToggleBasket?: (slug: string) => void;
}

export const TermCard = memo(function TermCard({
  term,
  locale,
  onOpen,
  inBasket = false,
  onToggleBasket,
}: TermCardProps) {
  const { copy, status: copyStatus, reset: resetCopy } = useCopyFeedback();
  const domain = DOMAIN_MAP.get(term.domain);
  const kind = KIND_MAP.get(term.kind);
  const accent = domain?.accent ?? '#161618';
  const isCustomLab = term.demo.engine === 'custom';
  const hasClip = hasTermClip(term.slug);
  const termName = locale === 'zh' ? term.zh : term.en;
  const copied = copyStatus === 'copied';
  const failed = copyStatus === 'failed';

  useEffect(() => {
    resetCopy();
  }, [locale, term.slug, resetCopy]);

  const handleCopy = async (event: React.MouseEvent) => {
    event.stopPropagation();
    await copy(term.promptExample);
  };

  const handleToggleBasket = (event: React.MouseEvent) => {
    event.stopPropagation();
    onToggleBasket?.(term.slug);
  };

  return (
    <article className="ow-specimen-card group flex flex-col rounded-[14px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] hover:border-[var(--border-strong)]">
      <div className="relative overflow-hidden rounded-t-[13px]">
        <div
          onClick={() => onOpen(term)}
          className="cursor-pointer"
        >
          <TermDemo term={term} accent={accent} mode="card" locale={locale} />
        </div>
        {isCustomLab && (
          <span
            className="pointer-events-none absolute left-2.5 top-2.5 inline-flex items-center gap-1 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2 py-0.5 text-[10px] font-medium text-[var(--ink-secondary)] opacity-90 group-hover:opacity-100 transition-opacity"
          >
            <Sparkles className="h-2.5 w-2.5" style={{ color: accent }} aria-hidden="true" />
            <span>{locale === 'zh' ? '实验室' : 'Lab'}</span>
          </span>
        )}
        {onToggleBasket && (
          <button
            type="button"
            aria-pressed={inBasket}
            aria-label={
              locale === 'zh'
                ? inBasket
                  ? `从词囊移除 ${termName}`
                  : `将 ${termName} 加入词囊`
                : inBasket
                  ? `Remove ${termName} from basket`
                  : `Add ${termName} to basket`
            }
            onClick={handleToggleBasket}
            className={`absolute right-2.5 top-2.5 z-10 inline-flex h-6 items-center gap-1 rounded-full border px-2 text-[10.5px] font-medium backdrop-blur-xs transition-all cursor-pointer active:scale-95 ${
              inBasket
                ? 'border-transparent bg-[var(--accent-brand)] text-white shadow-xs'
                : 'border-[var(--border-subtle)] bg-[color-mix(in_srgb,var(--bg-surface)_90%,transparent)] text-[var(--ink-secondary)] opacity-90 hover:border-[var(--border-strong)] hover:text-[var(--ink-primary)] group-hover:opacity-100'
            }`}
          >
            {inBasket ? (
              <>
                <Check className="h-2.5 w-2.5" aria-hidden="true" />
                <span>{locale === 'zh' ? '已加入' : 'Added'}</span>
              </>
            ) : (
              <>
                <Plus className="h-2.5 w-2.5" aria-hidden="true" />
                <span>{locale === 'zh' ? '词囊' : 'Basket'}</span>
              </>
            )}
          </button>
        )}
      </div>

      <div className="flex flex-1 flex-col p-4">
        <div className="mb-2 flex items-center justify-between gap-2 text-[11px]">
          <span className="inline-flex min-w-0 items-center gap-1.5 text-[var(--ink-secondary)]">
            <span
              className="h-1.5 w-1.5 shrink-0 rounded-full"
              style={{ backgroundColor: accent }}
              aria-hidden="true"
            />
            <span className="truncate font-medium">
              {locale === 'zh' ? domain?.nameZh : domain?.nameEn}
            </span>
          </span>
          <div className="flex shrink-0 items-center gap-1.5">
            {hasClip && (
              <span
                className="inline-flex items-center gap-1 rounded-full border bg-[var(--bg-subtle)] px-1.5 py-0.5 text-[10px] font-medium leading-none text-[var(--ink-secondary)]"
                style={{
                  borderColor: `color-mix(in srgb, ${accent} 34%, var(--border-subtle))`,
                }}
              >
                <Play className="h-2.5 w-2.5 fill-current" style={{ color: accent }} aria-hidden="true" />
                <span>{locale === 'zh' ? '短片' : 'Film'}</span>
              </span>
            )}
            <span className="font-code text-[10.5px] text-[var(--ink-muted)]">
              #{String(term.id).padStart(3, '0')}
            </span>
          </div>
        </div>

        <button
          type="button"
          onClick={() => onOpen(term)}
          className="cursor-pointer text-left"
        >
          <h2 className="font-editorial text-[18.5px] font-semibold leading-snug text-[var(--ink-primary)] transition-colors group-hover:text-[var(--accent-brand)]">
            {locale === 'zh' ? term.zh : term.en}
          </h2>
          {locale === 'zh' && (
            <p className="mt-0.5 truncate text-xs font-medium text-[var(--ink-secondary)]">
              {term.en}
            </p>
          )}
        </button>

        <p className="mt-2.5 line-clamp-3 flex-1 text-xs leading-relaxed text-[var(--ink-secondary)]">
          {term.summary}
        </p>

        <div className="mt-3.5 flex items-center justify-between gap-2 border-t border-[var(--border-subtle)] pt-3">
          <span className="truncate rounded-md border border-[var(--border-subtle)]/70 bg-[var(--bg-subtle)] px-2 py-0.5 text-[10.5px] font-medium text-[var(--ink-secondary)]">
            {locale === 'zh' ? kind?.nameZh : kind?.nameEn}
          </span>

          <button
            type="button"
            onClick={handleCopy}
            className={`inline-flex shrink-0 items-center gap-1 rounded-lg border bg-[var(--bg-canvas)] px-2.5 py-1 text-[11px] font-medium active:scale-95 transition-all cursor-pointer ${
              failed
                ? 'border-[var(--accent-danger)] text-[var(--accent-danger)]'
                : 'border-[var(--border-subtle)] text-[var(--ink-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--ink-primary)]'
            }`}
          >
            {copied ? (
              <>
                <Check className="h-3 w-3 text-[var(--accent-ok)]" aria-hidden="true" />
                <span className="text-[var(--accent-ok)]">{locale === 'zh' ? '已复制' : 'Copied'}</span>
              </>
            ) : failed ? (
              <>
                <AlertCircle className="h-3 w-3 text-[var(--accent-danger)]" aria-hidden="true" />
                <span>{locale === 'zh' ? '复制失败' : 'Copy failed'}</span>
              </>
            ) : (
              <>
                <Copy className="h-3 w-3" aria-hidden="true" />
                <span>{locale === 'zh' ? '复制问法' : 'Prompt'}</span>
              </>
            )}
          </button>
          <span role="status" aria-live="polite" className="sr-only">
            {copied
              ? locale === 'zh'
                ? '已复制到剪贴板'
                : 'Copied to clipboard'
              : failed
                ? locale === 'zh'
                  ? '复制失败，请手动复制'
                  : 'Copy failed, please copy manually'
                : ''}
          </span>
        </div>
      </div>
    </article>
  );
});

/** 紧凑索引列表行 */
export const TermTableRow = memo(function TermTableRow({ term, locale, onOpen }: TermCardProps) {
  const domain = DOMAIN_MAP.get(term.domain);
  const kind = KIND_MAP.get(term.kind);
  const accent = domain?.accent ?? '#161618';

  return (
    <button
      type="button"
      onClick={() => onOpen(term)}
      className="grid w-full grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)] sm:grid-cols-[52px_minmax(0,1.4fr)_minmax(0,1.1fr)_minmax(0,2fr)_116px] items-center gap-3 border-b border-[var(--border-subtle)] last:border-b-0 px-4 py-3 text-left transition-colors hover:bg-[var(--bg-surface)] cursor-pointer"
    >
      <span className="hidden sm:inline font-code text-xs text-[var(--ink-muted)]">
        #{String(term.id).padStart(3, '0')}
      </span>
      <div className="min-w-0">
        <div className="truncate font-editorial text-base font-semibold text-[var(--ink-primary)]">
          {locale === 'zh' ? term.zh : term.en}
        </div>
        {locale === 'zh' && (
          <div className="truncate text-xs text-[var(--ink-secondary)]">
            {term.en}
          </div>
        )}
      </div>
      <div className="flex min-w-0 items-center gap-1.5 text-xs text-[var(--ink-secondary)]">
        <span className="h-1.5 w-1.5 shrink-0 rounded-full" style={{ backgroundColor: accent }} aria-hidden="true" />
        <span className="truncate">{locale === 'zh' ? domain?.nameZh : domain?.nameEn}</span>
      </div>
      <div className="hidden sm:block truncate text-xs text-[var(--ink-secondary)]">
        {term.summary}
      </div>
      <div className="hidden sm:flex items-center justify-end">
        <span className="truncate rounded-md bg-[var(--bg-subtle)] px-2 py-0.5 font-code text-[10.5px] text-[var(--ink-secondary)]">
          {locale === 'zh' ? kind?.nameZh : kind?.nameEn}
        </span>
      </div>
    </button>
  );
});
