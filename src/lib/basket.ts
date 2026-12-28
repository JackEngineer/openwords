import { deriveAgentSpec } from '@/lib/agentSpec';
import type { Term } from '@/schema/term';

/** 词囊拼装篮 localStorage 键名 */
export const BASKET_STORAGE_KEY = 'openwords.basket.v1';

/** 词囊拼装篮最大词条数量上限 */
export const BASKET_MAX_ITEMS = 8;

export type BasketToggleResult =
  | { status: 'added'; slugs: string[] }
  | { status: 'removed'; slugs: string[] }
  | { status: 'limit-reached'; slugs: readonly string[] }
  | { status: 'invalid'; slugs: readonly string[] };

/** 解析并清洗存储的词囊 JSON 字符串，自动容错损坏数据、过滤无效 slug 并截断上限 */
export function parseBasketSlugs(raw: string | null, validSlugs: ReadonlySet<string>): string[] {
  if (!raw) return [];
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    const seen = new Set<string>();
    const out: string[] = [];
    for (const item of parsed) {
      if (typeof item !== 'string') continue;
      const slug = item.trim();
      if (!slug || !validSlugs.has(slug) || seen.has(slug)) continue;
      seen.add(slug);
      out.push(slug);
      if (out.length >= BASKET_MAX_ITEMS) break;
    }
    return out;
  } catch {
    return [];
  }
}

/** 从 localStorage 安全恢复词囊 slug 列表，自动容错损坏数据、过滤无效 slug 并截断上限 */
export function readBasketSlugs(validSlugs: ReadonlySet<string>): string[] {
  if (typeof window === 'undefined') return [];
  try {
    return parseBasketSlugs(window.localStorage.getItem(BASKET_STORAGE_KEY), validSlugs);
  } catch {
    return [];
  }
}

/** 监听跨标签页 storage 事件，实时同步词囊内容 */
export function subscribeBasketStorage(
  validSlugs: ReadonlySet<string>,
  onSync: (slugs: string[]) => void,
): () => void {
  if (typeof window === 'undefined') return () => {};
  const onStorage = (event: StorageEvent) => {
    if (event.key !== BASKET_STORAGE_KEY && event.key !== null) return;
    const next = event.key === null ? [] : parseBasketSlugs(event.newValue, validSlugs);
    onSync(next);
  };
  window.addEventListener('storage', onStorage);
  return () => window.removeEventListener('storage', onStorage);
}

/** 持久化词囊 slug 列表到 localStorage（隐私模式或配额异常时静默降级） */
export function writeBasketSlugs(slugs: readonly string[]): void {
  if (typeof window === 'undefined') return;
  try {
    if (slugs.length === 0) {
      window.localStorage.removeItem(BASKET_STORAGE_KEY);
    } else {
      window.localStorage.setItem(BASKET_STORAGE_KEY, JSON.stringify(slugs));
    }
  } catch {
    // 忽略存储受限环境
  }
}

/** 切换单个词条是否在词囊中，严格执行 8 词上限 */
export function toggleBasketSlug(
  current: readonly string[],
  slug: string,
  validSlugs: ReadonlySet<string>,
): BasketToggleResult {
  if (!validSlugs.has(slug)) {
    return { status: 'invalid', slugs: current };
  }
  if (current.includes(slug)) {
    return {
      status: 'removed',
      slugs: current.filter((item) => item !== slug),
    };
  }
  if (current.length >= BASKET_MAX_ITEMS) {
    return {
      status: 'limit-reached',
      slugs: current,
    };
  }
  return {
    status: 'added',
    slugs: [...current, slug],
  };
}

/** 移除词囊中的单个词条 */
export function removeBasketSlug(current: readonly string[], slug: string): string[] {
  return current.filter((item) => item !== slug);
}

/** 按当前语言拼装包含所选术语、定义与机制约束的完整 AI 提示词（英文模式零汉字） */
export function buildBasketPrompt(terms: readonly Term[], locale: 'zh' | 'en'): string {
  if (terms.length === 0) return '';

  if (locale === 'en') {
    const header = `Apply the following ${terms.length} OpenWords mechanisms and constraints together in this design and implementation:`;
    const body = terms.flatMap((term, idx) => {
      const spec = deriveAgentSpec(term, 'en');
      return [
        '',
        `${idx + 1}. ${term.en}`,
        `   - Definition: ${term.summary}`,
        `   - Mechanism constraint: ${spec.directive}`,
        `   - Verification: ${spec.check}`,
      ];
    });
    const footer = [
      '',
      'Implement every constraint explicitly and summarize where each mechanism is applied and verified.',
    ];
    return [header, ...body, ...footer].join('\n');
  }

  const header = `请在本次设计与实现中严格组合应用以下 ${terms.length} 项 OpenWords 专业术语、定义与机制约束：`;
  const body = terms.flatMap((term, idx) => {
    const spec = deriveAgentSpec(term, 'zh');
    return [
      '',
      `${idx + 1}. ${term.zh}（${term.en}）`,
      `   - 定义：${term.summary}`,
      `   - 机制约束：${spec.directive}`,
      `   - 验收：${spec.check}`,
    ];
  });
  const footer = [
    '',
    '请逐条在方案与代码中落实上述约束，并在交付时简述每条机制的落地位置与验证方式。',
  ];
  return [header, ...body, ...footer].join('\n');
}
