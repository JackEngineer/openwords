/// <reference types="vite/client" />
import domainsJson from '../../data/domains.json';
import kindsJson from '../../data/kinds.json';
import recipesJson from '../../data/recipes.json';
import {
  DomainSchema,
  KindSchema,
  RecipeSchema,
  TermEnTranslationSchema,
  TermSchema,
  type Domain,
  type DomainId,
  type Kind,
  type KindId,
  type Recipe,
  type Term,
  type TermEnTranslation,
} from '@/schema/term';

/** 经边界解析后的只读领域列表 */
export const DOMAINS: readonly Domain[] = domainsJson.map((item) => DomainSchema.parse(item));

/** 经边界解析后的只读概念类型列表 */
export const KINDS: readonly Kind[] = kindsJson.map((item) => KindSchema.parse(item));

/** 经边界解析后的只读场景配方列表（16 套高频跨词条配方） */
export const RECIPES: readonly Recipe[] = recipesJson.map((item) => RecipeSchema.parse(item));

export const RECIPE_BY_ID: ReadonlyMap<string, Recipe> = new Map(RECIPES.map((r) => [r.id, r]));

// 自动聚合所有领域的中英文词库分片，新增领域无需修改本文件
const termModules = import.meta.glob<unknown[]>('../../data/terms/*.json', {
  eager: true,
  import: 'default',
});

const termEnModules = import.meta.glob<Record<string, unknown>>('../../data/terms-en/*.json', {
  eager: true,
  import: 'default',
});

const rawTerms: unknown[] = Object.values(termModules).flat();

/** 经边界解析后的全部专业术语（按 id 升序，中文原文） */
export const TERMS: readonly Term[] = rawTerms
  .map((item) => TermSchema.parse(item))
  .sort((a, b) => a.id - b.id);

const rawTermsEn: Record<string, unknown> = Object.assign({}, ...Object.values(termEnModules));

/** 按 slug 索引的英文词条翻译包 */
export const TERMS_EN_MAP: ReadonlyMap<string, TermEnTranslation> = new Map(
  Object.entries(rawTermsEn).map(([slug, entry]) => [slug, TermEnTranslationSchema.parse(entry)]),
);

/** 根据当前语言解析单个词条 */
export function resolveTerm(term: Term, locale: 'zh' | 'en'): Term {
  if (locale === 'zh') return term;
  const enEntry = TERMS_EN_MAP.get(term.slug);
  if (!enEntry) return term;
  return {
    ...term,
    summary: enEntry.summary,
    promptExample: enEntry.promptExample,
    tags: enEntry.tags,
    demo: enEntry.demo,
  };
}

/** 经边界合并后的全部英文专业术语（按 id 升序） */
export const TERMS_EN: readonly Term[] = TERMS.map((term) => resolveTerm(term, 'en'));

/** 按语言获取全部词条列表 */
export function getTerms(locale: 'zh' | 'en'): readonly Term[] {
  return locale === 'en' ? TERMS_EN : TERMS;
}

export const DOMAIN_MAP: ReadonlyMap<DomainId, Domain> = new Map(DOMAINS.map((d) => [d.id, d]));
export const KIND_MAP: ReadonlyMap<KindId, Kind> = new Map(KINDS.map((k) => [k.id, k]));
export const TERM_BY_SLUG: ReadonlyMap<string, Term> = new Map(TERMS.map((t) => [t.slug, t]));
export const TERM_EN_BY_SLUG: ReadonlyMap<string, Term> = new Map(TERMS_EN.map((t) => [t.slug, t]));

/** 获取某领域的所有术语数 */
export function getDomainCount(domainId: DomainId): number {
  return TERMS.filter((t) => t.domain === domainId).length;
}

/** 获取某个术语的关联推荐（优先同领域且共享标签） */
export function getRelatedTerms(term: Term, limit = 4, locale: 'zh' | 'en' = 'zh'): Term[] {
  const pool = getTerms(locale);
  const tagSet = new Set(term.tags);
  return pool
    .filter((candidate) => candidate.id !== term.id)
    .map((candidate) => {
      let score = 0;
      if (candidate.domain === term.domain) score += 4;
      if (candidate.kind === term.kind) score += 2;
      for (const tag of candidate.tags) {
        if (tagSet.has(tag)) score += 3;
      }
      if (candidate.demo.engine === 'custom') score += 1;
      return { candidate, score };
    })
    .sort((a, b) => b.score - a.score || (b.candidate.mentions ?? 0) - (a.candidate.mentions ?? 0) || a.candidate.id - b.candidate.id)
    .slice(0, limit)
    .map((entry) => entry.candidate);
}

/** 仓库与灵感源链接常量 */
export const REPO_URL = 'https://github.com/JackEngineer/openwords';
export const ORIGIN_POST_URL = 'https://x.com/poteto/status/2128224903812006072';
