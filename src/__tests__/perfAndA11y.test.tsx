import { act, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import App from '@/App';
import { ContributeDialog, quotePosixShellArg } from '@/components/ContributeDialog';
import { TermCard } from '@/components/TermCard';
import { TermDialog } from '@/components/TermDialog';
import {
  __resetCustomLabsForTest,
  preloadAllCustomLabs,
  TermDemo,
} from '@/components/demos/registry';
import * as catalog from '@/data/catalog';
import {
  __resetEnglishCatalogForTest,
  isEnglishCatalogLoaded,
  loadEnglishCatalog,
  TERM_BY_SLUG,
  TERMS,
  validateCatalogData,
} from '@/data/catalog';
import { BASKET_STORAGE_KEY } from '@/lib/basket';
import { filterTerms, INITIAL_FILTER } from '@/lib/filterTerms';

describe('性能优化、无障碍重构与高价值 P2 体验验证', () => {
  beforeEach(() => {
    window.history.replaceState(null, '', '/');
    window.localStorage.clear();
  });

  afterEach(async () => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
    // 恢复英文词库与实验室预热缓存，避免影响同进程其他测试
    await Promise.all([loadEnglishCatalog(), preloadAllCustomLabs()]);
  });

  describe('P1-5：懒加载、独立校验入口与冷启动过渡', () => {
    it('validateCatalogData 独立校验入口完整校验全部领域、类型、配方与双语词条', async () => {
      const stats = await validateCatalogData();
      expect(stats.domains).toBe(21);
      expect(stats.kinds).toBe(5);
      expect(stats.recipes).toBe(20);
      expect(stats.terms).toBe(TERMS.length);
      expect(stats.termsEn).toBe(TERMS.length);
    });

    it('英文词库冷启动时：中文默认不触发加载，点击切英文后平滑异步拉取且全站零汉字', async () => {
      __resetEnglishCatalogForTest();
      expect(isEnglishCatalogLoaded()).toBe(false);

      const { container } = render(<App />);
      expect(isEnglishCatalogLoaded()).toBe(false);
      expect(screen.getByRole('heading', { name: '土狼时间' })).toBeInTheDocument();

      fireEvent.click(screen.getByRole('button', { name: '切换为英文界面' }));

      await waitFor(() => {
        expect(isEnglishCatalogLoaded()).toBe(true);
        expect(screen.getByRole('heading', { name: 'Coyote time' })).toBeInTheDocument();
      });

      const bodyWithoutToggle = (container.textContent ?? '').replace('中文', '');
      expect(bodyWithoutToggle).not.toMatch(/[\u4e00-\u9fa5]/);
    });

    it('URL 携带 ?lang=en 冷启动时过渡平滑且无任何中文汉字闪烁', async () => {
      __resetEnglishCatalogForTest();
      window.history.replaceState(null, '', '/?lang=en');

      const { container } = render(<App />);
      // 等待加载期间或加载完成后均不得在正文出现汉字（除切回中文按钮外）
      const initialWithoutToggle = (container.textContent ?? '').replace('中文', '');
      expect(initialWithoutToggle).not.toMatch(/[\u4e00-\u9fa5]/);

      await waitFor(() => {
        expect(isEnglishCatalogLoaded()).toBe(true);
        expect(screen.getByRole('heading', { name: 'Coyote time' })).toBeInTheDocument();
      });

      const loadedWithoutToggle = (container.textContent ?? '').replace('中文', '');
      expect(loadedWithoutToggle).not.toMatch(/[\u4e00-\u9fa5]/);
    });

    it('ContributeDialog 关闭态不渲染内部表单，打开态从中文切英文时同一帧同步派生且零汉字残留', () => {
      const { container, rerender } = render(
        <ContributeDialog open={false} locale="zh" onClose={() => {}} />,
      );
      expect(container.textContent).toBe('');

      rerender(<ContributeDialog open locale="zh" onClose={() => {}} />);
      expect(container.textContent).toContain('零信任边界');

      rerender(<ContributeDialog open locale="en" onClose={() => {}} />);
      expect(container.textContent ?? '').not.toMatch(/[\u4e00-\u9fa5]/);
      expect(screen.getByText('✓ Schema valid')).toBeInTheDocument();

      // 用户显式编辑后切换语言保留用户输入
      const summaryInput = screen.getByLabelText('Plain explanation');
      fireEvent.change(summaryInput, { target: { value: 'Custom summary text' } });
      rerender(<ContributeDialog open locale="zh" onClose={() => {}} />);
      expect(screen.getByLabelText('通俗解释')).toHaveValue('Custom summary text');
    });

    it('26 个定制实验室通过 React.lazy + Suspense 按需加载：视口外不触发，详情态平滑渲染真实交互控件', async () => {
      __resetCustomLabsForTest();

      const ninePatch = TERM_BY_SLUG.get('nine-patch')!;
      const { unmount } = render(
        <TermDemo term={ninePatch} accent="#9A3412" mode="detail" locale="zh" />,
      );

      // Suspense 异步解析后渲染真实滑轨控件
      const slider = await screen.findByRole('slider');
      expect(slider).toBeInTheDocument();
      unmount();

      // 二次挂载命中同步缓存，无需挂起即可立即可见
      const second = render(
        <TermDemo term={ninePatch} accent="#9A3412" mode="detail" locale="zh" />,
      );
      expect(screen.getByRole('slider')).toBeInTheDocument();
      second.unmount();
    });
  });

  describe('P1-6：TermCard 消除 nested-interactive', () => {
    it('词囊按钮作为同级元素定位在右上角，演示区无 role="button"/tabIndex 且保留鼠标点击打开详情', () => {
      const term = TERM_BY_SLUG.get('coyote-time')!;
      const onOpen = vi.fn();
      const onToggleBasket = vi.fn();

      const { container } = render(
        <TermCard
          term={term}
          locale="zh"
          onOpen={onOpen}
          inBasket={false}
          onToggleBasket={onToggleBasket}
        />,
      );

      // 绝不存在 role="button" 嵌套 <button>
      expect(container.querySelector('[role="button"]')).toBeNull();
      expect(container.querySelector('[tabindex="0"]')).toBeNull();

      // 词囊按钮定位在右上角，且与演示区同级，点击不触发 onOpen
      const basketBtn = screen.getByRole('button', { name: `将 ${term.zh} 加入词囊` });
      expect(basketBtn.className).toContain('right-2.5');
      fireEvent.click(basketBtn);
      expect(onToggleBasket).toHaveBeenCalledWith(term.slug);
      expect(onOpen).not.toHaveBeenCalled();

      // 鼠标点击演示区仍可打开详情
      const stage = screen.getByLabelText(`${term.zh}概念短片预览，悬浮静音播放，点击查看有声版`);
      fireEvent.click(stage);
      expect(onOpen).toHaveBeenCalledWith(term);

      // 仅保留 3 个语义化真实按钮：词囊、标题、复制问法
      expect(screen.getAllByRole('button')).toHaveLength(3);
    });
  });

  describe('P2：五项高价值体验项', () => {
    it('P2-1：TermDialog 使用 useMemo 缓存相关词条；filterTerms 预计算小写字段不跨字段误匹配', () => {
      const spy = vi.spyOn(catalog, 'getRelatedTerms');
      const term = TERM_BY_SLUG.get('coyote-time')!;

      const { rerender } = render(
        <TermDialog
          term={term}
          locale="zh"
          onClose={() => {}}
          onSelectTerm={() => {}}
          onPrev={() => {}}
          onNext={() => {}}
          inBasket={false}
          onToggleBasket={() => {}}
        />,
      );
      expect(spy).toHaveBeenCalledTimes(1);

      // 同词条、同语言仅更新 inBasket 时不应重复计算 getRelatedTerms
      rerender(
        <TermDialog
          term={term}
          locale="zh"
          onClose={() => {}}
          onSelectTerm={() => {}}
          onPrev={() => {}}
          onNext={() => {}}
          inBasket={true}
          onToggleBasket={() => {}}
        />,
      );
      expect(spy).toHaveBeenCalledTimes(1);

      // 切换词条时才重新计算
      const another = TERM_BY_SLUG.get('hitstop')!;
      rerender(
        <TermDialog
          term={another}
          locale="zh"
          onClose={() => {}}
          onSelectTerm={() => {}}
          onPrev={() => {}}
          onNext={() => {}}
          inBasket={false}
          onToggleBasket={() => {}}
        />,
      );
      expect(spy).toHaveBeenCalledTimes(2);

      // filterTerms 大小写无关命中，且不会跨字段边界误拼接匹配
      const hits = filterTerms(TERMS, { ...INITIAL_FILTER, query: 'COYOTE' });
      expect(hits.some((item) => item.slug === 'coyote-time')).toBe(true);
      const boundaryProbe = `${term.en.slice(-3)}${term.zh.slice(0, 2)}`;
      expect(filterTerms([term], { ...INITIAL_FILTER, query: boundaryProbe })).toHaveLength(0);
    });

    it('P2-2a：App View Transition 尊重 prefers-reduced-motion 并用 flushSync 同步更新状态', () => {
      const startViewTransition = vi.fn((cb: () => void) => {
        cb();
        return {} as ViewTransition;
      });
      Object.defineProperty(document, 'startViewTransition', {
        configurable: true,
        writable: true,
        value: startViewTransition,
      });

      // 开启 prefers-reduced-motion: reduce 时跳过 startViewTransition
      const reduceSpy = vi.spyOn(window, 'matchMedia').mockImplementation((query: string) => ({
        matches: query.includes('reduce'),
        media: query,
        onchange: null,
        addListener: () => {},
        removeListener: () => {},
        addEventListener: () => {},
        removeEventListener: () => {},
        dispatchEvent: () => false,
      }));

      const first = render(<App />);
      fireEvent.click(screen.getByRole('heading', { name: '土狼时间' }));
      expect(startViewTransition).not.toHaveBeenCalled();
      expect(screen.getByRole('dialog', { name: '土狼时间' })).toBeInTheDocument();
      first.unmount();

      // 关闭 reduce 时调用 startViewTransition 并同步打开弹窗
      reduceSpy.mockImplementation((query: string) => ({
        matches: false,
        media: query,
        onchange: null,
        addListener: () => {},
        removeListener: () => {},
        addEventListener: () => {},
        removeEventListener: () => {},
        dispatchEvent: () => false,
      }));

      render(<App />);
      fireEvent.click(screen.getByRole('heading', { name: '土狼时间' }));
      expect(startViewTransition).toHaveBeenCalledTimes(1);
      expect(screen.getByRole('dialog', { name: '土狼时间' })).toBeInTheDocument();

      delete (document as { startViewTransition?: unknown }).startViewTransition;
    });

    it('P2-2b：App 监听 storage 事件实现多标签页词囊实时同步', () => {
      render(<App />);
      expect(screen.queryByRole('complementary', { name: '词囊拼装篮' })).not.toBeInTheDocument();

      act(() => {
        window.dispatchEvent(
          new StorageEvent('storage', {
            key: BASKET_STORAGE_KEY,
            newValue: JSON.stringify(['coyote-time', 'hitstop', 'invalid-slug']),
          }),
        );
      });

      const dock = screen.getByRole('complementary', { name: '词囊拼装篮' });
      expect(within(dock).getByText('2/8')).toBeInTheDocument();
      expect(within(dock).getByText('土狼时间')).toBeInTheDocument();

      act(() => {
        window.dispatchEvent(
          new StorageEvent('storage', {
            key: BASKET_STORAGE_KEY,
            newValue: null,
          }),
        );
      });
      expect(screen.queryByRole('complementary', { name: '词囊拼装篮' })).not.toBeInTheDocument();
    });

    it('P2-2c：弹窗打开时按 Ctrl+K / ⌘K 先关闭弹窗再聚焦搜索框', async () => {
      render(<App />);
      const search = screen.getByRole('searchbox', { name: '搜索专业术语' });

      // 打开词条详情弹窗后按 Ctrl+K
      fireEvent.click(screen.getByRole('heading', { name: '土狼时间' }));
      expect(screen.getByRole('dialog', { name: '土狼时间' })).toBeInTheDocument();

      fireEvent.keyDown(window, { key: 'k', ctrlKey: true });

      await waitFor(() => {
        expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
        expect(search).toHaveFocus();
      });

      // 打开贡献弹窗后按 Meta+K
      fireEvent.click(screen.getByRole('button', { name: '贡献词条' }));
      expect(screen.getByRole('dialog', { name: '贡献新词条' })).toBeInTheDocument();

      fireEvent.keyDown(window, { key: 'k', metaKey: true });

      await waitFor(() => {
        expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
        expect(search).toHaveFocus();
      });
    });

    it('P2-3：FilterBar 全部/领域/类型胶囊补齐 aria-pressed，收起面板时不保留无效 aria-controls', () => {
      render(<App />);

      const allBtn = screen.getByRole('button', { name: '全部' });
      const gameBtn = screen.getByRole('button', { name: /游戏开发与手感/ });
      const moreBtn = screen.getByRole('button', { name: /更多 \(\+/ });
      const recipesBtn = screen.getByRole('button', { name: /场景配方/ });

      // 初始态：全部 pressed=true，具体领域 pressed=false，收起态不设置悬空 aria-controls
      expect(allBtn).toHaveAttribute('aria-pressed', 'true');
      expect(gameBtn).toHaveAttribute('aria-pressed', 'false');
      expect(moreBtn).not.toHaveAttribute('aria-controls');
      expect(recipesBtn).not.toHaveAttribute('aria-controls');

      // 选中领域后切换 aria-pressed
      fireEvent.click(gameBtn);
      expect(allBtn).toHaveAttribute('aria-pressed', 'false');
      expect(gameBtn).toHaveAttribute('aria-pressed', 'true');

      // 展开场景配方后，aria-controls 指向真实存在的 DOM 元素
      fireEvent.click(recipesBtn);
      expect(recipesBtn).toHaveAttribute('aria-controls', 'openwords-recipe-workbench');
      expect(document.getElementById('openwords-recipe-workbench')).not.toBeNull();

      // 再次收起场景配方后移除 aria-controls
      fireEvent.click(recipesBtn);
      expect(recipesBtn).not.toHaveAttribute('aria-controls');

      // 展开更多筛选面板，验证面板内领域与类型按钮均具 aria-pressed
      fireEvent.click(moreBtn);
      expect(moreBtn).toHaveAttribute('aria-controls', 'openwords-filter-panel');
      const panel = document.getElementById('openwords-filter-panel')!;
      const secBtn = within(panel).getByRole('button', { name: /安全与隐私工程/ });
      const patternBtn = within(panel).getByRole('button', { name: /架构与工程模式/ });
      expect(secBtn).toHaveAttribute('aria-pressed', 'false');
      expect(patternBtn).toHaveAttribute('aria-pressed', 'false');

      fireEvent.click(patternBtn);
      expect(patternBtn).toHaveAttribute('aria-pressed', 'true');
    });

    it('P2-4：ContributeDialog 使用 POSIX 单引号安全转义 CLI 命令，防止 $() 与反引号展开', async () => {
      expect(quotePosixShellArg(`It's $(whoami) \`id\``)).toBe(
        `'It'\\''s $(whoami) \`id\`'`,
      );

      const writeTextMock = vi.fn().mockResolvedValue(undefined);
      vi.spyOn(navigator.clipboard, 'writeText').mockImplementation(writeTextMock);

      render(<ContributeDialog open locale="zh" onClose={() => {}} />);

      const enInput = screen.getByLabelText('英文术语');
      const zhInput = screen.getByLabelText('中文译名');
      const urlInput = screen.getByLabelText('参考链接（可选）');

      fireEvent.change(enInput, { target: { value: `Fitts's $(rm -rf /)` } });
      fireEvent.change(zhInput, { target: { value: '费茨 `uname`' } });
      fireEvent.change(urlInput, { target: { value: `https://example.com/?q='test'&x=$HOME` } });

      fireEvent.click(screen.getByRole('button', { name: '复制 CLI' }));
      await waitFor(() => {
        expect(writeTextMock).toHaveBeenCalledTimes(1);
      });

      const cmd = writeTextMock.mock.calls[0]?.[0] as string;
      expect(cmd).toContain(`--en 'Fitts'\\''s $(rm -rf /)'`);
      expect(cmd).toContain(`--zh '费茨 \`uname\`'`);
      expect(cmd).toContain(`--url 'https://example.com/?q='\\''test'\\''&x=$HOME'`);
    });

    it('P2-5：BasketDock 移除最后一个词或清空卸载时，将焦点优雅回退到搜索框避免掉回 body', () => {
      // 场景 1：移除最后一个词
      window.localStorage.setItem(BASKET_STORAGE_KEY, JSON.stringify(['coyote-time']));
      const first = render(<App />);
      const search1 = screen.getByRole('searchbox', { name: '搜索专业术语' });
      const dock1 = screen.getByRole('complementary', { name: '词囊拼装篮' });
      const removeBtn = within(dock1).getByRole('button', { name: '移除 土狼时间' });

      removeBtn.focus();
      expect(removeBtn).toHaveFocus();
      fireEvent.click(removeBtn);

      expect(screen.queryByRole('complementary', { name: '词囊拼装篮' })).not.toBeInTheDocument();
      expect(search1).toHaveFocus();
      first.unmount();

      // 场景 2：点击清空按钮
      window.localStorage.setItem(BASKET_STORAGE_KEY, JSON.stringify(['coyote-time', 'hitstop']));
      render(<App />);
      const search2 = screen.getByRole('searchbox', { name: '搜索专业术语' });
      const dock2 = screen.getByRole('complementary', { name: '词囊拼装篮' });
      const clearBtn = within(dock2).getByRole('button', { name: '清空' });

      clearBtn.focus();
      expect(clearBtn).toHaveFocus();
      fireEvent.click(clearBtn);

      expect(screen.queryByRole('complementary', { name: '词囊拼装篮' })).not.toBeInTheDocument();
      expect(search2).toHaveFocus();
    });
  });
});
