import { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Check,
  Copy,
  Link2,
  X,
} from 'lucide-react';
import { DOMAIN_MAP, getRelatedTerms, KIND_MAP, REPO_URL } from '@/data/catalog';
import { attachDialogLightDismissFallback } from '@/lib/dialog';
import type { Term } from '@/schema/term';
import { TermDemo } from './demos/registry';

interface TermDialogProps {
  term: Term | null;
  locale: 'zh' | 'en';
  onClose: () => void;
  onSelectTerm: (term: Term) => void;
  onFilterAuthor: (author: string) => void;
  onPrev: () => void;
  onNext: () => void;
}

export function TermDialog({
  term,
  locale,
  onClose,
  onSelectTerm,
  onFilterAuthor,
  onPrev,
  onNext,
}: TermDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [copiedPrompt, setCopiedPrompt] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    return attachDialogLightDismissFallback(dialog);
  }, []);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (term) {
      if (!dialog.open) {
        dialog.showModal();
      }
      dialog.scrollTop = 0;
    } else if (dialog.open) {
      dialog.close();
    }
  }, [term]);

  useEffect(() => {
    if (!term) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'ArrowLeft') onPrev();
      if (event.key === 'ArrowRight') onNext();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [term, onPrev, onNext]);

  const handleCloseEvent = () => {
    const dialog = dialogRef.current;
    if (dialog) dialog.returnValue = '';
    onClose();
  };

  const domain = term ? DOMAIN_MAP.get(term.domain) : undefined;
  const kind = term ? KIND_MAP.get(term.kind) : undefined;
  const accent = domain?.accent ?? '#161618';
  const related = term ? getRelatedTerms(term, 4) : [];

  const copyPrompt = async () => {
    if (!term) return;
    try {
      await navigator.clipboard.writeText(term.promptExample);
      setCopiedPrompt(true);
      window.setTimeout(() => setCopiedPrompt(false), 1600);
    } catch {
      // 忽略异常
    }
  };

  const copyLink = async () => {
    if (!term) return;
    try {
      const url = new URL(window.location.href);
      url.searchParams.set('term', term.slug);
      await navigator.clipboard.writeText(url.toString());
      setCopiedLink(true);
      window.setTimeout(() => setCopiedLink(false), 1600);
    } catch {
      // 忽略异常
    }
  };

  return (
    <dialog
      ref={dialogRef}
      closedby="any"
      aria-labelledby="term-dialog-title"
      onClose={handleCloseEvent}
    >
      {term && (
        <div className="flex flex-col">
          {/* 顶部栏 */}
          <div className="sticky top-0 z-10 flex items-center justify-between gap-3 border-b border-[var(--border-subtle)] bg-[var(--bg-surface)] px-5 py-3.5 sm:px-7">
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span className="inline-flex items-center gap-1.5 font-medium text-[var(--ink-secondary)]">
                <span className="h-2 w-2 rounded-full" style={{ backgroundColor: accent }} aria-hidden="true" />
                <span>{locale === 'zh' ? domain?.nameZh : domain?.nameEn}</span>
              </span>
              <span className="text-[var(--ink-muted)]">/</span>
              <span className="text-[var(--ink-muted)]">{locale === 'zh' ? kind?.nameZh : kind?.nameEn}</span>
              <span className="font-code text-[var(--ink-muted)]">#{String(term.id).padStart(3, '0')}</span>
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={copyLink}
                className="inline-flex items-center gap-1 rounded-md border border-[var(--border-subtle)] px-2.5 py-1 text-xs font-medium text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] hover:border-[var(--border-strong)] cursor-pointer"
              >
                {copiedLink ? <Check className="h-3.5 w-3.5 text-[var(--accent-ok)]" aria-hidden="true" /> : <Link2 className="h-3.5 w-3.5" aria-hidden="true" />}
                <span>{copiedLink ? (locale === 'zh' ? '已复制链接' : 'Copied') : (locale === 'zh' ? '分享' : 'Share')}</span>
              </button>
              <form method="dialog">
                <button
                  type="submit"
                  aria-label={locale === 'zh' ? '关闭详情' : 'Close dialog'}
                  className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-[var(--border-subtle)] text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] hover:border-[var(--border-strong)] cursor-pointer"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              </form>
            </div>
          </div>

          {/* 主体 */}
          <div className="space-y-6 p-5 sm:p-7">
            <div>
              <h1
                id="term-dialog-title"
                className="font-editorial text-2xl font-semibold tracking-tight text-[var(--ink-primary)] sm:text-3xl"
              >
                {term.en}
              </h1>
              <p className="mt-1 text-base font-medium text-[var(--ink-secondary)]">{term.zh}</p>
            </div>

            {/* 交互动画舞台 */}
            <TermDemo term={term} accent={accent} mode="detail" locale={locale} />

            {/* 解释 + AI 提问示例 */}
            <div className="grid gap-5 md:grid-cols-2">
              <div className="space-y-2">
                <h2 className="text-xs font-semibold uppercase tracking-wide text-[var(--ink-muted)]">
                  {locale === 'zh' ? '通俗解释' : 'Definition'}
                </h2>
                <p className="text-sm leading-relaxed text-[var(--ink-primary)]">{term.summary}</p>
                <div className="flex flex-wrap gap-1.5 pt-2">
                  {term.tags.map((tag) => (
                    <span
                      key={tag}
                      className="rounded-md bg-[var(--bg-subtle)] px-2 py-0.5 text-[11px] text-[var(--ink-secondary)]"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </div>

              <div className="flex flex-col justify-between rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-4">
                <div>
                  <div className="mb-2 flex items-center justify-between gap-2">
                    <h2 className="text-xs font-semibold uppercase tracking-wide text-[var(--ink-muted)]">
                      {locale === 'zh' ? '直接这样问 AI' : 'Ask AI like this'}
                    </h2>
                    <button
                      type="button"
                      onClick={copyPrompt}
                      className="inline-flex items-center gap-1 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2 py-1 text-[11px] font-medium text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] cursor-pointer"
                    >
                      {copiedPrompt ? (
                        <>
                          <Check className="h-3 w-3 text-[var(--accent-ok)]" aria-hidden="true" />
                          <span className="text-[var(--accent-ok)]">{locale === 'zh' ? '已复制' : 'Copied'}</span>
                        </>
                      ) : (
                        <>
                          <Copy className="h-3 w-3" aria-hidden="true" />
                          <span>{locale === 'zh' ? '复制' : 'Copy'}</span>
                        </>
                      )}
                    </button>
                  </div>
                  <p className="text-sm leading-relaxed text-[var(--ink-primary)]">
                    “{term.promptExample}”
                  </p>
                </div>
              </div>
            </div>

            {/* 来源与作者 */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--border-subtle)] pt-4 text-xs">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-[var(--ink-muted)]">
                  {locale === 'zh' ? '社区提及' : 'Mentioned by'} ({term.mentions}×):
                </span>
                {term.authors.map((author) => (
                  <button
                    key={author}
                    type="button"
                    onClick={() => onFilterAuthor(author)}
                    className="rounded-full border border-[var(--border-subtle)] px-2.5 py-0.5 font-medium text-[var(--ink-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--ink-primary)] cursor-pointer"
                  >
                    {author}
                  </button>
                ))}
              </div>
              <div className="flex items-center gap-4">
                <a
                  href={term.sourceUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 font-medium text-[var(--ink-secondary)] hover:text-[var(--accent-brand)]"
                >
                  <span>{locale === 'zh' ? '查看原帖' : 'Source post'}</span>
                  <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
                <a
                  href={`${REPO_URL}/edit/main/data/terms/${term.domain}.json`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 font-medium text-[var(--ink-secondary)] hover:text-[var(--accent-brand)]"
                >
                  <span>{locale === 'zh' ? '改进词条' : 'Edit on GitHub'}</span>
                  <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              </div>
            </div>

            {/* 相关术语 */}
            {related.length > 0 && (
              <div className="border-t border-[var(--border-subtle)] pt-4">
                <h2 className="mb-3 text-xs font-semibold uppercase tracking-wide text-[var(--ink-muted)]">
                  {locale === 'zh' ? '相关词条' : 'Related terms'}
                </h2>
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-4">
                  {related.map((rel) => {
                    const relAccent = DOMAIN_MAP.get(rel.domain)?.accent ?? '#161618';
                    return (
                      <button
                        key={rel.id}
                        type="button"
                        onClick={() => onSelectTerm(rel)}
                        className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-2.5 text-left hover:border-[var(--border-strong)] transition-colors cursor-pointer"
                      >
                        <div className="flex items-center gap-1.5">
                          <span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: relAccent }} aria-hidden="true" />
                          <span className="truncate font-editorial text-sm font-semibold text-[var(--ink-primary)]">
                            {rel.en}
                          </span>
                        </div>
                        <div className="mt-0.5 truncate text-[11px] text-[var(--ink-secondary)]">{rel.zh}</div>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          {/* 底部上下词切换 */}
          <div className="flex items-center justify-between border-t border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-5 py-3 sm:px-7">
            <button
              type="button"
              onClick={onPrev}
              className="inline-flex items-center gap-1.5 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-1.5 text-xs font-medium text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] hover:border-[var(--border-strong)] cursor-pointer"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{locale === 'zh' ? '上一个' : 'Previous'}</span>
            </button>
            <span className="hidden sm:inline font-code text-[11px] text-[var(--ink-muted)]">
              ← / → {locale === 'zh' ? '快速切换' : 'navigate'} · Esc {locale === 'zh' ? '关闭' : 'close'}
            </span>
            <button
              type="button"
              onClick={onNext}
              className="inline-flex items-center gap-1.5 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-1.5 text-xs font-medium text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] hover:border-[var(--border-strong)] cursor-pointer"
            >
              <span>{locale === 'zh' ? '下一个' : 'Next'}</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>
      )}
    </dialog>
  );
}
