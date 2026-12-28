import { DomainIdSchema, KindIdSchema, type DomainId, type KindId, type Term } from '@/schema/term';

export type SortMode = 'id' | 'alpha';
export type ViewMode = 'grid' | 'list';

export interface FilterState {
  domain: DomainId | null;
  kind: KindId | null;
  query: string;
  sort: SortMode;
  customLabOnly: boolean;
}

export const INITIAL_FILTER: FilterState = {
  domain: null,
  kind: null,
  query: '',
  sort: 'id',
  customLabOnly: false,
};

/** 缓存每个词条预计算的小写检索文本，避免每次键盘输入重复拼接与 toLowerCase */
const searchIndexCache = new WeakMap<Term, string>();

function getTermSearchText(term: Term): string {
  let cached = searchIndexCache.get(term);
  if (cached === undefined) {
    cached = [term.en, term.zh, term.summary, term.promptExample, ...term.tags]
      .join('\0')
      .toLowerCase();
    searchIndexCache.set(term, cached);
  }
  return cached;
}

function matchesTerm(term: Term, state: FilterState, normalizedQuery: string): boolean {
  if (state.customLabOnly && term.demo.engine !== 'custom') return false;
  if (state.domain && term.domain !== state.domain) return false;
  if (state.kind && term.kind !== state.kind) return false;
  if (normalizedQuery && !getTermSearchText(term).includes(normalizedQuery)) return false;
  return true;
}

/** 组合筛选与排序纯函数 */
export function filterTerms(terms: readonly Term[], state: FilterState): Term[] {
  const q = state.query.trim().toLowerCase();
  const filtered = terms.filter((term) => matchesTerm(term, state, q));

  const sorted = [...filtered];
  sorted.sort((a, b) => {
    if (state.sort === 'alpha') return a.en.localeCompare(b.en, 'en');
    return a.id - b.id;
  });
  return sorted;
}

/** 计算给定领域下满足当前其他筛选条件（类型/关键词/精选实验室）的词数 */
export function countByDomain(terms: readonly Term[], state: FilterState): Map<DomainId, number> {
  const counts = new Map<DomainId, number>();
  const q = state.query.trim().toLowerCase();
  const relaxed = { ...state, domain: null };
  for (const term of terms) {
    if (!matchesTerm(term, relaxed, q)) continue;
    counts.set(term.domain, (counts.get(term.domain) ?? 0) + 1);
  }
  return counts;
}

/** 计算给定类型下满足当前其他筛选条件（领域/关键词/精选实验室）的词数 */
export function countByKind(terms: readonly Term[], state: FilterState): Map<KindId, number> {
  const counts = new Map<KindId, number>();
  const q = state.query.trim().toLowerCase();
  const relaxed = { ...state, kind: null };
  for (const term of terms) {
    if (!matchesTerm(term, relaxed, q)) continue;
    counts.set(term.kind, (counts.get(term.kind) ?? 0) + 1);
  }
  return counts;
}

/** 计算满足当前其他筛选条件（领域/类型/关键词）的定制交互实验室数量 */
export function countCustomLabs(terms: readonly Term[], state: FilterState): number {
  const q = state.query.trim().toLowerCase();
  const labState = { ...state, customLabOnly: true };
  let count = 0;
  for (const term of terms) {
    if (matchesTerm(term, labState, q)) count += 1;
  }
  return count;
}

/** 从 URL query 读取初始筛选、打开词条与初始语言 */
export function readUrlState(): {
  filter: FilterState;
  termSlug: string | null;
  locale: 'zh' | 'en';
} {
  if (typeof window === 'undefined') {
    return { filter: INITIAL_FILTER, termSlug: null, locale: 'zh' };
  }
  const params = new URLSearchParams(window.location.search);
  const domainParsed = DomainIdSchema.safeParse(params.get('domain'));
  const kindParsed = KindIdSchema.safeParse(params.get('kind'));
  const sortParam = params.get('sort');
  const sort: SortMode = sortParam === 'alpha' ? 'alpha' : 'id';
  const customLabOnly = params.get('lab') === '1';
  const locale: 'zh' | 'en' = params.get('lang') === 'en' ? 'en' : 'zh';

  return {
    filter: {
      domain: domainParsed.success ? domainParsed.data : null,
      kind: kindParsed.success ? kindParsed.data : null,
      query: params.get('q') || '',
      sort,
      customLabOnly,
    },
    termSlug: params.get('term') || null,
    locale,
  };
}

/** OpenWords 自身管理的 URL 查询参数键（同步时仅增删这些键，保留 utm_*、ref 等外部参数） */
const MANAGED_QUERY_KEYS = ['domain', 'kind', 'lab', 'q', 'sort', 'term'] as const;

/** 把当前筛选与弹窗词条同步回 URL query（使用 replaceState 避免污染后退栈，并保留外部查询参数） */
export function writeUrlState(
  filter: FilterState,
  termSlug: string | null,
): void {
  if (typeof window === 'undefined') return;
  const params = new URLSearchParams(window.location.search);
  for (const key of MANAGED_QUERY_KEYS) {
    params.delete(key);
  }
  if (filter.domain) params.set('domain', filter.domain);
  if (filter.kind) params.set('kind', filter.kind);
  if (filter.customLabOnly) params.set('lab', '1');
  if (filter.query.trim()) params.set('q', filter.query.trim());
  if (filter.sort !== 'id') params.set('sort', filter.sort);
  if (termSlug) params.set('term', termSlug);

  const qs = params.toString();
  const next = `${window.location.pathname}${qs ? `?${qs}` : ''}${window.location.hash}`;
  const current = `${window.location.pathname}${window.location.search}${window.location.hash}`;
  if (next === current) return;

  try {
    window.history.replaceState(null, '', next);
  } catch {
    // 忽略受限沙箱或浏览器限流下的 History API 异常
  }
}
