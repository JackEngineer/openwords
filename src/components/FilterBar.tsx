import type { RefObject } from 'react';
import { LayoutGrid, List, Search, X } from 'lucide-react';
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
  const hasFilter = Boolean(filter.domain || filter.kind || filter.author || filter.query.trim());

  return (
    <div className="sticky top-14 z-20 border-y border-[var(--border-subtle)] bg-[color-mix(in_srgb,var(--bg-canvas)_94%,transparent)] backdrop-blur-md">
      <div className="mx-auto max-w-[1440px] space-y-2.5 px-4 py-3 sm:px-6 lg:px-8">
        {/* 第一行：搜索 + 排序 + 视图切换 */}
        <div className="flex flex-wrap items-center gap-2">
          <div className="relative w-full min-w-0 sm:w-auto sm:flex-1 sm:min-w-[200px]">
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
              className="h-9 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] pl-9 pr-3 text-sm text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)] focus:border-[var(--border-strong)] focus:outline-none"
            />
          </div>

          <div className="flex items-center gap-2">
            <select
              aria-label={locale === 'zh' ? '排序方式' : 'Sort order'}
              value={filter.sort}
              onChange={(e) => onChange({ ...filter, sort: e.target.value as SortMode })}
              className="h-9 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] pl-2.5 pr-7 text-xs font-medium text-[var(--ink-secondary)] cursor-pointer"
            >
              <option value="mentions">{locale === 'zh' ? '按热度' : 'Mentions'}</option>
              <option value="id">{locale === 'zh' ? '按编号' : 'Index'}</option>
              <option value="alpha">{locale === 'zh' ? '按 A–Z' : 'A–Z'}</option>
            </select>

            <div className="inline-flex rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-0.5">
              <button
                type="button"
                onClick={() => onViewModeChange('grid')}
                aria-label={locale === 'zh' ? '网格视图' : 'Grid view'}
                className={`inline-flex h-7 w-7 items-center justify-center rounded-md cursor-pointer transition-colors ${
                  viewMode === 'grid'
                    ? 'bg-[var(--bg-subtle)] text-[var(--ink-primary)]'
                    : 'text-[var(--ink-muted)] hover:text-[var(--ink-primary)]'
                }`}
              >
                <LayoutGrid className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => onViewModeChange('list')}
                aria-label={locale === 'zh' ? '列表视图' : 'List view'}
                className={`inline-flex h-7 w-7 items-center justify-center rounded-md cursor-pointer transition-colors ${
                  viewMode === 'list'
                    ? 'bg-[var(--bg-subtle)] text-[var(--ink-primary)]'
                    : 'text-[var(--ink-muted)] hover:text-[var(--ink-primary)]'
                }`}
              >
                <List className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>

        {/* 第二行：领域胶囊（桌面端全部可见，移动端可横滑） */}
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5 lg:flex-wrap lg:overflow-visible">
          <button
            type="button"
            onClick={() => onChange({ ...filter, domain: null })}
            className={`shrink-0 rounded-full border px-2.5 py-1 text-xs font-medium transition-colors cursor-pointer ${
              filter.domain === null
                ? 'border-[var(--ink-primary)] bg-[var(--ink-primary)] text-[var(--bg-canvas)]'
                : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--ink-secondary)] hover:border-[var(--border-strong)]'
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
                className={`inline-flex shrink-0 items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium transition-colors cursor-pointer ${
                  active
                    ? 'border-transparent text-white'
                    : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--ink-secondary)] hover:border-[var(--border-strong)]'
                }`}
                style={active ? { backgroundColor: domain.accent } : undefined}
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
                  className={`inline-flex shrink-0 items-center gap-1 rounded-md border px-2 py-0.5 text-[11.5px] font-medium transition-colors cursor-pointer ${
                    active
                      ? 'border-[var(--ink-primary)] bg-[var(--ink-primary)] text-[var(--bg-canvas)]'
                      : 'border-[var(--border-subtle)] text-[var(--ink-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--ink-primary)]'
                  }`}
                >
                  <span>{locale === 'zh' ? kind.nameZh : kind.nameEn}</span>
                  <span className={`font-code text-[10px] ${active ? 'opacity-80' : 'text-[var(--ink-muted)]'}`}>
                    {count}
                  </span>
                </button>
              );
            })}

            {filter.author && (
              <button
                type="button"
                onClick={() => onChange({ ...filter, author: null })}
                className="inline-flex shrink-0 items-center gap-1 rounded-md border border-[var(--accent-brand)] px-2 py-0.5 text-[11.5px] font-medium text-[var(--accent-brand)] cursor-pointer"
              >
                <span>{filter.author}</span>
                <X className="h-3 w-3" aria-hidden="true" />
              </button>
            )}
          </div>

          <div className="flex items-center gap-3 text-xs text-[var(--ink-muted)]">
            <span className="font-code">
              {locale === 'zh' ? `${resultCount} 条结果` : `${resultCount} results`}
            </span>
            {hasFilter && (
              <button
                type="button"
                onClick={onReset}
                className="inline-flex items-center gap-1 text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] underline underline-offset-2 cursor-pointer"
              >
                <span>{locale === 'zh' ? '重置' : 'Reset'}</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
