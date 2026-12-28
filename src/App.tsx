import { useCallback, useDeferredValue, useEffect, useMemo, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { BasketDock } from '@/components/BasketDock';
import { FilterBar } from '@/components/FilterBar';
import { Footer } from '@/components/Footer';
import { Header } from '@/components/Header';
import { Hero } from '@/components/Hero';
import { RecipeWorkbench } from '@/components/RecipeWorkbench';
import { TermCard, TermTableRow } from '@/components/TermCard';
import { TermDialog } from '@/components/TermDialog';
import { ContributeDialog } from '@/components/ContributeDialog';
import { AgentEquipDialog } from '@/components/AgentEquipDialog';
import {
  getTerms,
  isEnglishCatalogLoaded,
  loadEnglishCatalog,
  RECIPES,
  TERM_BY_SLUG,
  TERM_EN_BY_SLUG,
} from '@/data/catalog';
import {
  BASKET_MAX_ITEMS,
  readBasketSlugs,
  removeBasketSlug,
  subscribeBasketStorage,
  toggleBasketSlug,
  writeBasketSlugs,
} from '@/lib/basket';
import {
  countByDomain,
  countByKind,
  countCustomLabs,
  filterTerms,
  INITIAL_FILTER,
  readUrlState,
  writeUrlState,
  type FilterState,
  type ViewMode,
} from '@/lib/filterTerms';
import { matchRecipes } from '@/lib/recipes';
import { subscribeColorSchemeStorage } from '@/lib/theme';
import { registerOpenWordsWebMcp } from '@/lib/webmcp';
import type { Term } from '@/schema/term';

const INITIAL_VISIBLE = 48;
const LOAD_MORE_STEP = 48;
const URL_SYNC_DEBOUNCE_MS = 300;
const VALID_SLUGS = new Set(TERM_BY_SLUG.keys());

export default function App() {
  const initial = useMemo(() => readUrlState(), []);
  const [filter, setFilter] = useState<FilterState>(initial.filter);
  const [visibleCount, setVisibleCount] = useState(INITIAL_VISIBLE);
  const [viewMode, setViewMode] = useState<ViewMode>('grid');
  const [locale, setLocale] = useState<'zh' | 'en'>(initial.locale);
  const [enCatalogReady, setEnCatalogReady] = useState<boolean>(() => isEnglishCatalogLoaded());
  const [activeSlug, setActiveSlug] = useState<string | null>(() =>
    initial.termSlug && TERM_BY_SLUG.has(initial.termSlug) ? initial.termSlug : null,
  );
  const [contributeOpen, setContributeOpen] = useState(false);
  const [equipAiOpen, setEquipAiOpen] = useState(false);
  const [recipesOpen, setRecipesOpen] = useState(false);
  const [basketSlugs, setBasketSlugs] = useState<string[]>(() => readBasketSlugs(VALID_SLUGS));
  const [basketLimitReached, setBasketLimitReached] = useState(false);
  const [basketDockOffset, setBasketDockOffset] = useState(0);

  const searchInputRef = useRef<HTMLInputElement>(null);
  const loadMoreRef = useRef<HTMLDivElement>(null);
  const localeRef = useRef(locale);
  const pendingLocaleRef = useRef<'zh' | 'en'>(locale);
  const basketSlugsRef = useRef(basketSlugs);
  const basketNoticeTimerRef = useRef<number | null>(null);
  const focusSearchTimerRef = useRef<number | null>(null);
  localeRef.current = locale;
  basketSlugsRef.current = basketSlugs;

  // 若初始 URL 或状态直接进入英文模式且英文词库尚未缓存，按需拉取后再渲染英文内容
  useEffect(() => {
    if (locale !== 'en' || enCatalogReady) return;
    let cancelled = false;
    loadEnglishCatalog()
      .then(() => {
        if (!cancelled) {
          setEnCatalogReady(true);
        }
      })
      .catch(() => {
        // 加载失败时回退至中文并恢复可重试状态
        if (!cancelled) {
          pendingLocaleRef.current = 'zh';
          setLocale('zh');
        }
      });
    return () => {
      cancelled = true;
    };
  }, [locale, enCatalogReady]);

  const waitingEnglishCatalog = locale === 'en' && !enCatalogReady;

  const terms = useMemo(
    () => (waitingEnglishCatalog ? [] : getTerms(locale)),
    [locale, waitingEnglishCatalog],
  );
  const activeTerm = useMemo(
    () => (activeSlug ? terms.find((t) => t.slug === activeSlug) ?? null : null),
    [activeSlug, terms],
  );
  const basketSlugSet = useMemo(() => new Set(basketSlugs), [basketSlugs]);
  const basketTerms = useMemo(() => {
    if (waitingEnglishCatalog) return [];
    const lookup = locale === 'en' ? TERM_EN_BY_SLUG : TERM_BY_SLUG;
    return basketSlugs
      .map((slug) => lookup.get(slug))
      .filter((term): term is Term => Boolean(term));
  }, [basketSlugs, locale, waitingEnglishCatalog]);
  const basketNotice = basketLimitReached
    ? locale === 'zh'
      ? `词囊最多加入 ${BASKET_MAX_ITEMS} 个词，请先移除后再添加。`
      : `Basket limit reached (max ${BASKET_MAX_ITEMS} terms). Remove one before adding more.`
    : null;

  // 持久化词囊到 localStorage
  useEffect(() => {
    writeBasketSlugs(basketSlugs);
  }, [basketSlugs]);

  useEffect(
    () => () => {
      if (basketNoticeTimerRef.current !== null) {
        window.clearTimeout(basketNoticeTimerRef.current);
      }
      if (focusSearchTimerRef.current !== null) {
        window.clearTimeout(focusSearchTimerRef.current);
      }
    },
    [],
  );

  // 多标签页词囊实时同步
  useEffect(
    () =>
      subscribeBasketStorage(VALID_SLUGS, (nextSlugs) => {
        const current = basketSlugsRef.current;
        if (
          current.length === nextSlugs.length &&
          current.every((slug, idx) => slug === nextSlugs[idx])
        ) {
          return;
        }
        basketSlugsRef.current = nextSlugs;
        if (nextSlugs.length < BASKET_MAX_ITEMS) {
          setBasketLimitReached(false);
        }
        setBasketSlugs(nextSlugs);
      }),
    [],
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

  // 同步词囊底部安全边距变量到根元素（联动 html scroll-padding-bottom）
  useEffect(() => {
    const rootStyle = document.documentElement.style;
    if (basketDockOffset > 0) {
      rootStyle.setProperty('--basket-dock-offset', `${basketDockOffset}px`);
    } else {
      rootStyle.removeProperty('--basket-dock-offset');
    }
    return () => {
      rootStyle.removeProperty('--basket-dock-offset');
    };
  }, [basketDockOffset]);

  // ⌘K / Ctrl+K：弹窗打开时先关闭弹窗释放 Top Layer inert，再聚焦搜索框
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        setActiveSlug(null);
        setContributeOpen(false);
        setEquipAiOpen(false);
        if (focusSearchTimerRef.current !== null) {
          window.clearTimeout(focusSearchTimerRef.current);
        }
        focusSearchTimerRef.current = window.setTimeout(() => {
          focusSearchTimerRef.current = null;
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

  // URL query 防抖同步（使用 deferredFilter 避免输入抖动并保留外部参数）
  useEffect(() => {
    const timer = window.setTimeout(() => {
      writeUrlState(deferredFilter, activeSlug);
    }, URL_SYNC_DEBOUNCE_MS);
    return () => window.clearTimeout(timer);
  }, [deferredFilter, activeSlug]);

  const filteredTerms = useMemo(() => filterTerms(terms, deferredFilter), [terms, deferredFilter]);
  const domainCounts = useMemo(() => countByDomain(terms, deferredFilter), [terms, deferredFilter]);
  const kindCounts = useMemo(() => countByKind(terms, deferredFilter), [terms, deferredFilter]);
  const customLabCount = useMemo(
    () => countCustomLabs(terms, deferredFilter),
    [terms, deferredFilter],
  );
  const matchedRecipes = useMemo(
    () => matchRecipes(RECIPES, deferredFilter.query),
    [deferredFilter.query],
  );

  // 筛选条件变化时回到首屏批次，避免挂载过多历史卡片
  useEffect(() => {
    setVisibleCount(INITIAL_VISIBLE);
  }, [
    deferredFilter.domain,
    deferredFilter.kind,
    deferredFilter.customLabOnly,
    deferredFilter.query,
    deferredFilter.sort,
  ]);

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
  const handleToggleLocale = useCallback(() => {
    if (localeRef.current === 'en') {
      pendingLocaleRef.current = 'zh';
      setLocale('zh');
      return;
    }
    pendingLocaleRef.current = 'en';
    if (isEnglishCatalogLoaded()) {
      setEnCatalogReady(true);
      setLocale('en');
      return;
    }
    // 英文词库尚未加载时先异步拉取缓存，就绪后再一次性切换语言，避免中英混排闪烁
    loadEnglishCatalog()
      .then(() => {
        if (pendingLocaleRef.current === 'en') {
          setEnCatalogReady(true);
          setLocale('en');
        }
      })
      .catch(() => {
        pendingLocaleRef.current = 'zh';
      });
  }, []);
  const handleOpenContribute = useCallback(() => setContributeOpen(true), []);
  const handleOpenEquipAi = useCallback(() => setEquipAiOpen(true), []);
  const handleToggleRecipes = useCallback(() => setRecipesOpen((prev) => !prev), []);

  const handleToggleBasket = useCallback((slug: string) => {
    const result = toggleBasketSlug(basketSlugsRef.current, slug, VALID_SLUGS);
    if (result.status === 'limit-reached') {
      setBasketLimitReached(true);
      if (basketNoticeTimerRef.current !== null) {
        window.clearTimeout(basketNoticeTimerRef.current);
      }
      basketNoticeTimerRef.current = window.setTimeout(() => {
        setBasketLimitReached(false);
        basketNoticeTimerRef.current = null;
      }, 3200);
      return;
    }
    if (result.status === 'added' || result.status === 'removed') {
      setBasketLimitReached(false);
      basketSlugsRef.current = result.slugs;
      setBasketSlugs(result.slugs);
    }
  }, []);

  const handleRemoveBasketTerm = useCallback((slug: string) => {
    setBasketLimitReached(false);
    setBasketSlugs((prev) => removeBasketSlug(prev, slug));
  }, []);

  const handleClearBasket = useCallback(() => {
    setBasketLimitReached(false);
    setBasketSlugs([]);
  }, []);

  const handleOpenTerm = useCallback((term: Term) => {
    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (document.startViewTransition && !prefersReducedMotion) {
      document.startViewTransition(() => {
        flushSync(() => {
          setActiveSlug(term.slug);
        });
      });
    } else {
      setActiveSlug(term.slug);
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
    <div
      className="min-h-screen flex flex-col overflow-x-clip bg-[var(--bg-canvas)] text-[var(--ink-primary)]"
      style={basketDockOffset > 0 ? { paddingBottom: `${basketDockOffset}px` } : undefined}
    >
      <Header
        locale={locale}
        onLocaleToggle={handleToggleLocale}
        onOpenContribute={handleOpenContribute}
        onOpenEquipAi={handleOpenEquipAi}
      />

      <main className="flex-1">
        {waitingEnglishCatalog ? (
          <section
            role="status"
            aria-live="polite"
            className="mx-auto flex min-h-[60vh] max-w-[1440px] flex-col items-center justify-center gap-3 px-4 py-20 text-center"
          >
            <div className="h-6 w-6 animate-spin rounded-full border-2 border-[var(--border-strong)] border-t-[var(--accent-brand)]" aria-hidden="true" />
            <p className="text-sm font-medium text-[var(--ink-secondary)]">
              Loading English lexicon…
            </p>
          </section>
        ) : (
        <>
        <Hero locale={locale} onOpenTerm={handleOpenTerm} />
        <FilterBar
          filter={filter}
          onChange={setFilter}
          onReset={handleResetFilter}
          domainCounts={domainCounts}
          kindCounts={kindCounts}
          customLabCount={customLabCount}
          recipeCount={RECIPES.length}
          recipesOpen={recipesOpen}
          onToggleRecipes={handleToggleRecipes}
          resultCount={filteredTerms.length}
          viewMode={viewMode}
          onViewModeChange={setViewMode}
          locale={locale}
          searchInputRef={searchInputRef}
        />

        <section className="mx-auto max-w-[1440px] px-4 py-7 sm:px-6 lg:px-8">
          <RecipeWorkbench
            recipes={RECIPES}
            matchedRecipes={matchedRecipes}
            query={deferredFilter.query}
            open={recipesOpen}
            onClose={() => setRecipesOpen(false)}
            locale={locale}
            onOpenTerm={handleOpenTerm}
          />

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
                  <TermCard
                    key={term.id}
                    term={term}
                    locale={locale}
                    onOpen={handleOpenTerm}
                    inBasket={basketSlugSet.has(term.slug)}
                    onToggleBasket={handleToggleBasket}
                  />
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
        </>
        )}
      </main>

      <Footer locale={locale} />

      <BasketDock
        terms={basketTerms}
        locale={locale}
        notice={basketNotice}
        onDismissNotice={() => setBasketLimitReached(false)}
        onOpenTerm={handleOpenTerm}
        onRemoveTerm={handleRemoveBasketTerm}
        onClear={handleClearBasket}
        onHeightChange={setBasketDockOffset}
        fallbackFocusRef={searchInputRef}
      />

      <TermDialog
        term={activeTerm}
        locale={locale}
        onClose={() => setActiveSlug(null)}
        onSelectTerm={(term) => setActiveSlug(term.slug)}
        onPrev={handlePrevTerm}
        onNext={handleNextTerm}
        inBasket={activeTerm ? basketSlugSet.has(activeTerm.slug) : false}
        onToggleBasket={handleToggleBasket}
        basketNotice={basketNotice}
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
