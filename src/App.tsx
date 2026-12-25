import { useCallback, useDeferredValue, useEffect, useMemo, useRef, useState } from 'react';
import { FilterBar } from '@/components/FilterBar';
import { Footer } from '@/components/Footer';
import { Header } from '@/components/Header';
import { Hero } from '@/components/Hero';
import { TermCard, TermTableRow } from '@/components/TermCard';
import { TermDialog } from '@/components/TermDialog';
import { ContributeDialog } from '@/components/ContributeDialog';
import { AgentEquipDialog } from '@/components/AgentEquipDialog';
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
import { registerOpenWordsWebMcp } from '@/lib/webmcp';
import type { Term } from '@/schema/term';

const INITIAL_VISIBLE = 48;
const LOAD_MORE_STEP = 48;

export default function App() {
  const initial = useMemo(() => readUrlState(), []);
  const [filter, setFilter] = useState<FilterState>(initial.filter);
  const [visibleCount, setVisibleCount] = useState(INITIAL_VISIBLE);
  const [viewMode, setViewMode] = useState<ViewMode>('grid');
  const [locale, setLocale] = useState<'zh' | 'en'>('zh');
  const [activeSlug, setActiveSlug] = useState<string | null>(() =>
    initial.termSlug && TERM_BY_SLUG.has(initial.termSlug) ? initial.termSlug : null,
  );
  const [contributeOpen, setContributeOpen] = useState(false);
  const [equipAiOpen, setEquipAiOpen] = useState(false);

  const searchInputRef = useRef<HTMLInputElement>(null);
  const loadMoreRef = useRef<HTMLDivElement>(null);
  const localeRef = useRef(locale);
  localeRef.current = locale;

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

  // 浏览器端 WebMCP 工具注册（不支持时静默跳过）
  useEffect(
    () =>
      registerOpenWordsWebMcp({
        getLocale: () => localeRef.current,
        onFocusTerm: (term) => setActiveSlug(term.slug),
        onFilterDomain: (domain) =>
          setFilter((prev) => ({
            ...prev,
            domain,
          })),
      }),
    [],
  );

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

  // 筛选条件变化时回到首屏批次，避免挂载过多历史卡片
  useEffect(() => {
    setVisibleCount(INITIAL_VISIBLE);
  }, [deferredFilter.domain, deferredFilter.kind, deferredFilter.query, deferredFilter.sort]);

  const visibleTerms = useMemo(
    () => (viewMode === 'list' ? filteredTerms : filteredTerms.slice(0, visibleCount)),
    [filteredTerms, visibleCount, viewMode],
  );
  const hasMore = viewMode === 'grid' && visibleTerms.length < filteredTerms.length;

  // 网格视图接近底部自动分批追加渲染
  useEffect(() => {
    if (!hasMore || typeof IntersectionObserver === 'undefined') return;
    const node = loadMoreRef.current;
    if (!node) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setVisibleCount((prev) => Math.min(filteredTerms.length, prev + LOAD_MORE_STEP));
        }
      },
      { rootMargin: '420px 0px' },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [hasMore, filteredTerms.length]);

  const handleResetFilter = useCallback(() => setFilter(INITIAL_FILTER), []);
  const handleToggleLocale = useCallback(() => setLocale((l) => (l === 'zh' ? 'en' : 'zh')), []);
  const handleOpenContribute = useCallback(() => setContributeOpen(true), []);
  const handleOpenEquipAi = useCallback(() => setEquipAiOpen(true), []);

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

  return (
    <div className="min-h-screen flex flex-col overflow-x-clip bg-[var(--bg-canvas)] text-[var(--ink-primary)]">
      <Header
        locale={locale}
        onLocaleToggle={handleToggleLocale}
        onOpenContribute={handleOpenContribute}
        onOpenEquipAi={handleOpenEquipAi}
      />

      <main className="flex-1">
        <Hero locale={locale} onOpenTerm={handleOpenTerm} />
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
            <>
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                {visibleTerms.map((term) => (
                  <TermCard key={term.id} term={term} locale={locale} onOpen={handleOpenTerm} />
                ))}
              </div>
              {hasMore && (
                <div ref={loadMoreRef} className="mt-8 flex items-center justify-center gap-3">
                  <button
                    type="button"
                    onClick={() =>
                      setVisibleCount((prev) => Math.min(filteredTerms.length, prev + LOAD_MORE_STEP))
                    }
                    className="inline-flex h-9 items-center rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 text-xs font-medium text-[var(--ink-primary)] hover:border-[var(--border-strong)] cursor-pointer transition-colors"
                  >
                    {locale === 'zh'
                      ? `加载更多（剩余 ${filteredTerms.length - visibleTerms.length} 条）`
                      : `Load more (${filteredTerms.length - visibleTerms.length} left)`}
                  </button>
                  <button
                    type="button"
                    onClick={() => setVisibleCount(filteredTerms.length)}
                    className="inline-flex h-9 items-center rounded-xl px-3 text-xs font-medium text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] cursor-pointer transition-colors"
                  >
                    {locale === 'zh' ? '展开全部' : 'Show all'}
                  </button>
                </div>
              )}
            </>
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

      <AgentEquipDialog
        open={equipAiOpen}
        locale={locale}
        onClose={() => setEquipAiOpen(false)}
      />
    </div>
  );
}
