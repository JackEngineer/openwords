import { DOMAIN_MAP, TERM_BY_SLUG, TERM_EN_BY_SLUG } from '@/data/catalog';
import type { Recipe, Term } from '@/schema/term';

/** 按当前语言解析配方所含的组合术语列表 */
export function resolveRecipeTerms(recipe: Recipe, locale: 'zh' | 'en'): Term[] {
  const lookup = locale === 'en' ? TERM_EN_BY_SLUG : TERM_BY_SLUG;
  return recipe.terms
    .map((slug) => lookup.get(slug))
    .filter((term): term is Term => Boolean(term));
}

function tokenizeQuery(raw: string): string[] {
  return raw
    .trim()
    .toLowerCase()
    .split(/[\s,，、/|+]+/)
    .map((token) => token.trim())
    .filter((token) => token.length > 0);
}

const MIN_RECIPE_SCORE = 12;
const CJK_CHAR_RE = /[\u4e00-\u9fa5]/g;
const LATIN_ALNUM_RE = /[a-z0-9]/g;

/** 校验搜索词是否达到自动浮出场景配方的最小信息量门槛（中文至少 2 汉字，英文/拉丁至少 3 字符） */
export function meetsRecipeQueryThreshold(raw: string): boolean {
  const normalized = raw.trim().toLowerCase();
  if (!normalized) return false;
  const cjkCount = normalized.match(CJK_CHAR_RE)?.length ?? 0;
  const latinCount = normalized.match(LATIN_ALNUM_RE)?.length ?? 0;
  if (cjkCount > 0) {
    return cjkCount >= 2 || latinCount >= 3;
  }
  return latinCount >= 3;
}

/** 根据用户大白话痛点、标题、步骤或包含术语检索匹配场景配方，按相关度降序返回 */
export function matchRecipes(recipes: readonly Recipe[], query: string): Recipe[] {
  const normalized = query.trim().toLowerCase();
  if (!meetsRecipeQueryThreshold(normalized)) return [];

  const tokens = tokenizeQuery(normalized);
  const scored: Array<{ recipe: Recipe; score: number }> = [];

  for (const recipe of recipes) {
    const titleHaystack = `${recipe.titleZh} ${recipe.titleEn} ${recipe.id}`.toLowerCase();
    const symptomHaystack = `${recipe.symptomZh} ${recipe.symptomEn}`.toLowerCase();
    const stepsHaystack = [
      ...recipe.stepsZh,
      ...recipe.stepsEn,
      recipe.verifyZh,
      recipe.verifyEn,
    ]
      .join(' ')
      .toLowerCase();

    const termHaystackParts: string[] = [];
    let exactTermMatch = false;
    for (const slug of recipe.terms) {
      termHaystackParts.push(slug);
      if (slug === normalized) exactTermMatch = true;
      const termZh = TERM_BY_SLUG.get(slug);
      if (termZh) {
        termHaystackParts.push(termZh.zh, termZh.en, ...termZh.tags);
        if (
          termZh.zh.toLowerCase() === normalized ||
          termZh.en.toLowerCase() === normalized
        ) {
          exactTermMatch = true;
        }
      }
      const termEn = TERM_EN_BY_SLUG.get(slug);
      if (termEn) {
        termHaystackParts.push(...termEn.tags);
      }
    }
    const termHaystack = termHaystackParts.join(' ').toLowerCase();

    const domainHaystack = recipe.domains
      .map((id) => {
        const domain = DOMAIN_MAP.get(id);
        return domain ? `${domain.id} ${domain.nameZh} ${domain.nameEn}` : id;
      })
      .join(' ')
      .toLowerCase();

    const analogyHaystack = recipe.analogies
      .map((item) => `${item.slug} ${item.bridgeZh} ${item.bridgeEn}`)
      .join(' ')
      .toLowerCase();

    const fullHaystack = `${titleHaystack} ${symptomHaystack} ${termHaystack} ${stepsHaystack} ${domainHaystack} ${analogyHaystack}`;

    let score = 0;

    if (symptomHaystack.includes(normalized)) score += 14;
    if (titleHaystack.includes(normalized)) score += 12;
    if (exactTermMatch) {
      score += 12;
    } else if (termHaystack.includes(normalized)) {
      score += 8;
    }
    if (stepsHaystack.includes(normalized)) score += 5;
    if (domainHaystack.includes(normalized)) score += 4;
    if (analogyHaystack.includes(normalized)) score += 3;

    // 多关键词组合查询（例如「子菜单 闪退」「AI 模板味」「假绿 测试」）
    if (tokens.length > 1) {
      let matchedTokens = 0;
      for (const token of tokens) {
        if (symptomHaystack.includes(token) || titleHaystack.includes(token)) {
          score += 6;
          matchedTokens += 1;
        } else if (termHaystack.includes(token)) {
          score += 4;
          matchedTokens += 1;
        } else if (fullHaystack.includes(token)) {
          score += 2;
          matchedTokens += 1;
        }
      }
      if (matchedTokens === tokens.length) {
        score += 8;
      } else if (matchedTokens === 0) {
        score = 0;
      }
    }

    if (score >= MIN_RECIPE_SCORE) {
      scored.push({ recipe, score });
    }
  }

  return scored
    .sort((a, b) => b.score - a.score)
    .map((entry) => entry.recipe);
}

/** 按当前语言拼装可直接发给 AI 的场景配方组合 Prompt（英文模式零汉字） */
export function buildRecipePrompt(recipe: Recipe, locale: 'zh' | 'en'): string {
  const terms = resolveRecipeTerms(recipe, locale);

  if (locale === 'en') {
    const lines: string[] = [
      `Apply the OpenWords recipe "${recipe.titleEn}":`,
      '',
      '[Symptom to Solve]',
      recipe.symptomEn,
      '',
      '[Combined Terms & Mechanisms]',
      ...terms.flatMap((term, idx) => [
        `${idx + 1}. ${term.en}: ${term.summary}`,
        `   - Cue: ${term.promptExample}`,
      ]),
      '',
      '[Implementation Steps]',
      ...recipe.stepsEn.map((step, idx) => `${idx + 1}. ${step}`),
      '',
      '[Verification Bar]',
      recipe.verifyEn,
    ];
    return lines.join('\n');
  }

  const lines: string[] = [
    `请按以下 OpenWords 场景配方「${recipe.titleZh}」（${recipe.titleEn}）完成设计与实现：`,
    '',
    '【问题痛点】',
    recipe.symptomZh,
    '',
    '【组合核心术语】',
    ...terms.flatMap((term, idx) => [
      `${idx + 1}. ${term.zh}（${term.en}）：${term.summary}`,
      `   - 指令参考：${term.promptExample}`,
    ]),
    '',
    '【实施步骤】',
    ...recipe.stepsZh.map((step, idx) => `${idx + 1}. ${step}`),
    '',
    '【验收标准】',
    recipe.verifyZh,
  ];
  return lines.join('\n');
}
