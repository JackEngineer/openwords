import { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Check,
  Copy,
  Film,
  Link2,
  Plus,
  X,
} from 'lucide-react';
import { DOMAIN_MAP, getRelatedTerms, KIND_MAP, REPO_URL } from '@/data/catalog';
import { loadTermPrompts } from '@/data/prompts';
import { getTermClip } from '@/data/termClips';
import { formatTermAgentRule } from '@/lib/agentSpec';
import { attachDialogLightDismissFallback } from '@/lib/dialog';
import { useCopyFeedback } from '@/lib/useCopyFeedback';
import type { Term, TermPromptItem } from '@/schema/term';
import { TermDemo } from './demos/registry';

const INTERACTIVE_KEY_TARGET_SELECTOR =
  'input, textarea, select, [contenteditable="true"], [role="slider"]';

function isEditableOrSliderTarget(target: EventTarget | null): boolean {
  if (!(target instanceof Element)) return false;
  if (target instanceof HTMLElement && target.isContentEditable) return true;
  return Boolean(target.closest(INTERACTIVE_KEY_TARGET_SELECTOR));
}

interface TermDialogProps {
  term: Term | null;
  locale: 'zh' | 'en';
  onClose: () => void;
  onSelectTerm: (term: Term) => void;
  onPrev: () => void;
  onNext: () => void;
  inBasket?: boolean;
  onToggleBasket?: (slug: string) => void;
  basketNotice?: string | null;
}

