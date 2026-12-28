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

/** 生产环境跳过启动期对全量千余条记录的逐条 Zod parse（CI validate 已全量校验） */
const SHOULD_VALIDATE_AT_RUNTIME = !import.meta.env.PROD;

/** 经边界解析后的只读领域列表 */
export const DOMAINS: readonly Domain[] = SHOULD_VALIDATE_AT_RUNTIME
  ? domainsJson.map((item) => DomainSchema.parse(item))
  : (domainsJson as Domain[]);

/** 经边界解析后的只读概念类型列表 */
export const KINDS: readonly Kind[] = SHOULD_VALIDATE_AT_RUNTIME
  ? kindsJson.map((item) => KindSchema.parse(item))
  : (kindsJson as Kind[]);

/** 经边界解析后的只读场景配方列表（20 套高频跨词条配方） */
export const RECIPES: readonly Recipe[] = SHOULD_VALIDATE_AT_RUNTIME
  ? recipesJson.map((item) => RecipeSchema.parse(item))
  : (recipesJson as Recipe[]);

export const RECIPE_BY_ID: ReadonlyMap<string, Recipe> = new Map(RECIPES.map((r) => [r.id, r]));

// 自动聚合所有领域的中文词库分片，新增领域无需修改本文件
const termModules = import.meta.glob<unknown[]>('../../data/terms/*.json', {
  eager: true,
  import: 'default',
});

const rawTerms: unknown[] = Object.values(termModules).flat();

/** 经边界解析后的全部专业术语（按 id 升序，中文原文） */
export const TERMS: readonly Term[] = rawTerms
  .map((item) => (SHOULD_VALIDATE_AT_RUNTIME ? TermSchema.parse(item) : (item as Term)))
  .sort((a, b) => a.id - b.id);

export const DOMAIN_MAP: ReadonlyMap<DomainId, Domain> = new Map(DOMAINS.map((d) => [d.id, d]));
export const KIND_MAP: ReadonlyMap<KindId, Kind> = new Map(KINDS.map((k) => [k.id, k]));
export const TERM_BY_SLUG: ReadonlyMap<string, Term> = new Map(TERMS.map((t) => [t.slug, t]));

// 英文词库采用按需懒加载并缓存，避免打入中文首屏主包（导出 live bindings 以兼容既有调用）
let englishCatalogLoaded = false;
let englishCatalogPromise: Promise<readonly Term[]> | null = null;

/** 按 slug 索引的英文词条翻译包（英文词库加载前为空 Map） */
export let TERMS_EN_MAP: ReadonlyMap<string, TermEnTranslation> = new Map();

/** 经边界合并后的全部英文专业术语（按 id 升序；英文词库加载前为空数组） */
export let TERMS_EN: readonly Term[] = [];

/** 按 slug 索引的英文术语映射（英文词库加载前为空 Map） */
export let TERM_EN_BY_SLUG: ReadonlyMap<string, Term> = new Map();

function applyEnglishRawMap(rawTermsEn: Record<string, unknown>, validate: boolean): readonly Term[] {
  const nextMap = new Map<string, TermEnTranslation>(
    Object.entries(rawTermsEn).map(([slug, entry]) => [
      slug,
      validate ? TermEnTranslationSchema.parse(entry) : (entry as TermEnTranslation),
    ]),
  );
  TERMS_EN_MAP = nextMap;
  const merged = TERMS.map((term) => {
    const enEntry = nextMap.get(term.slug);
    if (!enEntry) return term;
    return {
      ...term,
      summary: enEntry.summary,
      promptExample: enEntry.promptExample,
      tags: enEntry.tags,
      demo: enEntry.demo,
    };
  });
  TERMS_EN = merged;
  TERM_EN_BY_SLUG = new Map(merged.map((t) => [t.slug, t]));
  englishCatalogLoaded = true;
  return merged;
}

/** 英文词库是否已加载进内存缓存 */
export function isEnglishCatalogLoaded(): boolean {
  return englishCatalogLoaded;
}

/** 按需异步加载并缓存英文词库（并发调用共享同一 Promise） */
export function loadEnglishCatalog(): Promise<readonly Term[]> {
  if (englishCatalogLoaded) {
    return Promise.resolve(TERMS_EN);
  }
  if (!englishCatalogPromise) {
    englishCatalogPromise = import('./termsEnBundle')
      .then((mod) => applyEnglishRawMap(mod.rawTermsEn, SHOULD_VALIDATE_AT_RUNTIME))
      .catch((error) => {
        englishCatalogPromise = null;
        throw error;
      });
  }
  return englishCatalogPromise;
}

/** 独立校验入口：无论运行环境如何，强制用 Zod 全量校验词库与元数据 */
export async function validateCatalogData(): Promise<{
  domains: number;
  kinds: number;
  recipes: number;
  terms: number;
  termsEn: number;
}> {
  domainsJson.forEach((item) => DomainSchema.parse(item));
  kindsJson.forEach((item) => KindSchema.parse(item));
  recipesJson.forEach((item) => RecipeSchema.parse(item));
  rawTerms.forEach((item) => TermSchema.parse(item));
  const mod = await import('./termsEnBundle');
  const entries = Object.entries(mod.rawTermsEn);
  entries.forEach(([, entry]) => TermEnTranslationSchema.parse(entry));
  return {
    domains: domainsJson.length,
    kinds: kindsJson.length,
    recipes: recipesJson.length,
    terms: rawTerms.length,
    termsEn: entries.length,
  };
}

/** 仅用于单元测试重置英文词库懒加载缓存 */
export function __resetEnglishCatalogForTest(): void {
  englishCatalogLoaded = false;
  englishCatalogPromise = null;
  TERMS_EN_MAP = new Map();
  TERMS_EN = [];
  TERM_EN_BY_SLUG = new Map();
}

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

/** 按语言获取全部词条列表（英文词库未加载前返回已加载集合或中文回退） */
export function getTerms(locale: 'zh' | 'en'): readonly Term[] {
  if (locale === 'en') {
    return englishCatalogLoaded ? TERMS_EN : TERMS;
  }
  return TERMS;
}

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
