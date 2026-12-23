import { useEffect, useMemo, useRef, useState, type RefObject } from 'react';
import {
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

/** 展开面板按 3 大语义簇分组（每组 3–4 项），消除平铺长列表扫描负担 */
const DOMAIN_GROUPS: readonly {
  id: string;
  labelZh: string;
  labelEn: string;
  ids: readonly DomainId[];
}[] = [
  {
    id: 'engineering',
    labelZh: '工程与安全',
    labelEn: 'Engineering & Security',
    ids: ['software-engineering', 'ai-agent', 'security-privacy'],
  },
  {
    id: 'design',
    labelZh: '交互与视觉',
    labelEn: 'Interaction & Design',
    ids: ['ui-ux', 'game-feel', 'visual-design', 'typography-graphic'],
  },
  {
    id: 'media',
    labelZh: '视听与产品',
    labelEn: 'Media & Product',
    ids: ['graphics-cinema', 'product-docs', 'content-growth', 'audio-design'],
  },
];

export function FilterBar({
  filter,
  onChange,
  onReset,
  domainCounts,
  kindCounts,
  resultCount,
  viewMode,
  onViewModeChange,
  locale,
  searchInputRef,
}: FilterBarProps) {
  const [panelOpen, setPanelOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);

  const isZh = locale === 'zh';
  const topDomains = useMemo(
    () => TOP_DOMAIN_IDS.map((id) => DOMAIN_MAP.get(id)).filter((d): d is NonNullable<typeof d> => Boolean(d)),
    [],
  );

  // 若用户通过 URL 或面板选中了折叠领域，将其提升显示为当前活跃状态提示
  const activeDomain = filter.domain ? DOMAIN_MAP.get(filter.domain) ?? null : null;
  const activeKind = filter.kind ? KIND_MAP.get(filter.kind) ?? null : null;
  const isOverflowDomainActive = Boolean(filter.domain && !TOP_DOMAIN_IDS.includes(filter.domain));
  const advancedFilterCount = (isOverflowDomainActive ? 1 : 0) + (filter.kind ? 1 : 0);
  const hasFilter = Boolean(filter.domain || filter.kind || filter.query.trim());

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
    <div
      ref={rootRef}
      className="sticky top-14 z-20 border-b border-[var(--border-subtle)] bg-[var(--bg-canvas)] shadow-[0_1px_0_0_var(--ring-highlight)_inset]"
    >
      <div className="mx-auto max-w-[1440px] px-4 py-2.5 sm:px-6 lg:px-8">
        {/* 单行主控条：搜索 + 高频领域快选 + 渐进筛选面板 + 结果与视图 */}
        <div className="flex flex-wrap items-center gap-2 lg:flex-nowrap">
          {/* 搜索框 */}
          <div className="relative w-full min-w-0 sm:w-auto sm:min-w-[210px] sm:flex-1 lg:max-w-[300px]">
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
                  ? '搜索英文、中文、释义或标签…'
                  : 'Search terms, meanings, or tags…'
              }
              aria-label={isZh ? '搜索专业术语' : 'Search terms'}
              className="h-9 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] pl-9 pr-3 text-sm text-[var(--ink-primary)] shadow-[0_1px_0_0_var(--ring-highlight)_inset] placeholder:text-[var(--ink-muted)] focus:border-[var(--border-strong)] focus:outline-none transition-colors"
            />
          </div>

          {/* 高频领域直显（全部 + Top 4） */}
          <div
            className="flex min-w-0 flex-1 items-center gap-1.5 overflow-x-auto no-scrollbar py-0.5"
            role="group"
            aria-label={isZh ? '常用领域' : 'Popular domains'}
          >
            <button
              type="button"
              onClick={() => onChange({ ...filter, domain: null })}
              className={`shrink-0 rounded-full border px-3 py-1 text-xs font-medium transition-all cursor-pointer ${
                filter.domain === null
                  ? 'border-[var(--ink-primary)] bg-[var(--ink-primary)] text-[var(--bg-canvas)] shadow-xs'
                  : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--ink-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--ink-primary)]'
              }`}
            >
              {isZh ? '全部' : 'All'}
            </button>

            {topDomains.map((domain) => {
              const active = filter.domain === domain.id;
              const count = domainCounts.get(domain.id) ?? 0;
              const dimmed = count === 0 && !active;
              return (
                <button
                  key={domain.id}
                  type="button"
                  onClick={() => onChange({ ...filter, domain: active ? null : domain.id })}
                  className={`inline-flex shrink-0 items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium transition-all cursor-pointer ${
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

            {/* 渐进披露触发按钮：收拢其余领域与概念类型 */}
            <button
              type="button"
              aria-expanded={panelOpen}
              aria-controls="openwords-filter-panel"
              onClick={() => setPanelOpen((prev) => !prev)}
              className={`inline-flex shrink-0 items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium transition-all cursor-pointer ${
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
          </div>

          {/* 右侧工具区：结果计数 + 排序 + 视图 */}
          <div className="ml-auto flex shrink-0 items-center gap-2">
            <span className="hidden font-code text-xs text-[var(--ink-muted)] sm:inline">
              {isZh ? `${resultCount} 条结果` : `${resultCount} results`}
            </span>

            <div className="relative">
              <select
                aria-label={isZh ? '排序方式' : 'Sort order'}
                value={filter.sort}
                onChange={(e) => onChange({ ...filter, sort: e.target.value as SortMode })}
                className="h-9 appearance-none rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] pl-3 pr-8 text-xs font-medium text-[var(--ink-secondary)] shadow-[0_1px_0_0_var(--ring-highlight)_inset] hover:border-[var(--border-strong)] focus:border-[var(--border-strong)] focus:outline-none cursor-pointer transition-colors"
              >
                <option value="id">{isZh ? '默认排序' : 'Index'}</option>
                <option value="alpha">{isZh ? '按 A–Z' : 'A–Z'}</option>
              </select>
              <ChevronDown
                className="pointer-events-none absolute right-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[var(--ink-muted)]"
                aria-hidden="true"
              />
            </div>

            <div className="inline-flex h-9 items-center rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-0.5 shadow-[0_1px_0_0_var(--ring-highlight)_inset]">
              <button
                type="button"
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

        {/* 已选筛选回显条（仅在有筛选条件时显现，零平时视觉噪声） */}
        {hasFilter && (
          <div className="mt-2 flex flex-wrap items-center gap-1.5 text-xs">
            <span className="font-code text-[var(--ink-muted)] sm:hidden">
              {isZh ? `${resultCount} 条结果` : `${resultCount} results`}
            </span>

            {activeDomain && isOverflowDomainActive && (
              <button
                type="button"
                onClick={() => onChange({ ...filter, domain: null })}
                className="inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11.5px] font-medium text-white cursor-pointer hover:opacity-90 transition-opacity"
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
                className="inline-flex items-center gap-1 rounded-full border border-[var(--ink-primary)] bg-[var(--ink-primary)] px-2.5 py-0.5 text-[11.5px] font-medium text-[var(--bg-canvas)] cursor-pointer hover:opacity-90 transition-opacity"
              >
                <span>{isZh ? activeKind.nameZh : activeKind.nameEn}</span>
                <X className="h-3 w-3" aria-hidden="true" />
              </button>
            )}

            {filter.query.trim() && (
              <button
                type="button"
                onClick={() => onChange({ ...filter, query: '' })}
                className="inline-flex items-center gap-1 rounded-full border border-[var(--border-strong)] bg-[var(--bg-surface)] px-2.5 py-0.5 text-[11.5px] font-medium text-[var(--ink-primary)] cursor-pointer hover:bg-[var(--bg-subtle)] transition-colors"
              >
                <span>“{filter.query.trim()}”</span>
                <X className="h-3 w-3" aria-hidden="true" />
              </button>
            )}

            <button
              type="button"
              onClick={onReset}
              className="inline-flex items-center gap-1 px-1.5 py-0.5 font-medium text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] cursor-pointer transition-colors"
            >
              <RotateCcw className="h-3 w-3" aria-hidden="true" />
              <span>{isZh ? '重置' : 'Reset'}</span>
            </button>
          </div>
        )}

        {/* 按需展开的分组筛选面板：11 领域拆 3 簇 + 5 概念类型 */}
        {panelOpen && (
          <div
            id="openwords-filter-panel"
            className="mt-2.5 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 shadow-[0_12px_32px_-12px_rgba(0,0,0,0.16)]"
          >
            <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
              {DOMAIN_GROUPS.map((group) => (
                <div key={group.id} className="space-y-2">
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
                          onClick={() => {
                            onChange({ ...filter, domain: active ? null : domain.id });
                          }}
                          className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium transition-all cursor-pointer ${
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

            <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-[var(--border-subtle)] pt-3">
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
                      onClick={() => onChange({ ...filter, kind: active ? null : kind.id })}
                      className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-[11.5px] font-medium transition-all cursor-pointer ${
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
                className="inline-flex h-8 items-center rounded-lg bg-[var(--ink-primary)] px-3.5 text-xs font-medium text-[var(--bg-canvas)] cursor-pointer hover:opacity-90 transition-opacity"
              >
                {isZh ? `查看 ${resultCount} 条` : `Show ${resultCount}`}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