export function TermDialog({
  term,
  locale,
  onClose,
  onSelectTerm,
  onPrev,
  onNext,
  inBasket = false,
  onToggleBasket,
  basketNotice = null,
}: TermDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const { copy, getStatus, lastEvent, reset: resetCopyFeedback } = useCopyFeedback();
  const [promptState, setPromptState] = useState<{
    slug: string;
    items: TermPromptItem[];
  } | null>(null);
  const [activePromptSeq, setActivePromptSeq] = useState<number>(1);
  const [showAllPrompts, setShowAllPrompts] = useState(false);

  useEffect(() => {
    resetCopyFeedback();
  }, [term?.slug, locale, resetCopyFeedback]);

  useEffect(() => {
    if (!term || locale !== 'zh') {
      setPromptState(null);
      return;
    }
    let cancelled = false;
    const targetSlug = term.slug;
    // 切换词条时先清空上一词条的提示词，避免异步加载分片期间串显与误复制
    setPromptState(null);
    setActivePromptSeq(1);
    setShowAllPrompts(false);
    loadTermPrompts(term.domain, targetSlug).then((items) => {
      if (!cancelled) {
        setPromptState({ slug: targetSlug, items });
      }
    });
    return () => {
      cancelled = true;
    };
  }, [term, locale]);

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
      if (event.defaultPrevented) return;
      if (event.altKey || event.metaKey || event.ctrlKey || event.shiftKey) return;
      if (isEditableOrSliderTarget(event.target)) return;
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
  const related = useMemo(() => (term ? getRelatedTerms(term, 4, locale) : []), [term, locale]);
  const promptItems = term && promptState?.slug === term.slug ? promptState.items : [];
  const conceptClip = term ? getTermClip(term.slug) : undefined;

  const copyPrompt = async () => {
    if (!term) return;
    await copy(term.promptExample, 'prompt');
  };

  const copyAgentRule = async () => {
    if (!term) return;
    await copy(formatTermAgentRule(term, locale), 'rule');
  };

  const copyLink = async () => {
    if (!term) return;
    const url = new URL(window.location.href);
    url.searchParams.set('term', term.slug);
    await copy(url.toString(), 'link');
  };

  const copyScenarioPrompt = async (item: TermPromptItem) => {
    await copy(item.prompt, `scenario:${item.id}`);
  };

  const linkStatus = getStatus('link');
  const ruleStatus = getStatus('rule');
  const promptStatus = getStatus('prompt');
  const copyLiveMessage = !lastEvent
    ? ''
    : lastEvent.status === 'failed'
      ? locale === 'zh'
        ? '复制失败，请手动复制'
        : 'Copy failed, please copy manually'
      : locale === 'zh'
        ? '已复制到剪贴板'
        : 'Copied to clipboard';

  const activePromptItem =
    promptItems.find((item) => item.seq === activePromptSeq) ?? promptItems[0] ?? null;

  return (
    <dialog
      ref={dialogRef}
      closedby="any"
      aria-labelledby="term-dialog-title"
      onClose={handleCloseEvent}
    >
      {term && (
        <div className="flex flex-col">
          {/* 顶部领域光学细色带 */}
          <div className="h-1 w-full" style={{ backgroundColor: accent }} aria-hidden="true" />

          {/* 顶部固定档案栏 */}
          <div className="sticky top-0 z-10 flex items-center justify-between gap-3 border-b border-[var(--border-subtle)] bg-[color-mix(in_srgb,var(--bg-surface)_92%,transparent)] backdrop-blur-md px-5 py-3.5 sm:px-7">
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span className="inline-flex items-center gap-1.5 font-medium text-[var(--ink-secondary)]">
                <span
                  className="h-2 w-2 rounded-full ring-2 ring-current/15"
                  style={{ backgroundColor: accent, color: accent }}
                  aria-hidden="true"
                />
                <span>{locale === 'zh' ? domain?.nameZh : domain?.nameEn}</span>
              </span>
              <span className="text-[var(--ink-muted)]">/</span>
              <span className="rounded bg-[var(--bg-subtle)] px-1.5 py-0.5 text-[11px] text-[var(--ink-secondary)]">
                {locale === 'zh' ? kind?.nameZh : kind?.nameEn}
              </span>
              <span className="font-code text-[11px] text-[var(--ink-muted)]">
                #{String(term.id).padStart(3, '0')}
              </span>
            </div>

            <div className="flex items-center gap-1.5">
              {onToggleBasket && (
                <button
                  type="button"
                  aria-pressed={inBasket}
                  onClick={() => onToggleBasket(term.slug)}
                  className={`inline-flex h-8 items-center gap-1.5 rounded-lg border px-2.5 text-xs font-medium transition-colors cursor-pointer ${
                    inBasket
                      ? 'border-transparent bg-[var(--accent-brand)] text-white shadow-xs hover:opacity-92'
                      : 'border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] hover:border-[var(--border-strong)]'
                  }`}
                >
                  {inBasket ? (
                    <>
                      <Check className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>{locale === 'zh' ? '已加入词囊' : 'In basket'}</span>
                    </>
                  ) : (
                    <>
                      <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>{locale === 'zh' ? '加入词囊' : 'Add to basket'}</span>
                    </>
                  )}
                </button>
              )}
              <button
                type="button"
                onClick={copyLink}
                className={`inline-flex h-8 items-center gap-1.5 rounded-lg border bg-[var(--bg-canvas)] px-2.5 text-xs font-medium transition-colors cursor-pointer ${
                  linkStatus === 'failed'
                    ? 'border-[var(--accent-danger)] text-[var(--accent-danger)]'
                    : 'border-[var(--border-subtle)] text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] hover:border-[var(--border-strong)]'
                }`}
              >
                {linkStatus === 'copied' ? (
                  <Check className="h-3.5 w-3.5 text-[var(--accent-ok)]" aria-hidden="true" />
                ) : linkStatus === 'failed' ? (
                  <AlertCircle className="h-3.5 w-3.5 text-[var(--accent-danger)]" aria-hidden="true" />
                ) : (
                  <Link2 className="h-3.5 w-3.5" aria-hidden="true" />
                )}
                <span className={linkStatus === 'copied' ? 'text-[var(--accent-ok)]' : undefined}>
                  {linkStatus === 'copied'
                    ? locale === 'zh'
                      ? '已复制链接'
                      : 'Copied'
                    : linkStatus === 'failed'
                      ? locale === 'zh'
                        ? '复制失败'
                        : 'Copy failed'
                      : locale === 'zh'
                        ? '分享'
                        : 'Share'}
                </span>
              </button>
              <form method="dialog">
                <button
                  type="submit"
                  aria-label={locale === 'zh' ? '关闭详情' : 'Close dialog'}
                  className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] hover:border-[var(--border-strong)] transition-colors cursor-pointer"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              </form>
            </div>
          </div>

          {/* 复制结果读屏器状态播报 */}
          <span role="status" aria-live="polite" className="sr-only">
            {copyLiveMessage}
          </span>

          {/* 词囊上限轻提示（保证原生 dialog Top Layer 内可见） */}
          {basketNotice && (
            <div
              role="status"
              aria-live="polite"
              className="border-b border-[color-mix(in_srgb,var(--accent-warn)_35%,var(--border-subtle))] bg-[color-mix(in_srgb,var(--accent-warn)_10%,var(--bg-surface))] px-5 py-2 text-xs font-medium text-[var(--ink-primary)] sm:px-7"
            >
              {basketNotice}
            </div>
          )}

          {/* 主体 */}
          <div className="space-y-6 p-5 sm:p-7">
            <div>
              <h1
                id="term-dialog-title"
                className="font-editorial text-2xl font-semibold tracking-tight text-[var(--ink-primary)] sm:text-[32px] leading-tight"
              >
                {locale === 'zh' ? term.zh : term.en}
              </h1>
              {locale === 'zh' && (
                <p className="mt-1 text-base font-medium text-[var(--ink-secondary)]">
                  {term.en}
                </p>
              )}
            </div>

            {/* 交互动画舞台 */}
            <TermDemo term={term} accent={accent} mode="detail" locale={locale} />

            {/* 概念短片示范（仅命中短片的词条展示，首屏零预加载流量） */}
            {conceptClip && (
              <section
                aria-label={locale === 'zh' ? '概念短片示范' : 'Concept Film'}
                className="overflow-hidden rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)]/70 p-4 sm:p-4.5"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex min-w-0 flex-wrap items-center gap-2">
                    <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-[var(--ink-muted)]">
                      <Film className="h-3.5 w-3.5 shrink-0" style={{ color: accent }} aria-hidden="true" />
                      <span>{locale === 'zh' ? '概念短片示范' : 'Concept Film'}</span>
                    </span>
                    <span className="text-[var(--ink-muted)]" aria-hidden="true">·</span>
                    <h2 className="truncate font-editorial text-sm font-semibold text-[var(--ink-primary)]">
                      {locale === 'zh' ? conceptClip.titleZh : conceptClip.titleEn}
                    </h2>
                  </div>
                  <span className="shrink-0 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2 py-0.5 font-code text-[11px] text-[var(--ink-secondary)]">
                    {conceptClip.durationLabel}
                  </span>
                </div>

                <div className="mt-3 aspect-video overflow-hidden rounded-xl border border-[var(--border-subtle)] bg-black shadow-[var(--shadow-stage-inset)]">
                  <video
                    key={conceptClip.slug}
                    src={conceptClip.src}
                    poster={conceptClip.poster}
                    controls
                    playsInline
                    preload="metadata"
                    aria-label={
                      locale === 'zh'
                        ? `${term.zh} 概念短片：${conceptClip.titleZh}`
                        : `${term.en} concept film: ${conceptClip.titleEn}`
                    }
                    className="h-full w-full object-cover"
                  />
                </div>

                <p className="mt-2.5 text-xs leading-relaxed text-[var(--ink-secondary)]">
                  {locale === 'zh' ? conceptClip.captionZh : conceptClip.captionEn}
                </p>
              </section>
            )}

            {/* 解释 + AI 提问匣 */}
            <div className="grid gap-5 md:grid-cols-2">
              <div className="flex flex-col justify-between rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)]/60 p-4.5">
                <div className="space-y-2">
                  <h2 className="text-[11px] font-semibold uppercase tracking-wider text-[var(--ink-muted)]">
                    {locale === 'zh' ? '通俗解释' : 'Definition'}
                  </h2>
                  <p className="text-sm leading-relaxed text-[var(--ink-primary)]">{term.summary}</p>
                </div>
                <div className="flex flex-wrap gap-1.5 pt-3.5">
                  {term.tags.map((tag) => (
                    <span
                      key={tag}
                      className="rounded-md border border-[var(--border-subtle)]/70 bg-[var(--bg-surface)] px-2 py-0.5 text-[11px] font-medium text-[var(--ink-secondary)]"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </div>

              <div
                className="relative flex flex-col justify-between overflow-hidden rounded-2xl border bg-[var(--bg-canvas)] p-4.5 shadow-[0_1px_0_0_var(--ring-highlight)_inset]"
                style={{
                  borderColor: `color-mix(in srgb, ${accent} 32%, var(--border-subtle))`,
                }}
              >
                <div>
                  <div className="mb-2.5 flex items-center justify-between gap-2">
                    <h2 className="text-[11px] font-semibold uppercase tracking-wider text-[var(--ink-muted)]">
                      {locale === 'zh' ? '直接这样问 AI' : 'Ask AI like this'}
                    </h2>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={copyAgentRule}
                        className={`inline-flex items-center gap-1 rounded-lg border bg-[var(--bg-surface)] px-2 py-1 text-[11px] font-medium active:scale-95 transition-all cursor-pointer ${
                          ruleStatus === 'failed'
                            ? 'border-[var(--accent-danger)] text-[var(--accent-danger)]'
                            : 'border-[var(--border-subtle)] text-[var(--ink-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--ink-primary)]'
                        }`}
                      >
                        {ruleStatus === 'copied' ? (
                          <>
                            <Check className="h-3 w-3 text-[var(--accent-ok)]" aria-hidden="true" />
                            <span className="text-[var(--accent-ok)]">{locale === 'zh' ? '已复制规则' : 'Rule copied'}</span>
                          </>
                        ) : ruleStatus === 'failed' ? (
                          <>
                            <AlertCircle className="h-3 w-3 text-[var(--accent-danger)]" aria-hidden="true" />
                            <span>{locale === 'zh' ? '复制失败' : 'Copy failed'}</span>
                          </>
                        ) : (
                          <>
                            <Copy className="h-3 w-3" aria-hidden="true" />
                            <span>{locale === 'zh' ? 'Agent 规则' : 'Agent rule'}</span>
                          </>
                        )}
                      </button>
                      <button
                        type="button"
                        onClick={copyPrompt}
                        className={`inline-flex items-center gap-1 rounded-lg border bg-[var(--bg-surface)] px-2.5 py-1 text-[11px] font-medium active:scale-95 transition-all cursor-pointer ${
                          promptStatus === 'failed'
                            ? 'border-[var(--accent-danger)] text-[var(--accent-danger)]'
                            : 'border-[var(--border-subtle)] text-[var(--ink-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--ink-primary)]'
                        }`}
                      >
                        {promptStatus === 'copied' ? (
                          <>
                            <Check className="h-3 w-3 text-[var(--accent-ok)]" aria-hidden="true" />
                            <span className="text-[var(--accent-ok)]">{locale === 'zh' ? '已复制' : 'Copied'}</span>
                          </>
                        ) : promptStatus === 'failed' ? (
                          <>
                            <AlertCircle className="h-3 w-3 text-[var(--accent-danger)]" aria-hidden="true" />
                            <span>{locale === 'zh' ? '复制失败' : 'Copy failed'}</span>
                          </>
                        ) : (
                          <>
                            <Copy className="h-3 w-3" aria-hidden="true" />
                            <span>{locale === 'zh' ? '复制' : 'Copy'}</span>
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                  <p className="text-sm leading-relaxed text-[var(--ink-primary)]">
                    “{term.promptExample}”
                  </p>
                </div>
              </div>
            </div>

            {/* 实战提示词库（中文 5 个业务场景懒加载；英文严守零汉字） */}
            {locale === 'zh' && promptItems.length > 0 ? (
              <section
                aria-label="实战提示词库"
                className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)]/70 p-4.5"
              >
                <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <h2 className="text-[11px] font-semibold uppercase tracking-wider text-[var(--ink-muted)]">
                      实战提示词库
                    </h2>
                    <span className="rounded bg-[var(--bg-subtle)] px-1.5 py-0.5 font-code text-[10px] text-[var(--ink-secondary)]">
                      {promptItems.length} 个业务场景
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setShowAllPrompts((prev) => !prev)}
                    className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 py-1 text-[11px] font-medium text-[var(--ink-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--ink-primary)] transition-colors cursor-pointer"
                  >
                    {showAllPrompts ? '收起为切换视图' : '展开全部'}
                  </button>
                </div>

                {!showAllPrompts && (
                  <div className="mb-3 flex flex-wrap gap-1.5">
                    {promptItems.map((item) => {
                      const active = item.seq === activePromptItem?.seq;
                      return (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => setActivePromptSeq(item.seq)}
                          className="inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs transition-colors cursor-pointer"
                          style={{
                            borderColor: active ? accent : 'var(--border-subtle)',
                            backgroundColor: active
                              ? `color-mix(in srgb, ${accent} 12%, var(--bg-surface))`
                              : 'var(--bg-surface)',
                            color: active ? 'var(--ink-primary)' : 'var(--ink-secondary)',
                          }}
                        >
                          <span className="font-code text-[10px]" style={{ color: active ? accent : 'var(--ink-muted)' }}>
                            0{item.seq}
                          </span>
                          <span className="max-w-[180px] truncate font-medium">{item.scenario}</span>
                        </button>
                      );
                    })}
                  </div>
                )}

                <div className="space-y-2.5">
                  {(showAllPrompts ? promptItems : activePromptItem ? [activePromptItem] : []).map((item) => (
                    <div
                      key={item.id}
                      className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3.5"
                    >
                      <div className="mb-2 flex items-center justify-between gap-2">
                        <div className="flex min-w-0 items-center gap-2">
                          <span className="shrink-0 font-code text-[10px] text-[var(--ink-muted)]">
                            {item.id}
                          </span>
                          <span className="truncate text-xs font-semibold text-[var(--ink-primary)]">
                            {item.scenario}
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={() => copyScenarioPrompt(item)}
                          className={`inline-flex shrink-0 items-center gap-1 rounded-lg border bg-[var(--bg-canvas)] px-2.5 py-1 text-[11px] font-medium active:scale-95 transition-all cursor-pointer ${
                            getStatus(`scenario:${item.id}`) === 'failed'
                              ? 'border-[var(--accent-danger)] text-[var(--accent-danger)]'
                              : 'border-[var(--border-subtle)] text-[var(--ink-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--ink-primary)]'
                          }`}
                        >
                          {getStatus(`scenario:${item.id}`) === 'copied' ? (
                            <>
                              <Check className="h-3 w-3 text-[var(--accent-ok)]" aria-hidden="true" />
                              <span className="text-[var(--accent-ok)]">已复制</span>
                            </>
                          ) : getStatus(`scenario:${item.id}`) === 'failed' ? (
                            <>
                              <AlertCircle className="h-3 w-3 text-[var(--accent-danger)]" aria-hidden="true" />
                              <span>复制失败</span>
                            </>
                          ) : (
                            <>
                              <Copy className="h-3 w-3" aria-hidden="true" />
                              <span>复制</span>
                            </>
                          )}
                        </button>
                      </div>
                      <p className="text-[13px] leading-relaxed text-[var(--ink-secondary)]">
                        {item.prompt}
                      </p>
                    </div>
                  ))}
                </div>
              </section>
            ) : locale === 'en' ? (
              <p className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)]/50 px-3.5 py-2.5 text-xs text-[var(--ink-muted)]">
                5 scenario-based prompt templates are currently available in Chinese mode.
              </p>
            ) : null}

            {/* 参考与编辑 */}
            <div className="flex flex-wrap items-center justify-end gap-4 border-t border-[var(--border-subtle)] pt-4 text-xs">
              {term.sourceUrl && (
                <a
                  href={term.sourceUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 font-medium text-[var(--ink-secondary)] hover:text-[var(--accent-brand)] transition-colors"
                >
                  <span>{locale === 'zh' ? '参考链接' : 'Reference'}</span>
                  <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              )}
              <a
                href={`${REPO_URL}/edit/main/data/terms/${term.domain}.json`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 font-medium text-[var(--ink-secondary)] hover:text-[var(--accent-brand)] transition-colors"
              >
                <span>{locale === 'zh' ? '改进词条' : 'Edit on GitHub'}</span>
                <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
            </div>

            {/* 相关术语 */}
            {related.length > 0 && (
              <div className="border-t border-[var(--border-subtle)] pt-4">
                <h2 className="mb-3 text-[11px] font-semibold uppercase tracking-wider text-[var(--ink-muted)]">
                  {locale === 'zh' ? '相关词条' : 'Related terms'}
                </h2>
                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
                  {related.map((rel) => {
                    const relAccent = DOMAIN_MAP.get(rel.domain)?.accent ?? '#161618';
                    return (
                      <button
                        key={rel.id}
                        type="button"
                        onClick={() => onSelectTerm(rel)}
                        className="group rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3 text-left hover:border-[var(--border-strong)] hover:bg-[var(--bg-surface)] transition-all cursor-pointer"
                      >
                        <div className="flex items-center justify-between gap-1.5">
                          <div className="flex min-w-0 items-center gap-1.5">
                            <span
                              className="h-1.5 w-1.5 shrink-0 rounded-full"
                              style={{ backgroundColor: relAccent }}
                              aria-hidden="true"
                            />
                            <span className="truncate font-editorial text-sm font-semibold text-[var(--ink-primary)] group-hover:text-[var(--accent-brand)] transition-colors">
                              {locale === 'zh' ? rel.zh : rel.en}
                            </span>
                          </div>
                          <span className="shrink-0 font-code text-[10px] text-[var(--ink-muted)]">
                            #{String(rel.id).padStart(3, '0')}
                          </span>
                        </div>
                        {locale === 'zh' && (
                          <div className="mt-0.5 truncate text-[11px] text-[var(--ink-secondary)]">
                            {rel.en}
                          </div>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          {/* 底部上下词切换 */}
          <div className="flex items-center justify-between border-t border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-5 py-3.5 sm:px-7">
            <button
              type="button"
              onClick={onPrev}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3.5 py-1.5 text-xs font-medium text-[var(--ink-secondary)] shadow-[0_1px_0_0_var(--ring-highlight)_inset] hover:text-[var(--ink-primary)] hover:border-[var(--border-strong)] transition-colors cursor-pointer"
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
              className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3.5 py-1.5 text-xs font-medium text-[var(--ink-secondary)] shadow-[0_1px_0_0_var(--ring-highlight)_inset] hover:text-[var(--ink-primary)] hover:border-[var(--border-strong)] transition-colors cursor-pointer"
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
