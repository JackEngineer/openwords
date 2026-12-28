import { useEffect, useRef, useState } from 'react';
import {
  ArrowUpRight,
  BookOpen,
  Check,
  CheckCircle2,
  ChevronDown,
  Copy,
  Sparkles,
  X,
} from 'lucide-react';
import { DOMAIN_MAP } from '@/data/catalog';
import { copyTextToClipboard } from '@/lib/clipboard';
import { buildRecipePrompt, resolveRecipeTerms } from '@/lib/recipes';
import type { Recipe, Term } from '@/schema/term';

interface RecipeWorkbenchProps {
  /** 全部 16 套场景配方 */
  recipes: readonly Recipe[];
  /** 当前顶部搜索命中的场景配方 */
  matchedRecipes: readonly Recipe[];
  /** 顶部搜索词（用于区分是否处于痛点检索态） */
  query: string;
  /** 手动展开全部配方浏览工作台 */
  open: boolean;
  onClose: () => void;
  locale: 'zh' | 'en';
  onOpenTerm: (term: Term) => void;
}

interface RecipeCardProps {
  recipe: Recipe;
  locale: 'zh' | 'en';
  expanded: boolean;
  onToggle: () => void;
  onOpenTerm: (term: Term) => void;
}

function RecipeCard({
  recipe,
  locale,
  expanded,
  onToggle,
  onOpenTerm,
}: RecipeCardProps) {
  const [copyState, setCopyState] = useState<'idle' | 'copied' | 'failed'>('idle');
  const copyTimerRef = useRef<number | null>(null);
  const isZh = locale === 'zh';

  const clearCopyTimer = () => {
    if (copyTimerRef.current !== null) {
      window.clearTimeout(copyTimerRef.current);
      copyTimerRef.current = null;
    }
  };

  useEffect(() => {
    clearCopyTimer();
    setCopyState('idle');
  }, [locale, recipe.id]);

  useEffect(() => clearCopyTimer, []);
  const title = isZh ? recipe.titleZh : recipe.titleEn;
  const symptom = isZh ? recipe.symptomZh : recipe.symptomEn;
  const steps = isZh ? recipe.stepsZh : recipe.stepsEn;
  const verify = isZh ? recipe.verifyZh : recipe.verifyEn;
  const recipeTerms = resolveRecipeTerms(recipe, locale);
  const primaryDomain = DOMAIN_MAP.get(recipe.domains[0]!);
  const accent = primaryDomain?.accent ?? '#C84B31';

  const handleCopyPrompt = async () => {
    clearCopyTimer();
    const ok = await copyTextToClipboard(buildRecipePrompt(recipe, locale));
    setCopyState(ok ? 'copied' : 'failed');
    copyTimerRef.current = window.setTimeout(
      () => {
        setCopyState('idle');
        copyTimerRef.current = null;
      },
      ok ? 1800 : 2600,
    );
  };

  const copied = copyState === 'copied';

  return (
    <article
      className={`rounded-xl border bg-[var(--bg-surface)] transition-all ${
        expanded
          ? 'border-[var(--border-strong)] shadow-sm md:col-span-2'
          : 'border-[var(--border-subtle)] hover:border-[var(--border-strong)]'
      }`}
    >
      <button
        type="button"
        aria-expanded={expanded}
        onClick={onToggle}
        className="flex w-full items-start justify-between gap-3 p-3.5 text-left cursor-pointer"
      >
        <div className="min-w-0 flex-1 space-y-1">
          <div className="flex flex-wrap items-center gap-1.5 text-[11px] text-[var(--ink-muted)]">
            {recipe.domains.map((domainId) => {
              const domain = DOMAIN_MAP.get(domainId);
              if (!domain) return null;
              return (
                <span key={domainId} className="inline-flex items-center gap-1 font-medium text-[var(--ink-secondary)]">
                  <span
                    className="h-1.5 w-1.5 rounded-full"
                    style={{ backgroundColor: domain.accent }}
                    aria-hidden="true"
                  />
                  <span>{isZh ? domain.nameZh : domain.nameEn}</span>
                </span>
              );
            })}
            <span aria-hidden="true">·</span>
            <span className="font-code text-[10.5px]">
              {isZh ? `${recipeTerms.length} 词组合` : `${recipeTerms.length} terms`}
            </span>
          </div>

          <h3 className="font-editorial text-[16px] font-semibold leading-snug text-[var(--ink-primary)]">
            {title}
          </h3>
          <p className={`text-xs leading-relaxed text-[var(--ink-secondary)] ${expanded ? '' : 'line-clamp-2'}`}>
            {symptom}
          </p>
        </div>

        <span
          className="mt-0.5 inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[var(--ink-secondary)]"
          aria-hidden="true"
        >
          <ChevronDown
            className={`h-3.5 w-3.5 transition-transform duration-200 ${expanded ? 'rotate-180' : ''}`}
          />
        </span>
      </button>

      {expanded && (
        <div className="space-y-4 border-t border-[var(--border-subtle)] px-3.5 pb-4 pt-3.5">
          {/* 组合词芯片：点击直达对应 TermDialog 交互 Demo */}
          <div className="space-y-2">
            <div className="text-[11px] font-semibold uppercase tracking-wider text-[var(--ink-muted)]">
              {isZh ? '组合术语（点击看交互演示）' : 'Combined Terms (click for live demo)'}
            </div>
            <div className="flex flex-wrap gap-1.5">
              {recipeTerms.map((term) => {
                const termDomain = DOMAIN_MAP.get(term.domain);
                const termAccent = termDomain?.accent ?? accent;
                const isLab = term.demo.engine === 'custom';
                return (
                  <button
                    key={term.slug}
                    type="button"
                    onClick={() => onOpenTerm(term)}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2.5 py-1 text-xs font-medium text-[var(--ink-primary)] hover:border-[var(--border-strong)] hover:bg-[var(--bg-subtle)] transition-colors cursor-pointer"
                  >
                    <span
                      className="h-1.5 w-1.5 shrink-0 rounded-full"
                      style={{ backgroundColor: termAccent }}
                      aria-hidden="true"
                    />
                    <span>{isZh ? term.zh : term.en}</span>
                    {isLab && (
                      <Sparkles
                        className="h-2.5 w-2.5 shrink-0"
                        style={{ color: termAccent }}
                        aria-hidden="true"
                      />
                    )}
                    <ArrowUpRight className="h-3 w-3 shrink-0 text-[var(--ink-muted)]" aria-hidden="true" />
                  </button>
                );
              })}
            </div>
          </div>

          {/* 3 步实操指南 */}
          <div className="space-y-2">
            <div className="text-[11px] font-semibold uppercase tracking-wider text-[var(--ink-muted)]">
              {isZh ? '3 步实操' : '3-Step Playbook'}
            </div>
            <ol className="space-y-1.5">
              {steps.map((step, idx) => (
                <li
                  key={`${recipe.id}-step-${idx}`}
                  className="flex items-start gap-2.5 rounded-lg bg-[var(--bg-canvas)]/70 px-3 py-2 text-xs leading-relaxed text-[var(--ink-primary)]"
                >
                  <span
                    className="mt-0.5 shrink-0 font-code text-[10.5px] font-semibold"
                    style={{ color: accent }}
                  >
                    0{idx + 1}
                  </span>
                  <span>{step}</span>
                </li>
              ))}
            </ol>
          </div>

          {/* 验收线 */}
          <div className="flex items-start gap-2 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-2.5 text-xs leading-relaxed">
            <CheckCircle2
              className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--accent-ok)]"
              aria-hidden="true"
            />
            <div>
              <span className="mr-1.5 font-semibold text-[var(--ink-primary)]">
                {isZh ? '验收线：' : 'Verification:'}
              </span>
              <span className="text-[var(--ink-secondary)]">{verify}</span>
            </div>
          </div>

          {/* 一键复制组合 Prompt */}
          <div className="flex flex-wrap items-center justify-end gap-2.5 pt-0.5">
            {copyState === 'failed' && (
              <span
                role="status"
                aria-live="polite"
                className="text-xs font-medium text-[var(--accent-danger)]"
              >
                {isZh ? '复制失败，请手动复制' : 'Copy failed'}
              </span>
            )}
            <button
              type="button"
              onClick={handleCopyPrompt}
              className="inline-flex h-8 items-center gap-1.5 rounded-lg px-3.5 text-xs font-medium transition-all cursor-pointer active:scale-95"
              style={{
                backgroundColor: copied ? 'var(--accent-ok)' : 'var(--ink-primary)',
                color: copied ? '#FFFFFF' : 'var(--bg-canvas)',
              }}
            >
              {copied ? (
                <>
                  <Check className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{isZh ? '已复制组合 Prompt' : 'Combo Prompt Copied'}</span>
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{isZh ? '一键复制组合 Prompt' : 'Copy Combo Prompt'}</span>
                </>
              )}
            </button>
          </div>
        </div>
      )}
    </article>
  );
}

