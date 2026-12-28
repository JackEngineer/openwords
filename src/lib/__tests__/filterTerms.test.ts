import { describe, expect, it } from 'vitest';
import { TERMS } from '@/data/catalog';
import {
  countByDomain,
  countByKind,
  countCustomLabs,
  filterTerms,
  INITIAL_FILTER,
  readUrlState,
  writeUrlState,
} from '../filterTerms';

describe('filterTerms 纯函数行为验证', () => {
  it('默认状态下返回全部术语并按编号升序排列', () => {
    const result = filterTerms(TERMS, INITIAL_FILTER);
    expect(result).toHaveLength(TERMS.length);
    for (let i = 1; i < result.length; i++) {
      expect(result[i]!.id).toBeGreaterThan(result[i - 1]!.id);
    }
  });

  it('按领域筛选返回结果全部归属该领域且汇总等于全库总数', () => {
    const dCounts = countByDomain(TERMS, INITIAL_FILTER);
    let total = 0;
    for (const [domain, count] of dCounts.entries()) {
      const subset = filterTerms(TERMS, { ...INITIAL_FILTER, domain });
      expect(subset).toHaveLength(count);
      expect(subset.every((item) => item.domain === domain)).toBe(true);
      total += count;
    }
    expect(total).toBe(TERMS.length);
  });

  it('支持领域 + 类型 + 关键词组合筛选（大小写无关）', () => {
    const hits = filterTerms(TERMS, {
      ...INITIAL_FILTER,
      domain: 'game-feel',
      kind: 'mechanism',
      query: 'coyote',
    });
    expect(hits.length).toBe(1);
    expect(hits[0]?.en).toBe('Coyote time');
  });

  it('支持按字母与编号排序', () => {
    const alpha = filterTerms(TERMS, { ...INITIAL_FILTER, sort: 'alpha' });
    expect(alpha[0]!.en.localeCompare(alpha[1]!.en, 'en')).toBeLessThanOrEqual(0);
    const byId = filterTerms(TERMS, { ...INITIAL_FILTER, sort: 'id' });
    expect(byId[0]!.id).toBeLessThan(byId[byId.length - 1]!.id);
  });

  it('分面计数准确反映交叉筛选结果', () => {
    const dCounts = countByDomain(TERMS, INITIAL_FILTER);
    const kCounts = countByKind(TERMS, { ...INITIAL_FILTER, domain: 'audio-design' });
    const sum = Array.from(kCounts.values()).reduce((a, b) => a + b, 0);
    expect(sum).toBe(dCounts.get('audio-design'));
  });

  it('精选实验室筛选精准命中全部 26 个定制交互 Demo 且支持与 URL ?lab=1 往返同步', () => {
    const labs = filterTerms(TERMS, { ...INITIAL_FILTER, customLabOnly: true });
    expect(labs).toHaveLength(26);
    expect(labs.every((item) => item.demo.engine === 'custom')).toBe(true);
    expect(countCustomLabs(TERMS, INITIAL_FILTER)).toBe(26);

    const gameLabs = filterTerms(TERMS, {
      ...INITIAL_FILTER,
      domain: 'game-feel',
      customLabOnly: true,
    });
    expect(gameLabs).toHaveLength(7);
    expect(countCustomLabs(TERMS, { ...INITIAL_FILTER, domain: 'game-feel' })).toBe(7);

    writeUrlState({ ...INITIAL_FILTER, customLabOnly: true, domain: 'ui-ux' }, null);
    expect(window.location.search).toContain('lab=1');
    expect(window.location.search).toContain('domain=ui-ux');

    const restored = readUrlState();
    expect(restored.filter.customLabOnly).toBe(true);
    expect(restored.filter.domain).toBe('ui-ux');

    writeUrlState(INITIAL_FILTER, null);
    expect(window.location.search).toBe('');
  });
});
