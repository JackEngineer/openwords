import { DomainIdSchema, KindIdSchema, type DomainId, type KindId, type Term } from '@/schema/term';

export type SortMode = 'mentions' | 'id' | 'alpha';
export type ViewMode = 'grid' | 'list';
export type ActiveTab = 'lexicon' | 'sources';

export interface FilterState {
  domain: DomainId | null;
  kind: KindId | null;
  author: string | null;
  query: string;
  sort: SortMode;
}

export const INITIAL_FILTER: FilterState = {
  domain: null,
  kind: null,
  author: null,
  query: '',
  sort: 'mentions',
};

/** 组合筛选与排序纯函数 */
export function filterTerms(terms: readonly Term[], state: FilterState): Term[] {
  const q = state.query.trim().toLowerCase();

  const filtered = terms.filter((term) => {
    if (state.domain && term.domain !== state.domain) return false;
    if (state.kind && term.kind !== state.kind) return false;
    if (state.author && !term.authors.some((a) => a.toLowerCase() === state.author!.toLowerCase())) {
      return false;
    }
    if (q) {
      const haystacks = [
        term.en,
        term.zh,
        term.summary,
        term.promptExample,
        ...term.tags,
        ...term.authors,
      ];
      if (!haystacks.some((h) => h.toLowerCase().includes(q))) return false;
    }
    return true;
  });

  const sorted = [...filtered];
  sorted.sort((a, b) => {
    if (state.sort === 'id') return a.id - b.id;
    if (state.sort === 'alpha') return a.en.localeCompare(b.en, 'en');
    return b.mentions - a.mentions || a.id - b.id;
  });
  return sorted;
}

/** 计算给定领域下满足当前其他筛选条件（类型/作者/关键词）的词数 */
export function countByDomain(terms: readonly Term[], state: FilterState): Map<DomainId, number> {
  const counts = new Map<DomainId, number>();
  const subset = filterTerms(terms, { ...state, domain: null });
  for (const term of subset) {
    counts.set(term.domain, (counts.get(term.domain) ?? 0) + 1);
  }
  return counts;
}

/** 计算给定类型下满足当前其他筛选条件（领域/作者/关键词）的词数 */
export function countByKind(terms: readonly Term[], state: FilterState): Map<KindId, number> {
  const counts = new Map<KindId, number>();
  const subset = filterTerms(terms, { ...state, kind: null });
  for (const term of subset) {
    counts.set(term.kind, (counts.get(term.kind) ?? 0) + 1);
  }
  return counts;
}

/** 从 URL query 读取初始筛选与打开词条 */
export function readUrlState(): {
  filter: FilterState;
  termSlug: string | null;
  tab: ActiveTab;
} {
  if (typeof window === 'undefined') {
    return { filter: INITIAL_FILTER, termSlug: null, tab: 'lexicon' };
  }
  const params = new URLSearchParams(window.location.search);
  const domainParsed = DomainIdSchema.safeParse(params.get('domain'));
  const kindParsed = KindIdSchema.safeParse(params.get('kind'));
  const sortParam = params.get('sort');
  const sort: SortMode =
    sortParam === 'id' || sortParam === 'alpha' || sortParam === 'mentions'
      ? sortParam
      : 'mentions';
  const tab: ActiveTab = params.get('tab') === 'sources' ? 'sources' : 'lexicon';

  return {
    filter: {
      domain: domainParsed.success ? domainParsed.data : null,
      kind: kindParsed.success ? kindParsed.data : null,
      author: params.get('author') || null,
      query: params.get('q') || '',
      sort,
    },
    termSlug: params.get('term') || null,
    tab,
  };
}

/** 把当前筛选与弹窗词条同步回 URL query（使用 replaceState 避免污染后退栈） */
export function writeUrlState(
  filter: FilterState,
  termSlug: string | null,
  tab: ActiveTab,
): void {
  if (typeof window === 'undefined') return;
  const params = new URLSearchParams();
  if (tab === 'sources') params.set('tab', 'sources');
  if (filter.domain) params.set('domain', filter.domain);
  if (filter.kind) params.set('kind', filter.kind);
  if (filter.author) params.set('author', filter.author);
  if (filter.query.trim()) params.set('q', filter.query.trim());
  if (filter.sort !== 'mentions') params.set('sort', filter.sort);
  if (termSlug) params.set('term', termSlug);

  const qs = params.toString();
  const next = `${window.location.pathname}${qs ? `?${qs}` : ''}${window.location.hash}`;
  window.history.replaceState(null, '', next);
}

/** 格式化数字（例如 1625168 → 162.5万 / 1.6M） */
export function formatCompactNumber(num: number, locale: 'zh' | 'en'): string {
  if (locale === 'zh') {
    if (num >= 10000) return `${(num / 10000).toFixed(num >= 100000 ? 1 : 1)}万`;
    return num.toLocaleString('zh-CN');
  }
  if (num >= 1_000_000) return `${(num / 1_000_000).toFixed(1)}M`;
  if (num >= 1_000) return `${(num / 1_000).toFixed(1)}K`;
  return String(num);
}
