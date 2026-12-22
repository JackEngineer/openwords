import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { FilterBar } from '@/components/FilterBar';
import { Footer } from '@/components/Footer';
import { Header } from '@/components/Header';
import { Hero } from '@/components/Hero';
import { SourcesView } from '@/components/SourcesView';
import { TermCard, TermTableRow } from '@/components/TermCard';
import { TermDialog } from '@/components/TermDialog';
import { ContributeDialog } from '@/components/ContributeDialog';
import { TERM_BY_SLUG, TERMS } from '@/data/catalog';
import {
  countByDomain,
  countByKind,
  filterTerms,
  INITIAL_FILTER,
  readUrlState,
  writeUrlState,
  type ActiveTab,
  type FilterState,
  type ViewMode,
} from '@/lib/filterTerms';
import { subscribeColorSchemeStorage } from '@/lib/theme';
import type { Term } from '@/schema/term';

export default function App() {
  const initial = useMemo(() => readUrlState(), []);
  const [tab, setTab] = useState<ActiveTab>(initial.tab);
  const [filter, setFilter] = useState<FilterState>(initial.filter);
  const [viewMode, setViewMode] = useState<ViewMode>('grid');
  const [locale, setLocale] = useState<'zh' | 'en'>('zh');
  const [activeTerm, setActiveTerm] = useState<Term | null>(() =>
    initial.termSlug ? TERM_BY_SLUG.get(initial.termSlug) ?? null : null,
  );
  const [contributeOpen, setContributeOpen] = useState(false);

  const searchInputRef = useRef<HTMLInputElement>(null);

  // 多标签页主题同步
  useEffect(() => subscribeColorSchemeStorage(), []);

  // URL query 双向同步
  useEffect(() => {
    writeUrlState(filter, activeTerm?.slug ?? null, tab);
  }, [filter, activeTerm, tab]);

  // ⌘K / Ctrl+K 快速聚焦搜索
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        setTab('lexicon');
        window.setTimeout(() => {
          searchInputRef.current?.focus();
        }, 20);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const filteredTerms = useMemo(() => filterTerms(TERMS, filter), [filter]);
  const domainCounts = useMemo(() => countByDomain(TERMS, filter), [filter]);
  const kindCounts = useMemo(() => countByKind(TERMS, filter), [filter]);

  const handleOpenTerm = useCallback((term: Term) => {
    const update = () => setActiveTerm(term);
    if (document.startViewTransition) {
      document.startViewTransition(update);
    } else {
      update();
    }
  }, []);

  const handleFilterByAuthor = useCallback((author: string) => {
    setActiveTerm(null);
    setTab('lexicon');
    setFilter({ ...INITIAL_FILTER, author });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handlePrevTerm = useCallback(() => {
    if (!activeTerm || filteredTerms.length === 0) return;
    const idx = filteredTerms.findIndex((t) => t.id === activeTerm.id);
    const prevIdx = idx <= 0 ? filteredTerms.length - 1 : idx - 1;
    const next = filteredTerms[prevIdx];
    if (next) setActiveTerm(next);
  }, [activeTerm, filteredTerms]);

  const handleNextTerm = useCallback(() => {
    if (!activeTerm || filteredTerms.length === 0) return;
    const idx = filteredTerms.findIndex((t) => t.id === activeTerm.id);
    const nextIdx = idx < 0 || idx >= filteredTerms.length - 1 ? 0 : idx + 1;
    const next = filteredTerms[nextIdx];
    if (next) setActiveTerm(next);
  }, [activeTerm, filteredTerms]);

  const focusSearch = useCallback(() => {
    setTab('lexicon');
    window.setTimeout(() => {
      searchInputRef.current?.focus();
      searchInputRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }, 20);
  }, []);

  return (
    <div className="min-h-dvh flex flex-col overflow-x-clip bg-[var(--bg-canvas)] text-[var(--ink-primary)]">
      <Header
        tab={tab}
        onTabChange={setTab}
        locale={locale}
        onLocaleToggle={() => setLocale((l) => (l === 'zh' ? 'en' : 'zh'))}
        onOpenContribute={() => setContributeOpen(true)}
        onFocusSearch={focusSearch}
      />

      <main className="flex-1">
        {tab === 'lexicon' ? (
          <>
            <Hero locale={locale} />
            <FilterBar
              filter={filter}
              onChange={setFilter}
              onReset={() => setFilter(INITIAL_FILTER)}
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
          </>
        ) : (
          <SourcesView locale={locale} onFilterByAuthor={handleFilterByAuthor} />
        )}
      </main>

      <Footer locale={locale} />

      <TermDialog
        term={activeTerm}
        locale={locale}
        onClose={() => setActiveTerm(null)}
        onSelectTerm={setActiveTerm}
        onFilterAuthor={handleFilterByAuthor}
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