export function RecipeWorkbench({
  recipes,
  matchedRecipes,
  query,
  open,
  onClose,
  locale,
  onOpenTerm,
}: RecipeWorkbenchProps) {
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const isZh = locale === 'zh';
  const trimmedQuery = query.trim();
  const hasSearchMatch = trimmedQuery.length > 0 && matchedRecipes.length > 0;

  if (!open && !hasSearchMatch) return null;

  const listToShow = hasSearchMatch && !open ? matchedRecipes : open && hasSearchMatch ? matchedRecipes : recipes;
  const isFilteredBySearch = hasSearchMatch;

  return (
    <section
      id="openwords-recipe-workbench"
      aria-label={isZh ? '场景配方工作台' : 'Scenario Recipes Workbench'}
      className="mb-6 rounded-2xl border border-[var(--border-strong)]/80 bg-[color-mix(in_srgb,var(--bg-surface)_85%,var(--bg-canvas))] p-4 shadow-[0_1px_0_0_var(--ring-highlight)_inset] sm:p-5"
    >
      <div className="mb-3.5 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="inline-flex h-6 w-6 items-center justify-center rounded-lg bg-[var(--bg-subtle)] text-[var(--accent-brand)]">
            <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
          </span>
          <h2 className="font-editorial text-base font-semibold text-[var(--ink-primary)]">
            {isFilteredBySearch
              ? isZh
                ? `命中场景配方（${listToShow.length}）`
                : `Matched Recipes (${listToShow.length})`
              : isZh
                ? `场景配方工作台（${listToShow.length}）`
                : `Scenario Recipes (${listToShow.length})`}
          </h2>
        </div>

        {open && (
          <button
            type="button"
            onClick={onClose}
            aria-label={isZh ? '收起场景配方' : 'Close recipes'}
            className="inline-flex h-7 items-center gap-1 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2.5 text-xs font-medium text-[var(--ink-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--ink-primary)] transition-colors cursor-pointer"
          >
            <X className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{isZh ? '收起' : 'Close'}</span>
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
        {listToShow.map((recipe) => {
          const isExpanded = expandedId === recipe.id;
          return (
            <RecipeCard
              key={recipe.id}
              recipe={recipe}
              locale={locale}
              expanded={isExpanded}
              onToggle={() => setExpandedId((prev) => (prev === recipe.id ? null : recipe.id))}
              onOpenTerm={onOpenTerm}
            />
          );
        })}
      </div>
    </section>
  );
}
