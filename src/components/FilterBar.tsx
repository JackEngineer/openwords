import { useEffect, useMemo, useRef, useState, type RefObject } from 'react';
import {
  BookOpen,
  ChevronDown,
  LayoutGrid,
  List,
  RotateCcw,
  Search,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import { DOMAINS, DOMAIN_MAP, KINDS, KIND_MAP } from '@/data/catalog';
import type { FilterState, SortMode, ViewMode } from '@/lib/filterTerms';
import type { DomainId, KindId } from '@/schema/term';

interface FilterBarProps {
  filter: FilterState;
  onChange: (next: FilterState) => void;
  onReset: () => void;
  domainCounts: Map<DomainId, number>;
  kindCounts: Map<KindId, number>;
  customLabCount: number;
  recipeCount: number;
  recipesOpen: boolean;
  onToggleRecipes: () => void;
  resultCount: number;
  viewMode: ViewMode;
  onViewModeChange: (mode: ViewMode) => void;
  locale: 'zh' | 'en';
  searchInputRef: RefObject<HTMLInputElement | null>;
}

/** 希克定律：首层仅直显最高频 4 个领域，将首屏决策点控制在 5 个以内 */
const TOP_DOMAIN_IDS: readonly DomainId[] = [
  'software-engineering',
  'ui-ux',
  'game-feel',
  'graphics-cinema',
];

/** 展开面板按 4 大语义簇分组（覆盖全部 21 个领域），消除平铺长列表扫描负担 */
const DOMAIN_GROUPS: readonly {
  id: string;
  labelZh: string;
  labelEn: string;
  ids: readonly DomainId[];
}[] = [
  {
    id: 'engineering',
    labelZh: '工程与数据',
    labelEn: 'Engineering & Data',
    ids: ['software-engineering', 'ai-agent', 'security-privacy', 'data-statistics', 'systems-complexity'],
  },
  {
    id: 'design',
    labelZh: '交互与视觉',
    labelEn: 'Interaction & Design',
    ids: ['ui-ux', 'game-feel', 'visual-design', 'art-styles', 'typography-graphic'],
  },
  {
    id: 'media',
    labelZh: '视听与叙事',
    labelEn: 'Media & Narrative',
    ids: ['graphics-cinema', 'video-animation', 'cmf-architecture', 'audio-design', 'narrative-rhetoric', 'product-docs', 'content-growth'],
  },
  {
    id: 'thinking',
    labelZh: '思维与商业',
    labelEn: 'Thinking & Strategy',
    ids: ['mental-models', 'cognitive-biases', 'business-strategy', 'negotiation-contracts'],
  },
];

const SORT_OPTIONS: readonly {
  value: SortMode;
  labelZh: string;
  labelEn: string;
}[] = [
  { value: 'id', labelZh: '默认', labelEn: 'Index' },
  { value: 'alpha', labelZh: 'A–Z', labelEn: 'A–Z' },
];

export function FilterBar({
  filter,
  onChange,
  onReset,
  domainCounts,
  kindCounts,
  customLabCount,
  recipeCount,
  recipesOpen,
  onToggleRecipes,
  resultCount,
  viewMode,
  onViewModeChange,
  locale,
  searchInputRef,
}: FilterBarProps) {
  const [panelOpen, setPanelOpen] = useState(false);
  const rootRef = useRef<HTMLElement>(null);

  const isZh = locale === 'zh';
  const topDomains = useMemo(
    () =>
      TOP_DOMAIN_IDS.map((id) => DOMAIN_MAP.get(id)).filter((d): d is NonNullable<typeof d> =>
        Boolean(d),
      ),
    [],
  );

  // 若用户通过 URL 或面板选中了折叠领域，将其提升显示为当前活跃状态提示
  const activeDomain = filter.domain ? DOMAIN_MAP.get(filter.domain) ?? null : null;
  const activeKind = filter.kind ? KIND_MAP.get(filter.kind) ?? null : null;
  const isOverflowDomainActive = Boolean(filter.domain && !TOP_DOMAIN_IDS.includes(filter.domain));
  const advancedFilterCount = (isOverflowDomainActive ? 1 : 0) + (filter.kind ? 1 : 0);
  const hasFilter = Boolean(
    filter.domain || filter.kind || filter.customLabOnly || filter.query.trim(),
  );

  // 点击外部或按 Esc 自动收起筛选面板
  useEffect(() => {
    if (!panelOpen) return;
    const onPointerDown = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) {
        setPanelOpen(false);
      }
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setPanelOpen(false);
      }
    };
    document.addEventListener('pointerdown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('pointerdown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [panelOpen]);

  const hiddenDomainCount = Math.max(0, DOMAINS.length - topDomains.length);

  return (
    <section
      ref={rootRef}
      aria-label={isZh ? '搜索与筛选' : 'Search and filters'}
      className={`sticky top-14 border-b border-[var(--border-subtle)] bg-[var(--bg-canvas)] shadow-[0_1px_0_0_var(--ring-highlight)_inset] ${
        panelOpen ? 'z-40' : 'z-20'
      }`}
    >
      {/* 上层主工具条：全站唯一搜索框 + 结果数 + 排序分段 + 视图分段 */}
      <div className="mx-auto flex max-w-[1440px] flex-wrap items-center gap-2.5 px-4 py-2 sm:flex-nowrap sm:px-6 lg:px-8">
        <div className="relative min-w-0 flex-1 sm:max-w-[380px]">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--ink-muted)]"
            aria-hidden="true"
          />
          <input
            ref={searchInputRef}
            type="search"
            value={filter.query}
            onChange={(e) => onChange({ ...filter, query: e.target.value })}
            placeholder={
              isZh
                ? '搜索术语、痛点症状（如子菜单、模板味）或标签…'
                : 'Search terms, symptoms (e.g. submenu, template), or tags…'
            }
            aria-label={isZh ? '搜索专业术语' : 'Search terms'}
            className="ow-search-input h-9 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] pl-9 pr-12 text-sm text-[var(--ink-primary)] shadow-[0_1px_0_0_var(--ring-highlight)_inset] placeholder:text-[var(--ink-muted)] focus:border-[var(--border-strong)] focus:outline-none transition-colors"
          />
          {filter.query ? (
            <button
              type="button"
              onClick={() => {
                onChange({ ...filter, query: '' });
                searchInputRef.current?.focus();
              }}
              aria-label={isZh ? '清空搜索' : 'Clear search'}
              className="absolute right-2 top-1/2 inline-flex h-6 w-6 -translate-y-1/2 items-center justify-center rounded-md text-[var(--ink-muted)] hover:bg-[var(--bg-subtle)] hover:text-[var(--ink-primary)] cursor-pointer transition-colors"
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          ) : (
            <kbd
              aria-hidden="true"
              className="pointer-events-none absolute right-2.5 top-1/2 hidden -translate-y-1/2 items-center rounded border border-[var(--border-subtle)] bg-[var(--bg-subtle)] px-1.5 py-0.5 font-code text-[10px] leading-none text-[var(--ink-muted)] sm:inline-flex"
            >
              ⌘K
            </kbd>
          )}
        </div>

        <div className="ml-auto flex shrink-0 items-center gap-2.5">
          <span className="font-code text-xs whitespace-nowrap text-[var(--ink-muted)]">
            {isZh ? `${resultCount} 条结果` : `${resultCount} results`}
          </span>

          <span className="hidden h-4 w-px bg-[var(--border-subtle)] sm:block" aria-hidden="true" />

          {/* 排序分段切换（替代原生下拉弹层，与视图切换同族视觉） */}
          <div
            role="group"
            aria-label={isZh ? '排序方式' : 'Sort order'}
            className="inline-flex h-9 items-center rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-0.5 shadow-[0_1px_0_0_var(--ring-highlight)_inset]"
          >
            {SORT_OPTIONS.map((option) => {
              const active = filter.sort === option.value;
              return (
                <button
                  key={option.value}
                  type="button"
                  aria-pressed={active}
                  onClick={() => onChange({ ...filter, sort: option.value })}
                  className={`inline-flex h-7.5 items-center justify-center rounded-lg px-2.5 text-xs font-medium whitespace-nowrap cursor-pointer transition-colors ${
                    active
                      ? 'bg-[var(--bg-subtle)] text-[var(--ink-primary)] shadow-2xs'
                      : 'text-[var(--ink-muted)] hover:text-[var(--ink-primary)]'
                  }`}
                >
                  {isZh ? option.labelZh : option.labelEn}
                </button>
              );
            })}
          </div>

          <div
            role="group"
            aria-label={isZh ? '视图模式' : 'View mode'}
            className="inline-flex h-9 items-center rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-0.5 shadow-[0_1px_0_0_var(--ring-highlight)_inset]"
          >
            <button
              type="button"
              aria-pressed={viewMode === 'grid'}
              onClick={() => onViewModeChange('grid')}
              aria-label={isZh ? '网格视图' : 'Grid view'}
              className={`inline-flex h-7.5 w-7.5 items-center justify-center rounded-lg cursor-pointer transition-colors ${
                viewMode === 'grid'
                  ? 'bg-[var(--bg-subtle)] text-[var(--ink-primary)] shadow-2xs'
                  : 'text-[var(--ink-muted)] hover:text-[var(--ink-primary)]'
              }`}
            >
              <LayoutGrid className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
            <button
              type="button"
              aria-pressed={viewMode === 'list'}
              onClick={() => onViewModeChange('list')}
              aria-label={isZh ? '列表视图' : 'List view'}
              className={`inline-flex h-7.5 w-7.5 items-center justify-center rounded-lg cursor-pointer transition-colors ${
                viewMode === 'list'
                  ? 'bg-[var(--bg-subtle)] text-[var(--ink-primary)] shadow-2xs'
                  : 'text-[var(--ink-muted)] hover:text-[var(--ink-primary)]'
              }`}
            >
              <List className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>

      {/* 下层领域导航条：全部 + 高频 4 领域 + 更多触发器 + 折叠活跃项回显 + 重置 */}
      <div className="border-t border-[var(--border-subtle)]/70">
        <div className="mx-auto flex max-w-[1440px] items-center gap-2 px-4 py-1.5 sm:px-6 lg:px-8">
          <div
            className="flex min-w-0 flex-1 items-center gap-1.5 overflow-x-auto no-scrollbar py-0.5"
            role="group"
            aria-label={isZh ? '常用领域' : 'Popular domains'}
          >
            <button
              type="button"
              aria-pressed={filter.domain === null}
              onClick={() => onChange({ ...filter, domain: null })}
              className={`inline-flex h-7 shrink-0 items-center rounded-full border px-3 text-xs font-medium transition-all cursor-pointer ${
                filter.domain === null
                  ? 'border-[var(--ink-primary)] bg-[var(--ink-primary)] text-[var(--bg-canvas)] shadow-xs'
                  : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--ink-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--ink-primary)]'
              }`}
            >
              {isZh ? '全部' : 'All'}
            </button>

            <button
              type="button"
              aria-pressed={filter.customLabOnly}
              onClick={() => onChange({ ...filter, customLabOnly: !filter.customLabOnly })}
              className={`inline-flex h-7 shrink-0 items-center gap-1.5 rounded-full border px-2.5 text-xs font-medium transition-all cursor-pointer ${
                filter.customLabOnly
                  ? 'border-transparent bg-[var(--accent-brand)] text-white shadow-xs'
                  : 'border-[color-mix(in_srgb,var(--accent-brand)_38%,var(--border-subtle))] bg-[var(--bg-surface)] text-[var(--ink-primary)] hover:border-[var(--accent-brand)]'
              } ${customLabCount === 0 && !filter.customLabOnly ? 'opacity-40' : ''}`}
            >
              <span aria-hidden="true" className={filter.customLabOnly ? 'text-white' : 'text-[var(--accent-brand)]'}>
                ✦
              </span>
              <span>{isZh ? '精选实验室' : 'Custom Labs'}</span>
              <span
                className={`font-code text-[10.5px] ${
                  filter.customLabOnly ? 'opacity-85' : 'text-[var(--ink-muted)]'
                }`}
              >
                {customLabCount}
              </span>
            </button>

            {topDomains.map((domain) => {
              const active = filter.domain === domain.id;
              const count = domainCounts.get(domain.id) ?? 0;
              const dimmed = count === 0 && !active;
              return (
                <button
                  key={domain.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => onChange({ ...filter, domain: active ? null : domain.id })}
                  className={`inline-flex h-7 shrink-0 items-center gap-1.5 rounded-full border px-2.5 text-xs font-medium transition-all cursor-pointer ${
                    active
                      ? 'border-transparent text-white shadow-xs'
                      : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--ink-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--ink-primary)]'
                  } ${dimmed ? 'opacity-40' : ''}`}
                  style={
                    active
                      ? {
                          backgroundColor: domain.accent,
                          boxShadow: `0 1px 0 0 rgba(255,255,255,0.2) inset, 0 4px 12px -4px ${domain.accent}`,
                        }
                      : undefined
                  }
                >
                  <span
                    className="h-1.5 w-1.5 rounded-full"
                    style={{ backgroundColor: active ? '#FFFFFF' : domain.accent }}
                    aria-hidden="true"
                  />
                  <span>{isZh ? domain.nameZh : domain.nameEn}</span>
                  <span
                    className={`font-code text-[10.5px] ${
                      active ? 'opacity-85' : 'text-[var(--ink-muted)]'
                    }`}
                  >
                    {count}
                  </span>
                </button>
              );
            })}

            <button
              type="button"
              aria-expanded={panelOpen}
              aria-controls={panelOpen ? 'openwords-filter-panel' : undefined}
              onClick={() => setPanelOpen((prev) => !prev)}
              className={`inline-flex h-7 shrink-0 items-center gap-1.5 rounded-full border px-2.5 text-xs font-medium transition-all cursor-pointer ${
                panelOpen || advancedFilterCount > 0
                  ? 'border-[var(--ink-primary)] bg-[var(--bg-subtle)] text-[var(--ink-primary)]'
                  : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--ink-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--ink-primary)]'
              }`}
            >
              <SlidersHorizontal className="h-3.5 w-3.5" aria-hidden="true" />
              <span>
                {isZh
                  ? advancedFilterCount > 0
                    ? `筛选 · ${advancedFilterCount}`
                    : `更多 (+${hiddenDomainCount})`
                  : advancedFilterCount > 0
                    ? `Filters · ${advancedFilterCount}`
                    : `More (+${hiddenDomainCount})`}
              </span>
              <ChevronDown
                className={`h-3.5 w-3.5 transition-transform duration-200 ${panelOpen ? 'rotate-180' : ''}`}
                aria-hidden="true"
              />
            </button>

            {activeDomain && isOverflowDomainActive && (
              <button
                type="button"
                onClick={() => onChange({ ...filter, domain: null })}
                className="inline-flex h-7 shrink-0 items-center gap-1 rounded-full px-2.5 text-xs font-medium text-white cursor-pointer hover:opacity-90 transition-opacity"
                style={{ backgroundColor: activeDomain.accent }}
              >
                <span>{isZh ? activeDomain.nameZh : activeDomain.nameEn}</span>
                <X className="h-3 w-3" aria-hidden="true" />
              </button>
            )}

            {activeKind && (
              <button
                type="button"
                onClick={() => onChange({ ...filter, kind: null })}
                className="inline-flex h-7 shrink-0 items-center gap-1 rounded-full border border-[var(--ink-primary)] bg-[var(--ink-primary)] px-2.5 text-xs font-medium text-[var(--bg-canvas)] cursor-pointer hover:opacity-90 transition-opacity"
              >
                <span>{isZh ? activeKind.nameZh : activeKind.nameEn}</span>
                <X className="h-3 w-3" aria-hidden="true" />
              </button>
            )}
          </div>

          <div className="flex shrink-0 items-center gap-1.5">
            <button
              type="button"
              aria-expanded={recipesOpen}
              aria-controls={recipesOpen ? 'openwords-recipe-workbench' : undefined}
              onClick={onToggleRecipes}
              className={`inline-flex h-7 shrink-0 items-center gap-1.5 rounded-full border px-2.5 text-xs font-medium transition-all cursor-pointer ${
                recipesOpen
                  ? 'border-[var(--ink-primary)] bg-[var(--ink-primary)] text-[var(--bg-canvas)] shadow-xs'
                  : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--ink-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--ink-primary)]'
              }`}
            >
              <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{isZh ? '场景配方' : 'Recipes'}</span>
              <span
                className={`font-code text-[10.5px] ${
                  recipesOpen ? 'opacity-80' : 'text-[var(--ink-muted)]'
                }`}
              >
                {recipeCount}
              </span>
            </button>

            {hasFilter && (
              <button
                type="button"
                onClick={onReset}
                className="inline-flex h-7 shrink-0 items-center gap-1 rounded-lg px-2 text-xs font-medium text-[var(--ink-secondary)] hover:bg-[var(--bg-subtle)] hover:text-[var(--ink-primary)] cursor-pointer transition-colors"
              >
                <RotateCcw className="h-3 w-3" aria-hidden="true" />
                <span>{isZh ? '重置' : 'Reset'}</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* 按需浮层展开的分组筛选面板（不推动下方网格产生跳动，高于词囊浮条 z-30） */}
      {panelOpen && (
        <div className="absolute inset-x-0 top-full z-40">
          <div className="mx-auto max-w-[1440px] px-4 pt-2 sm:px-6 lg:px-8">
            <div
              id="openwords-filter-panel"
              className="ow-filter-panel max-h-[calc(100dvh-11rem)] overflow-y-auto rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-surface)] p-4 sm:p-5"
            >
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4 lg:gap-0 lg:divide-x lg:divide-[var(--border-subtle)]">
                {DOMAIN_GROUPS.map((group, idx) => (
                  <div
                    key={group.id}
                    className={`space-y-2.5 ${
                      idx === 0 ? 'lg:pr-5' : idx === DOMAIN_GROUPS.length - 1 ? 'lg:pl-5' : 'lg:px-5'
                    }`}
                  >
                    <div className="text-[11px] font-semibold tracking-wide text-[var(--ink-muted)]">
                      {isZh ? group.labelZh : group.labelEn}
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {group.ids.map((id) => {
                        const domain = DOMAIN_MAP.get(id);
                        if (!domain) return null;
                        const active = filter.domain === domain.id;
                        const count = domainCounts.get(domain.id) ?? 0;
                        const dimmed = count === 0 && !active;
                        return (
                          <button
                            key={domain.id}
                            type="button"
                            aria-pressed={active}
                            onClick={() => {
                              onChange({ ...filter, domain: active ? null : domain.id });
                            }}
                            className={`inline-flex h-7 items-center gap-1.5 rounded-full border px-2.5 text-xs font-medium transition-all cursor-pointer ${
                              active
                                ? 'border-transparent text-white shadow-xs'
                                : 'border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[var(--ink-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--ink-primary)]'
                            } ${dimmed ? 'opacity-40' : ''}`}
                            style={active ? { backgroundColor: domain.accent } : undefined}
                          >
                            <span
                              className="h-1.5 w-1.5 rounded-full"
                              style={{ backgroundColor: active ? '#FFFFFF' : domain.accent }}
                              aria-hidden="true"
                            />
                            <span>{isZh ? domain.nameZh : domain.nameEn}</span>
                            <span
                              className={`font-code text-[10px] ${
                                active ? 'opacity-85' : 'text-[var(--ink-muted)]'
                              }`}
                            >
                              {count}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>

              <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-[var(--border-subtle)] pt-3.5">
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="mr-1 text-[11px] font-semibold text-[var(--ink-muted)]">
                    {isZh ? '概念类型' : 'Type'}
                  </span>
                  {KINDS.map((kind) => {
                    const active = filter.kind === kind.id;
                    const count = kindCounts.get(kind.id) ?? 0;
                    const dimmed = count === 0 && !active;
                    return (
                      <button
                        key={kind.id}
                        type="button"
                        aria-pressed={active}
                        onClick={() => onChange({ ...filter, kind: active ? null : kind.id })}
                        className={`inline-flex h-7 items-center gap-1.5 rounded-lg border px-2.5 text-[11.5px] font-medium transition-all cursor-pointer ${
                          active
                            ? 'border-[var(--ink-primary)] bg-[var(--ink-primary)] text-[var(--bg-canvas)]'
                            : 'border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[var(--ink-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--ink-primary)]'
                        } ${dimmed ? 'opacity-40' : ''}`}
                      >
                        <span>{isZh ? kind.nameZh : kind.nameEn}</span>
                        <span
                          className={`font-code text-[10px] ${
                            active ? 'opacity-80' : 'text-[var(--ink-muted)]'
                          }`}
                        >
                          {count}
                        </span>
                      </button>
                    );
                  })}
                </div>

                <button
                  type="button"
                  onClick={() => setPanelOpen(false)}
                  className="inline-flex h-8 shrink-0 items-center rounded-lg bg-[var(--ink-primary)] px-3.5 text-xs font-medium text-[var(--bg-canvas)] cursor-pointer hover:opacity-90 transition-opacity"
                >
                  {isZh ? `查看 ${resultCount} 条` : `Show ${resultCount}`}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
