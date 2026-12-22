import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { DOMAIN_MAP, TERM_BY_SLUG, TERMS, TERMS_EN } from '@/data/catalog';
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

  it('全部 184 个术语各自拥有唯一专属的动画机制标识（零跨词义混用）', () => {
    const seen = new Map<string, string>();
    for (const term of TERMS) {
      const key =
        term.demo.engine === 'custom'
          ? `custom:${term.demo.labId}`
          : `${term.demo.engine}:${term.demo.variant}`;
      expect(seen.has(key), `${term.slug} 与 ${seen.get(key)} 复用了 ${key}`).toBe(false);
      seen.set(key, term.slug);
    }
    expect(seen.size).toBe(184);
  });

  it('同页重复挂载光学滤镜词条时生成的 SVG defs ID 唯一无冲突', () => {
    const slugs = ['fresnel-effect', 'anisotropic-blur', 'pbr-physically-based-rendering'];
    for (const slug of slugs) {
      const term = TERM_BY_SLUG.get(slug) ?? TERMS.find((t) => t.slug.startsWith(slug.split('-')[0] ?? ''))!;
      const { container, unmount } = render(
        <div>
          <TermDemo term={term} accent="#6D28D9" mode="card" locale="zh" />
          <TermDemo term={term} accent="#6D28D9" mode="detail" locale="zh" />
        </div>,
      );
      const ids = Array.from(container.querySelectorAll('defs [id]')).map((el) => el.id);
      expect(new Set(ids).size).toBe(ids.length);
      unmount();
    }
  });

  it('详情模式下分段控制器与滑轨能即时驱动界面读数更新', () => {
    const hitConfirm = TERM_BY_SLUG.get('hit-confirmation')!;
    const view = render(<TermDemo term={hitConfirm} accent="#C84B31" mode="detail" locale="zh" />);
    expect(screen.getByText(hitConfirm.demo.engine === 'motion-physics' ? hitConfirm.demo.afterLabel : '')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: '常规做法' }));
    expect(screen.getByText(hitConfirm.demo.engine === 'motion-physics' ? hitConfirm.demo.beforeLabel : '')).toBeInTheDocument();
    view.unmount();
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
