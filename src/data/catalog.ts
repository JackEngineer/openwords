import domainsJson from '../../data/domains.json';
import kindsJson from '../../data/kinds.json';
import gameFeelTerms from '../../data/terms/game-feel.json';
import softwareTerms from '../../data/terms/software-engineering.json';
import aiAgentTerms from '../../data/terms/ai-agent.json';
import uiUxTerms from '../../data/terms/ui-ux.json';
import visualDesignTerms from '../../data/terms/visual-design.json';
import graphicsCinemaTerms from '../../data/terms/graphics-cinema.json';
import contentGrowthTerms from '../../data/terms/content-growth.json';
import productDocsTerms from '../../data/terms/product-docs.json';
import audioDesignTerms from '../../data/terms/audio-design.json';
import typographyGraphicTerms from '../../data/terms/typography-graphic.json';
import securityPrivacyTerms from '../../data/terms/security-privacy.json';
import mentalModelsTerms from '../../data/terms/mental-models.json';
import cognitiveBiasesTerms from '../../data/terms/cognitive-biases.json';
import cmfArchitectureTerms from '../../data/terms/cmf-architecture.json';
import gameFeelTermsEn from '../../data/terms-en/game-feel.json';
import softwareTermsEn from '../../data/terms-en/software-engineering.json';
import aiAgentTermsEn from '../../data/terms-en/ai-agent.json';
import uiUxTermsEn from '../../data/terms-en/ui-ux.json';
import visualDesignTermsEn from '../../data/terms-en/visual-design.json';
import graphicsCinemaTermsEn from '../../data/terms-en/graphics-cinema.json';
import contentGrowthTermsEn from '../../data/terms-en/content-growth.json';
import productDocsTermsEn from '../../data/terms-en/product-docs.json';
import audioDesignTermsEn from '../../data/terms-en/audio-design.json';
import typographyGraphicTermsEn from '../../data/terms-en/typography-graphic.json';
import securityPrivacyTermsEn from '../../data/terms-en/security-privacy.json';
import mentalModelsTermsEn from '../../data/terms-en/mental-models.json';
import cognitiveBiasesTermsEn from '../../data/terms-en/cognitive-biases.json';
import cmfArchitectureTermsEn from '../../data/terms-en/cmf-architecture.json';
import {
  DomainSchema,
  KindSchema,
  TermEnTranslationSchema,
  TermSchema,
  type Domain,
  type DomainId,
  type Kind,
  type KindId,
  type Term,
  type TermEnTranslation,
} from '@/schema/term';

/** 经边界解析后的只读领域列表 */
export const DOMAINS: readonly Domain[] = domainsJson.map((item) => DomainSchema.parse(item));

/** 经边界解析后的只读概念类型列表 */
export const KINDS: readonly Kind[] = kindsJson.map((item) => KindSchema.parse(item));

const rawTerms = [
  ...gameFeelTerms,
  ...softwareTerms,
  ...aiAgentTerms,
  ...uiUxTerms,
  ...visualDesignTerms,
  ...graphicsCinemaTerms,
  ...contentGrowthTerms,
  ...productDocsTerms,
  ...audioDesignTerms,
  ...typographyGraphicTerms,
  ...securityPrivacyTerms,
  ...mentalModelsTerms,
  ...cognitiveBiasesTerms,
  ...cmfArchitectureTerms,
];

/** 经边界解析后的全部专业术语（按 id 升序，中文原文） */
export const TERMS: readonly Term[] = rawTerms
  .map((item) => TermSchema.parse(item))
  .sort((a, b) => a.id - b.id);

const rawTermsEn: Record<string, unknown> = {
  ...gameFeelTermsEn,
  ...softwareTermsEn,
  ...aiAgentTermsEn,
  ...uiUxTermsEn,
  ...visualDesignTermsEn,
  ...graphicsCinemaTermsEn,
  ...contentGrowthTermsEn,
  ...productDocsTermsEn,
  ...audioDesignTermsEn,
  ...typographyGraphicTermsEn,
  ...securityPrivacyTermsEn,
  ...mentalModelsTermsEn,
  ...cognitiveBiasesTermsEn,
  ...cmfArchitectureTermsEn,
};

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
