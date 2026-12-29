import { render, screen, within } from '@testing-library/react';
import { beforeAll, describe, expect, it } from 'vitest';
import { TermCard } from '@/components/TermCard';
import { TermDialog } from '@/components/TermDialog';
import { loadEnglishCatalog, resolveTerm, TERM_BY_SLUG } from '@/data/catalog';
import { getTermClip, hasTermClip, TERM_CLIPS } from '@/data/termClips';

const CLIP_SLUGS = ['coyote-time', 'match-cut', 'decoy-effect'] as const;
const CJK_RE = /[\u4e00-\u9fa5]/;

describe('概念短片示范（termClips）数据、卡片与详情弹窗验证', () => {
  beforeAll(async () => {
    await loadEnglishCatalog();
  });

  it('元数据覆盖 3 个指定词条且路径与英文文案格式合规', () => {
    expect(TERM_CLIPS.map((c) => c.slug)).toEqual([...CLIP_SLUGS]);
    expect(hasTermClip('hitstop')).toBe(false);
    expect(getTermClip('hitstop')).toBeUndefined();

    for (const slug of CLIP_SLUGS) {
      expect(hasTermClip(slug)).toBe(true);
      const clip = getTermClip(slug);
      expect(clip).toBeDefined();
      expect(clip!.src).toMatch(new RegExp(`media/clips/${slug}\\.mp4$`));
      expect(clip!.poster).toMatch(new RegExp(`media/clips/${slug}\\.jpg$`));
      expect(clip!.titleEn).not.toMatch(CJK_RE);
      expect(clip!.captionEn).not.toMatch(CJK_RE);
      expect(clip!.durationLabel).toMatch(/^\d+:\d{2}$/);
      expect(clip!.durationSec).toBeGreaterThan(0);
    }
  });

  it('3 个短片词条卡片显示克制的 短片/Film 微徽标，非短片词条不显示', () => {
    for (const slug of CLIP_SLUGS) {
      const termZh = TERM_BY_SLUG.get(slug)!;
      const zhRender = render(
        <TermCard term={termZh} locale="zh" onOpen={() => {}} onToggleBasket={() => {}} />,
      );
      expect(within(zhRender.container).getByText('短片')).toBeInTheDocument();
      // 保持纯展示徽标，不破坏卡片 3 按钮语义结构
      expect(within(zhRender.container).getAllByRole('button')).toHaveLength(3);
      zhRender.unmount();

      const termEn = resolveTerm(termZh, 'en');
      const enRender = render(
        <TermCard term={termEn} locale="en" onOpen={() => {}} onToggleBasket={() => {}} />,
      );
      expect(within(enRender.container).getByText('Film')).toBeInTheDocument();
      expect(enRender.container.textContent ?? '').not.toMatch(CJK_RE);
      enRender.unmount();
    }

    const nonClipTerm = TERM_BY_SLUG.get('hitstop')!;
    const nonClipZh = render(<TermCard term={nonClipTerm} locale="zh" onOpen={() => {}} />);
    expect(within(nonClipZh.container).queryByText('短片')).not.toBeInTheDocument();
    nonClipZh.unmount();

    const nonClipEn = render(
      <TermCard term={resolveTerm(nonClipTerm, 'en')} locale="en" onOpen={() => {}} />,
    );
    expect(within(nonClipEn.container).queryByText('Film')).not.toBeInTheDocument();
    nonClipEn.unmount();
  });

  it('详情弹窗仅对短片词条渲染 <video>，切换词条时重置播放器并在非短片词条隐藏', () => {
    const coyote = TERM_BY_SLUG.get('coyote-time')!;
    const matchCut = TERM_BY_SLUG.get('match-cut')!;
    const decoy = TERM_BY_SLUG.get('decoy-effect')!;
    const hitstop = TERM_BY_SLUG.get('hitstop')!;

    const { rerender } = render(
      <TermDialog
        term={coyote}
        locale="zh"
        onClose={() => {}}
        onSelectTerm={() => {}}
        onPrev={() => {}}
        onNext={() => {}}
      />,
    );

    const dialog = screen.getByRole('dialog', { name: '土狼时间' });
    const filmSection = within(dialog).getByRole('region', { name: '概念短片示范' });
    const firstVideo = filmSection.querySelector('video');
    expect(firstVideo).not.toBeNull();
    expect(firstVideo).toHaveAttribute('src', getTermClip('coyote-time')!.src);
    expect(firstVideo).toHaveAttribute('poster', getTermClip('coyote-time')!.poster);
    expect(firstVideo).toHaveAttribute('preload', 'metadata');
    expect(firstVideo).toHaveAttribute('controls');
    expect(firstVideo).toHaveAttribute('playsinline');
    expect(within(filmSection).getByText('等你 120 毫秒')).toBeInTheDocument();
    expect(within(filmSection).getByText('0:21')).toBeInTheDocument();

    // 顺序校验：概念短片位于交互演示区下方、AI 提示词区上方
    const promptHeading = within(dialog).getByRole('heading', { name: '直接这样问 AI' });
    expect(
      filmSection.compareDocumentPosition(promptHeading) & Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();

    // 切换到 match-cut 时因 key={clip.slug} 卸载旧 <video> 并创建新实例
    rerender(
      <TermDialog
        term={matchCut}
        locale="zh"
        onClose={() => {}}
        onSelectTerm={() => {}}
        onPrev={() => {}}
        onNext={() => {}}
      />,
    );
    const secondSection = within(dialog).getByRole('region', { name: '概念短片示范' });
    const secondVideo = secondSection.querySelector('video');
    expect(secondVideo).not.toBeNull();
    expect(secondVideo).not.toBe(firstVideo);
    expect(secondVideo).toHaveAttribute('src', getTermClip('match-cut')!.src);
    expect(secondVideo).toHaveAttribute('poster', getTermClip('match-cut')!.poster);

    // 切换到 decoy-effect 同样渲染对应短片
    rerender(
      <TermDialog
        term={decoy}
        locale="zh"
        onClose={() => {}}
        onSelectTerm={() => {}}
        onPrev={() => {}}
        onNext={() => {}}
      />,
    );
    const thirdVideo = within(dialog)
      .getByRole('region', { name: '概念短片示范' })
      .querySelector('video');
    expect(thirdVideo).not.toBeNull();
    expect(thirdVideo).toHaveAttribute('src', getTermClip('decoy-effect')!.src);
    expect(thirdVideo).toHaveAttribute('poster', getTermClip('decoy-effect')!.poster);

    // 切换到非短片词条时隐藏短片区块与 <video>
    rerender(
      <TermDialog
        term={hitstop}
        locale="zh"
        onClose={() => {}}
        onSelectTerm={() => {}}
        onPrev={() => {}}
        onNext={() => {}}
      />,
    );
    expect(within(dialog).queryByRole('region', { name: '概念短片示范' })).not.toBeInTheDocument();
    expect(dialog.querySelector('video')).toBeNull();
  });

  it('英文模式下 3 个短片词条弹窗均渲染 Concept Film 且绝对零汉字残留', () => {
    for (const slug of CLIP_SLUGS) {
      const termEn = resolveTerm(TERM_BY_SLUG.get(slug)!, 'en');
      const clip = getTermClip(slug)!;
      const { unmount } = render(
        <TermDialog
          term={termEn}
          locale="en"
          onClose={() => {}}
          onSelectTerm={() => {}}
          onPrev={() => {}}
          onNext={() => {}}
        />,
      );

      const dialog = screen.getByRole('dialog', { name: termEn.en });
      const filmSection = within(dialog).getByRole('region', { name: 'Concept Film' });
      const video = filmSection.querySelector('video');
      expect(video).not.toBeNull();
      expect(video).toHaveAttribute('src', clip.src);
      expect(video).toHaveAttribute('poster', clip.poster);
      expect(within(filmSection).getByText(clip.titleEn)).toBeInTheDocument();
      expect(dialog.textContent ?? '').not.toMatch(CJK_RE);
      unmount();
    }
  });
});
