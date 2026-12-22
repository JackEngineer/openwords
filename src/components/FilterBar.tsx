import type { RefObject } from 'react';
import { ChevronDown, LayoutGrid, List, RotateCcw, Search } from 'lucide-react';
import { DOMAINS, KINDS } from '@/data/catalog';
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
  const hasFilter = Boolean(filter.domain || filter.kind || filter.query.trim());

  return (
    <div className="sticky top-14 z-20 border-b border-[var(--border-subtle)] bg-[color-mix(in_srgb,var(--bg-canvas)_92%,transparent)] backdrop-blur-xl shadow-[0_1px_0_0_var(--ring-highlight)_inset]">
      <div className="mx-auto max-w-[1440px] space-y-2.5 px-4 py-3 sm:px-6 lg:px-8">
        {/* 第一行：搜索 + 排序 + 视图切换 */}
        <div className="flex flex-wrap items-center gap-2">
          <div className="relative w-full min-w-0 sm:w-auto sm:min-w-[220px] sm:flex-1">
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
                locale === 'zh'
                  ? '搜索英文、中文、释义或标签…'
                  : 'Search terms, meanings, or tags…'
              }
              aria-label={locale === 'zh' ? '搜索专业术语' : 'Search terms'}
              className="h-9 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] pl-9 pr-3 text-sm text-[var(--ink-primary)] shadow-[0_1px_0_0_var(--ring-highlight)_inset] placeholder:text-[var(--ink-muted)] focus:border-[var(--border-strong)] focus:outline-none transition-colors"
            />
          </div>

          <div className="flex items-center gap-2">
            <div className="relative">
              <select
                aria-label={locale === 'zh' ? '排序方式' : 'Sort order'}
                value={filter.sort}
                onChange={(e) => onChange({ ...filter, sort: e.target.value as SortMode })}
                className="h-9 appearance-none rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] pl-3 pr-8 text-xs font-medium text-[var(--ink-secondary)] shadow-[0_1px_0_0_var(--ring-highlight)_inset] hover:border-[var(--border-strong)] focus:border-[var(--border-strong)] focus:outline-none cursor-pointer transition-colors"
              >
                <option value="id">{locale === 'zh' ? '默认排序' : 'Index'}</option>
                <option value="alpha">{locale === 'zh' ? '按 A–Z' : 'A–Z'}</option>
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
                aria-label={locale === 'zh' ? '网格视图' : 'Grid view'}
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
                aria-label={locale === 'zh' ? '列表视图' : 'List view'}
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

        {/* 第二行：领域胶囊 */}
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5 lg:flex-wrap lg:overflow-visible">
          <button
            type="button"
            onClick={() => onChange({ ...filter, domain: null })}
            className={`shrink-0 rounded-full border px-3 py-1 text-xs font-medium transition-all cursor-pointer ${
              filter.domain === null
                ? 'border-[var(--ink-primary)] bg-[var(--ink-primary)] text-[var(--bg-canvas)] shadow-xs'
                : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--ink-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--ink-primary)]'
            }`}
          >
            {locale === 'zh' ? '全部领域' : 'All'}
          </button>
          {DOMAINS.map((domain) => {
            const active = filter.domain === domain.id;
            const count = domainCounts.get(domain.id) ?? 0;
            return (
              <button
                key={domain.id}
                type="button"
                onClick={() => onChange({ ...filter, domain: active ? null : domain.id })}
                className={`inline-flex shrink-0 items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium transition-all cursor-pointer ${
                  active
                    ? 'border-transparent text-white shadow-xs'
                    : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--ink-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--ink-primary)]'
                }`}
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
                <span>{locale === 'zh' ? domain.nameZh : domain.nameEn}</span>
                <span className={`font-code text-[10.5px] ${active ? 'opacity-85' : 'text-[var(--ink-muted)]'}`}>
                  {count}
                </span>
              </button>
            );
          })}
        </div>

        {/* 第三行：类型胶囊 + 匹配计数 */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
            {KINDS.map((kind) => {
              const active = filter.kind === kind.id;
              const count = kindCounts.get(kind.id) ?? 0;
              return (
                <button
                  key={kind.id}
                  type="button"
                  onClick={() => onChange({ ...filter, kind: active ? null : kind.id })}
                  className={`inline-flex shrink-0 items-center gap-1.5 rounded-lg border px-2.5 py-0.5 text-[11.5px] font-medium transition-all cursor-pointer ${
                    active
                      ? 'border-[var(--ink-primary)] bg-[var(--ink-primary)] text-[var(--bg-canvas)]'
                      : 'border-[var(--border-subtle)] bg-[var(--bg-surface)]/70 text-[var(--ink-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--ink-primary)]'
                  }`}
                >
                  <span>{locale === 'zh' ? kind.nameZh : kind.nameEn}</span>
                  <span className={`font-code text-[10px] ${active ? 'opacity-80' : 'text-[var(--ink-muted)]'}`}>
                    {count}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-3 text-xs text-[var(--ink-muted)]">
            <span className="font-code">
              {locale === 'zh' ? `${resultCount} 条结果` : `${resultCount} results`}
            </span>
            {hasFilter && (
              <button
                type="button"
                onClick={onReset}
                className="inline-flex items-center gap-1 font-medium text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] cursor-pointer transition-colors"
              >
                <RotateCcw className="h-3 w-3" aria-hidden="true" />
                <span>{locale === 'zh' ? '重置' : 'Reset'}</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
