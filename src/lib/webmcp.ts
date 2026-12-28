import {
  DOMAINS,
  getTerms,
  isEnglishCatalogLoaded,
  KINDS,
  loadEnglishCatalog,
  TERMS,
} from '@/data/catalog';
import { deriveAgentSpec } from '@/lib/agentSpec';
import { filterTerms, INITIAL_FILTER } from '@/lib/filterTerms';
import type { DomainId, KindId, Term } from '@/schema/term';

interface WebMcpToolDefinition {
  name: string;
  description: string;
  inputSchema: Record<string, unknown>;
  execute: (params: Record<string, unknown>) => unknown | Promise<unknown>;
}

interface ModelContextLike {
  registerTool: (tool: WebMcpToolDefinition) => void | (() => void);
  unregisterTool?: (name: string) => void;
}

interface NavigatorWithModelContext extends Navigator {
  modelContext?: ModelContextLike;
}

export interface OpenWordsWebMcpHandlers {
  getLocale: () => 'zh' | 'en';
  onFocusTerm: (term: Term) => void;
  onFilterDomain: (domain: DomainId | null) => void;
}

function getModelContext(): ModelContextLike | null {
  if (typeof navigator === 'undefined') return null;
  const ctx = (navigator as NavigatorWithModelContext).modelContext;
  if (!ctx || typeof ctx.registerTool !== 'function') return null;
  return ctx;
}

/** 幂等注册浏览器端 WebMCP 工具（不支持时静默跳过） */
export function registerOpenWordsWebMcp(handlers: OpenWordsWebMcpHandlers): () => void {
  const ctx = getModelContext();
  if (!ctx) return () => {};

  const cleanups: Array<() => void> = [];
  const registeredNames: string[] = [];

  const register = (tool: WebMcpToolDefinition) => {
    try {
      const result = ctx.registerTool(tool);
      registeredNames.push(tool.name);
      if (typeof result === 'function') {
        cleanups.push(result);
      }
    } catch {
      // 忽略宿主重复注册或未就绪异常
    }
  };

  register({
    name: 'openwords_search',
    description: `Search OpenWords (${TERMS.length} cross-domain terms across ${DOMAINS.length} domains) by keyword, domain, or kind and return structured agent directives.`,
    inputSchema: {
      type: 'object',
      properties: {
        query: { type: 'string' },
        domain: { type: 'string' },
        kind: { type: 'string' },
        limit: { type: 'number' },
      },
    },
    execute: (params) => {
      const locale = handlers.getLocale();
      const run = () => {
        const terms = getTerms(locale);
        const query = typeof params.query === 'string' ? params.query : '';
        const domain: DomainId | null =
          typeof params.domain === 'string' && DOMAINS.some((d) => d.id === params.domain)
            ? (params.domain as DomainId)
            : null;
        const kind: KindId | null =
          typeof params.kind === 'string' && KINDS.some((k) => k.id === params.kind)
            ? (params.kind as KindId)
            : null;
        const limit = Math.max(1, Math.min(20, Number(params.limit) || 6));

        const matched = filterTerms(terms, { ...INITIAL_FILTER, query, domain, kind }).slice(0, limit);
        return {
          locale,
          count: matched.length,
          results: matched.map((term) => ({
            slug: term.slug,
            en: term.en,
            zh: term.zh,
            domain: term.domain,
            kind: term.kind,
            summary: term.summary,
            agentSpec: deriveAgentSpec(term, locale),
          })),
        };
      };
      if (locale === 'en' && !isEnglishCatalogLoaded()) {
        return loadEnglishCatalog().then(run);
      }
      return run();
    },
  });

  register({
    name: 'openwords_get_term',
    description: 'Return full details and agent directive for a single OpenWords term slug.',
    inputSchema: {
      type: 'object',
      properties: {
        slug: { type: 'string' },
      },
      required: ['slug'],
    },
    execute: (params) => {
      const locale = handlers.getLocale();
      const run = () => {
        const slug = typeof params.slug === 'string' ? params.slug.trim() : '';
        const term = getTerms(locale).find((t) => t.slug === slug);
        if (!term) return { error: `Term not found: ${slug}` };
        return {
          ...term,
          agentSpec: deriveAgentSpec(term, locale),
        };
      };
      if (locale === 'en' && !isEnglishCatalogLoaded()) {
        return loadEnglishCatalog().then(run);
      }
      return run();
    },
  });

  register({
    name: 'openwords_focus_term',
    description: 'Filter by domain or open a specific term lab dialog in the current OpenWords page.',
    inputSchema: {
      type: 'object',
      properties: {
        slug: { type: 'string' },
        domain: { type: 'string' },
      },
    },
    execute: (params) => {
      const locale = handlers.getLocale();
      const run = () => {
        const domain = typeof params.domain === 'string' ? params.domain : '';
        if (domain === 'all') {
          handlers.onFilterDomain(null);
        } else if (DOMAINS.some((d) => d.id === domain)) {
          handlers.onFilterDomain(domain as DomainId);
        }
        const slug = typeof params.slug === 'string' ? params.slug.trim() : '';
        if (slug) {
          const term = getTerms(locale).find((t) => t.slug === slug);
          if (!term) return { ok: false, error: `Term not found: ${slug}` };
          handlers.onFocusTerm(term);
          return { ok: true, opened: term.slug };
        }
        return { ok: true, domain: domain || 'all' };
      };
      if (locale === 'en' && !isEnglishCatalogLoaded()) {
        return loadEnglishCatalog().then(run);
      }
      return run();
    },
  });

  return () => {
    for (const cleanup of cleanups) {
      cleanup();
    }
    if (typeof ctx.unregisterTool === 'function') {
      for (const name of registeredNames) {
        ctx.unregisterTool(name);
      }
    }
  };
}
