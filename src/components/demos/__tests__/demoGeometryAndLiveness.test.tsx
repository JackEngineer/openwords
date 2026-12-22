import { act, cleanup, render } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { DOMAIN_MAP, TERMS, TERMS_EN } from '@/data/catalog';
import { TermDemo } from '../registry';

afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

describe('全量 1196 实例 SVG 几何边界、无 NaN 与帧间动画活性深度探针', () => {
  it('中英文 × 卡片与详情共 1196 个实例的 SVG 属性零 NaN/undefined 且文本坐标处于 viewBox 安全区内', () => {
    const BadAttrRe = /\b(?:NaN|undefined|null|Infinity)\b/;
    const issues: string[] = [];

    for (const [locale, list] of [
      ['zh', TERMS],
      ['en', TERMS_EN],
    ] as const) {
      for (const mode of ['card', 'detail'] as const) {
        for (const term of list) {
          const accent = DOMAIN_MAP.get(term.domain)?.accent ?? '#161618';
          const { container, unmount } = render(
            <TermDemo term={term} accent={accent} mode={mode} locale={locale} />,
          );

          const html = container.innerHTML;
          if (BadAttrRe.test(html)) {
            issues.push(`${term.slug} [${locale}/${mode}] HTML 含非法数值属性`);
          }

          // 检查详情态播放/暂停按钮严格不设 aria-pressed
          if (mode === 'detail') {
            const buttons = Array.from(container.querySelectorAll('button'));
            for (const btn of buttons) {
              if (btn.hasAttribute('aria-pressed')) {
                issues.push(`${term.slug} [${locale}/detail] 按钮违规设置了 aria-pressed`);
              }
            }
          }

          // 检查所有 SVG 的文本锚点与矩形宽高合法性
          const svgs = Array.from(container.querySelectorAll('svg'));
          for (const svg of svgs) {
            const vb = svg.getAttribute('viewBox');
            if (!vb) continue;
            const parts = vb.trim().split(/\s+/).map(Number);
            const vw = parts[2] ?? 240;
            const vh = parts[3] ?? 112;

            for (const rect of Array.from(svg.querySelectorAll('rect'))) {
              const w = Number(rect.getAttribute('width') ?? '0');
              const h = Number(rect.getAttribute('height') ?? '0');
              if (w < 0 || h < 0 || Number.isNaN(w) || Number.isNaN(h)) {
                issues.push(`${term.slug} [${locale}/${mode}] rect 尺寸非法 w=${w} h=${h}`);
              }
            }

            for (const txt of Array.from(svg.querySelectorAll('text'))) {
              const x = Number(txt.getAttribute('x') ?? '0');
              const y = Number(txt.getAttribute('y') ?? '0');
              if (y < 4 || y > vh + 1 || x < 0 || x > vw) {
                issues.push(
                  `${term.slug} [${locale}/${mode}] text("${txt.textContent}") 坐标越界 (${x}, ${y}) outside 0..${vw}x${vh}`,
                );
              }
            }
          }

          unmount();
        }
      }
    }

    expect(issues).toEqual([]);
  });

  it('全部 299 个词条在卡片视口播放态下均具备真实的帧间动态更新或活跃 CSS 关键帧', () => {
    vi.useFakeTimers();
    let now = 1000;
    vi.spyOn(performance, 'now').mockImplementation(() => now);

    const rafCallbacks = new Map<number, FrameRequestCallback>();
    let nextRafId = 1;
    vi.spyOn(window, 'requestAnimationFrame').mockImplementation((cb) => {
      const id = nextRafId++;
      rafCallbacks.set(id, cb);
      return id;
    });
    vi.spyOn(window, 'cancelAnimationFrame').mockImplementation((id) => {
      rafCallbacks.delete(id);
    });

    const flushRaf = (advanceMs: number) => {
      now += advanceMs;
      vi.advanceTimersByTime(advanceMs);
      const pending = Array.from(rafCallbacks.entries());
      rafCallbacks.clear();
      for (const [, cb] of pending) {
        cb(now);
      }
    };

    const frozenSlugs: string[] = [];

    for (const term of TERMS) {
      const accent = DOMAIN_MAP.get(term.domain)?.accent ?? '#161618';
      const { container, unmount } = render(
        <TermDemo term={term} accent={accent} mode="card" locale="zh" />,
      );

      const snap0 = container.innerHTML;
      const hasCssAnim =
        container.querySelector('.ow-play [class*="ow-anim-"]') !== null;

      let changed = hasCssAnim;
      for (const stepMs of [420, 950, 1450]) {
        if (changed) break;
        act(() => {
          flushRaf(stepMs);
        });
        if (container.innerHTML !== snap0) {
          changed = true;
        }
      }

      if (!changed) {
        frozenSlugs.push(term.slug);
      }

      unmount();
      rafCallbacks.clear();
    }

    expect(frozenSlugs).toEqual([]);
  });
});
