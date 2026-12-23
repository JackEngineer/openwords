import { useCallback, useDeferredValue, useEffect, useMemo, useRef, useState } from 'react';
import { FilterBar } from '@/components/FilterBar';
import { Footer } from '@/components/Footer';
import { Header } from '@/components/Header';
import { Hero } from '@/components/Hero';
import { TermCard, TermTableRow } from '@/components/TermCard';
import { TermDialog } from '@/components/TermDialog';
import { ContributeDialog } from '@/components/ContributeDialog';
import { getTerms, TERM_BY_SLUG } from '@/data/catalog';
import {
  countByDomain,
  countByKind,
  filterTerms,
  INITIAL_FILTER,
  readUrlState,
  writeUrlState,
  type FilterState,
  type ViewMode,
} from '@/lib/filterTerms';
import { subscribeColorSchemeStorage } from '@/lib/theme';
import type { Term } from '@/schema/term';

export default function App() {
  const initial = useMemo(() => readUrlState(), []);
  const [filter, setFilter] = useState<FilterState>(initial.filter);
  const [viewMode, setViewMode] = useState<ViewMode>('grid');
  const [locale, setLocale] = useState<'zh' | 'en'>('zh');
  const [activeSlug, setActiveSlug] = useState<string | null>(() =>
    initial.termSlug && TERM_BY_SLUG.has(initial.termSlug) ? initial.termSlug : null,
  );
  const [contributeOpen, setContributeOpen] = useState(false);

  const searchInputRef = useRef<HTMLInputElement>(null);

  const terms = useMemo(() => getTerms(locale), [locale]);
  const activeTerm = useMemo(
    () => (activeSlug ? terms.find((t) => t.slug === activeSlug) ?? null : null),
    [activeSlug, terms],
  );

  // 同步文档 lang 与标题
  useEffect(() => {
    document.documentElement.lang = locale === 'zh' ? 'zh-CN' : 'en';
    document.title =
      locale === 'zh'
        ? 'OpenWords — 专业词汇活体图鉴'
        : 'OpenWords — Interactive Visual Lexicon';
  }, [locale]);

  // 多标签页主题同步
  useEffect(() => subscribeColorSchemeStorage(), []);

  // URL query 双向同步
  useEffect(() => {
    writeUrlState(filter, activeSlug);
  }, [filter, activeSlug]);

  // ⌘K / Ctrl+K 快速聚焦搜索
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        window.setTimeout(() => {
          searchInputRef.current?.focus();
        }, 20);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const deferredQuery = useDeferredValue(filter.query);
  const deferredFilter = useMemo(
    () => (deferredQuery === filter.query ? filter : { ...filter, query: deferredQuery }),
    [filter, deferredQuery],
  );

  const filteredTerms = useMemo(() => filterTerms(terms, deferredFilter), [terms, deferredFilter]);
  const domainCounts = useMemo(() => countByDomain(terms, deferredFilter), [terms, deferredFilter]);
  const kindCounts = useMemo(() => countByKind(terms, deferredFilter), [terms, deferredFilter]);

  const handleResetFilter = useCallback(() => setFilter(INITIAL_FILTER), []);
  const handleToggleLocale = useCallback(() => setLocale((l) => (l === 'zh' ? 'en' : 'zh')), []);
  const handleOpenContribute = useCallback(() => setContributeOpen(true), []);

  const handleOpenTerm = useCallback((term: Term) => {
    const update = () => setActiveSlug(term.slug);
    if (document.startViewTransition) {
      document.startViewTransition(update);
    } else {
      update();
    }
  }, []);

  const handlePrevTerm = useCallback(() => {
    if (!activeTerm || filteredTerms.length === 0) return;
    const idx = filteredTerms.findIndex((t) => t.id === activeTerm.id);
    const prevIdx = idx <= 0 ? filteredTerms.length - 1 : idx - 1;
    const next = filteredTerms[prevIdx];
    if (next) setActiveSlug(next.slug);
  }, [activeTerm, filteredTerms]);

  const handleNextTerm = useCallback(() => {
    if (!activeTerm || filteredTerms.length === 0) return;
    const idx = filteredTerms.findIndex((t) => t.id === activeTerm.id);
    const nextIdx = idx < 0 || idx >= filteredTerms.length - 1 ? 0 : idx + 1;
    const next = filteredTerms[nextIdx];
    if (next) setActiveSlug(next.slug);
  }, [activeTerm, filteredTerms]);

  const focusSearch = useCallback(() => {
    window.setTimeout(() => {
      searchInputRef.current?.focus();
      searchInputRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }, 20);
  }, []);

  return (
    <div className="min-h-dvh flex flex-col overflow-x-clip bg-[var(--bg-canvas)] text-[var(--ink-primary)]">
      <Header
        locale={locale}
        onLocaleToggle={handleToggleLocale}
        onOpenContribute={handleOpenContribute}
        onFocusSearch={focusSearch}
      />

      <main className="flex-1">
        <Hero locale={locale} onOpenTerm={handleOpenTerm} onFocusSearch={focusSearch} />
        <FilterBar
          filter={filter}
          onChange={setFilter}
          onReset={handleResetFilter}
          domainCounts={domainCounts}
          kindCounts={kindCounts}
          resultCount={filteredTerms.length}
          viewMode={viewMode}
          onViewModeChange={setViewMode}
          locale={locale}
          searchInputRef={searchInputRef}
        />

        <section className="mx-auto max-w-[1440px] px-4 py-7 sm:px-6 lg:px-8">
          {filteredTerms.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-[var(--border-strong)] bg-[var(--bg-surface)] py-16 px-4 text-center">
              <p className="font-editorial text-lg font-semibold text-[var(--ink-primary)]">
                {locale === 'zh' ? '没有匹配的词条' : 'No matching terms'}
              </p>
              <p className="mt-1.5 text-xs text-[var(--ink-secondary)]">
                {locale === 'zh'
                  ? '试试清空关键词或放宽领域与类型筛选条件。'
                  : 'Try clearing the search query or relaxing filters.'}
              </p>
              <button
                type="button"
                onClick={() => setFilter(INITIAL_FILTER)}
                className="mt-4 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-4 py-1.5 text-xs font-medium text-[var(--ink-primary)] cursor-pointer hover:bg-[var(--bg-subtle)]"
              >
                {locale === 'zh' ? '重置全部筛选' : 'Reset all filters'}
              </button>
            </div>
          ) : viewMode === 'grid' ? (
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {filteredTerms.map((term) => (
                <TermCard key={term.id} term={term} locale={locale} onOpen={handleOpenTerm} />
              ))}
            </div>
          ) : (
            <div className="overflow-hidden rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)]">
              {filteredTerms.map((term) => (
                <TermTableRow key={term.id} term={term} locale={locale} onOpen={handleOpenTerm} />
              ))}
            </div>
          )}
        </section>
      </main>

      <Footer locale={locale} />

      <TermDialog
        term={activeTerm}
        locale={locale}
        onClose={() => setActiveSlug(null)}
        onSelectTerm={(term) => setActiveSlug(term.slug)}
        onPrev={handlePrevTerm}
        onNext={handleNextTerm}
      />

      <ContributeDialog
        open={contributeOpen}
        locale={locale}
        onClose={() => setContributeOpen(false)}
      />
    </div>
  );
}
