import { describe, expect, it } from 'vitest';
import { TERMS } from '@/data/catalog';
import { countByDomain, countByKind, filterTerms, INITIAL_FILTER } from '../filterTerms';

describe('filterTerms 纯函数行为验证', () => {
  it('默认状态下返回全部 184 条术语并按编号升序排列', () => {
    const result = filterTerms(TERMS, INITIAL_FILTER);
    expect(result).toHaveLength(184);
    expect(result[0]?.id).toBe(1);
    expect(result[183]?.id).toBe(184);
  });

  it('按领域筛选返回准确数量', () => {
    const game = filterTerms(TERMS, { ...INITIAL_FILTER, domain: 'game-feel' });
    expect(game).toHaveLength(40);
    const audio = filterTerms(TERMS, { ...INITIAL_FILTER, domain: 'audio-design' });
    expect(audio).toHaveLength(7);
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
    expect(byId[0]?.id).toBe(1);
    expect(byId[183]?.id).toBe(184);
  });

  it('分面计数准确反映交叉筛选结果', () => {
    const dCounts = countByDomain(TERMS, INITIAL_FILTER);
    expect(dCounts.get('software-engineering')).toBe(35);
    const kCounts = countByKind(TERMS, { ...INITIAL_FILTER, domain: 'audio-design' });
    const sum = Array.from(kCounts.values()).reduce((a, b) => a + b, 0);
    expect(sum).toBe(7);
  });
});
