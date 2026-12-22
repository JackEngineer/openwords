import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { DOMAIN_MAP, TERMS, TERMS_EN } from '@/data/catalog';
import { CUSTOM_LABS, TermDemo } from '../registry';

const CJK_RE = /[\u4e00-\u9fa5]/;

describe('术语动画演示全量覆盖验证', () => {
  it('全部 184 个术语在 card 与 detail 模式下都能无错渲染', () => {
    expect(TERMS.length).toBe(184);
    for (const term of TERMS) {
      const accent = DOMAIN_MAP.get(term.domain)?.accent ?? '#161618';
      const card = render(<TermDemo term={term} accent={accent} mode="card" locale="zh" />);
      expect(card.container.firstChild).not.toBeNull();
      card.unmount();

      const detail = render(<TermDemo term={term} accent={accent} mode="detail" locale="zh" />);
      expect(detail.container.firstChild).not.toBeNull();
      detail.unmount();
    }
  });

  it('英文模式下全部 184 个术语的 card 与 detail 渲染零汉字', () => {
    expect(TERMS_EN.length).toBe(184);
    for (const term of TERMS_EN) {
      const accent = DOMAIN_MAP.get(term.domain)?.accent ?? '#161618';
      const card = render(<TermDemo term={term} accent={accent} mode="card" locale="en" />);
      expect(card.container.textContent ?? '', `${term.slug} (card)`).not.toMatch(CJK_RE);
      card.unmount();

      const detail = render(<TermDemo term={term} accent={accent} mode="detail" locale="en" />);
      expect(detail.container.textContent ?? '', `${term.slug} (detail)`).not.toMatch(CJK_RE);
      detail.unmount();
    }
  });

  it('所有 custom labId 均在注册表中存在且被使用', () => {
    const used = new Set<string>(
      TERMS.filter((t) => t.demo.engine === 'custom').map((t) =>
        t.demo.engine === 'custom' ? t.demo.labId : '',
      ),
    );
    const registered = Object.keys(CUSTOM_LABS);
    expect(registered.length).toBe(26);
    for (const key of registered) {
      expect(used.has(key)).toBe(true);
    }
  });
});
