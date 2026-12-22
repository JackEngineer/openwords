import domainsJson from '../../data/domains.json';
import kindsJson from '../../data/kinds.json';
import sourcesJson from '../../data/sources.json';
import gameFeelTerms from '../../data/terms/game-feel.json';
import softwareTerms from '../../data/terms/software-engineering.json';
import aiAgentTerms from '../../data/terms/ai-agent.json';
import uiUxTerms from '../../data/terms/ui-ux.json';
import visualDesignTerms from '../../data/terms/visual-design.json';
import graphicsCinemaTerms from '../../data/terms/graphics-cinema.json';
import contentGrowthTerms from '../../data/terms/content-growth.json';
import productDocsTerms from '../../data/terms/product-docs.json';
import audioDesignTerms from '../../data/terms/audio-design.json';
import {
  DomainSchema,
  KindSchema,
  SourcePostSchema,
  TermSchema,
  type Domain,
  type DomainId,
  type Kind,
  type KindId,
  type SourcePost,
  type Term,
} from '@/schema/term';

/** 经边界解析后的只读领域列表 */
export const DOMAINS: readonly Domain[] = domainsJson.map((item) => DomainSchema.parse(item));

/** 经边界解析后的只读概念类型列表 */
export const KINDS: readonly Kind[] = kindsJson.map((item) => KindSchema.parse(item));

/** 经边界解析后的只读来源帖列表 */
export const SOURCES: readonly SourcePost[] = sourcesJson.map((item) => SourcePostSchema.parse(item));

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
];

/** 经边界解析后的全部 184 条专业术语（按 id 升序） */
export const TERMS: readonly Term[] = rawTerms
  .map((item) => TermSchema.parse(item))
  .sort((a, b) => a.id - b.id);

export const DOMAIN_MAP: ReadonlyMap<DomainId, Domain> = new Map(DOMAINS.map((d) => [d.id, d]));
export const KIND_MAP: ReadonlyMap<KindId, Kind> = new Map(KINDS.map((k) => [k.id, k]));
export const TERM_BY_SLUG: ReadonlyMap<string, Term> = new Map(TERMS.map((t) => [t.slug, t]));

/** 获取某领域的所有术语数 */
export function getDomainCount(domainId: DomainId): number {
  return TERMS.filter((t) => t.domain === domainId).length;
}

/** 获取某个术语的关联推荐（优先同领域且共享标签或作者） */
export function getRelatedTerms(term: Term, limit = 4): Term[] {
  const tagSet = new Set(term.tags);
  return TERMS.filter((candidate) => candidate.id !== term.id)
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
    .sort((a, b) => b.score - a.score || b.candidate.mentions - a.candidate.mentions)
    .slice(0, limit)
    .map((entry) => entry.candidate);
}

/** 仓库与灵感源链接常量 */
export const REPO_URL = 'https://github.com/JackEngineer/openwords';
export const ORIGIN_POST_URL = 'https://x.com/poteto/status/2128224903812006072';
