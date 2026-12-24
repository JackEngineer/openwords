/// <reference types="vite/client" />
import { DomainPromptFileSchema, type DomainId, type TermPromptItem } from '@/schema/term';

/** 按领域分片的实战提示词库懒加载器（首屏零膨胀，按需缓存） */
const promptLoaders = import.meta.glob<Record<string, unknown>>('../../data/prompts/*.json', {
  import: 'default',
});

const domainCache = new Map<DomainId, Record<string, TermPromptItem[]>>();
const inflight = new Map<DomainId, Promise<Record<string, TermPromptItem[]>>>();

export async function loadTermPrompts(domain: DomainId, slug: string): Promise<TermPromptItem[]> {
  const cached = domainCache.get(domain);
  if (cached) return cached[slug] ?? [];

  let pending = inflight.get(domain);
  if (!pending) {
    const key = `../../data/prompts/${domain}.json`;
    const loader = promptLoaders[key];
    if (!loader) return [];
    const nextPending = loader()
      .then((raw) => {
        const parsed = DomainPromptFileSchema.parse(raw);
        domainCache.set(domain, parsed);
        inflight.delete(domain);
        return parsed;
      })
      .catch(() => {
        inflight.delete(domain);
        return {};
      });
    inflight.set(domain, nextPending);
    pending = nextPending;
  }

  const resolved = await pending;
  return resolved[slug] ?? [];
}
