import { describe, expect, it } from 'vitest';
import { getTerms, TERMS } from '@/data/catalog';
import { deriveAgentSpec, formatTermAgentRule } from '@/lib/agentSpec';

describe('OpenWords Agent 规约派生验证', () => {
  it('全部词条在中英文模式下均能派生合法 AgentSpec 与规则块', () => {
    const termsZh = getTerms('zh');
    const termsEn = getTerms('en');
    expect(termsZh.length).toBeGreaterThanOrEqual(463);
    expect(termsEn).toHaveLength(TERMS.length);

    for (const term of termsZh) {
      const spec = deriveAgentSpec(term, 'zh');
      expect(spec.triggers.length).toBeGreaterThanOrEqual(1);
      expect(spec.directive.length).toBeGreaterThan(5);
      expect(spec.check.length).toBeGreaterThan(5);
      expect(formatTermAgentRule(term, 'zh')).toContain(`(${term.en})`);
    }

    for (const term of termsEn) {
      const spec = deriveAgentSpec(term, 'en');
      expect(spec.triggers.length).toBeGreaterThanOrEqual(1);
      expect(/[\u4e00-\u9fa5]/.test(spec.directive)).toBe(false);
      expect(/[\u4e00-\u9fa5]/.test(spec.check)).toBe(false);
    }
  });
});
