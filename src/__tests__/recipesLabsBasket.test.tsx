import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import App from '../App';
import { RecipeWorkbench } from '@/components/RecipeWorkbench';
import { RECIPES, TERM_BY_SLUG, TERMS, TERMS_EN } from '@/data/catalog';
import {
  BASKET_MAX_ITEMS,
  BASKET_STORAGE_KEY,
  buildBasketPrompt,
  readBasketSlugs,
  toggleBasketSlug,
} from '@/lib/basket';
import { buildRecipePrompt, matchRecipes } from '@/lib/recipes';

const VALID_SLUGS = new Set(TERM_BY_SLUG.keys());

describe('场景配方工作台、精选实验室筛选与词囊拼装篮', () => {
  const writeTextMock = vi.fn().mockResolvedValue(undefined);

  beforeEach(() => {
    window.history.replaceState(null, '', '/');
    window.localStorage.clear();
    writeTextMock.mockReset().mockResolvedValue(undefined);
    vi.spyOn(navigator.clipboard, 'writeText').mockImplementation(writeTextMock);
  });

  describe('场景配方痛点检索与展开交互', () => {
    it('痛点检索纯函数准确命中「子菜单」「模板味」「假绿测试」及新领域痛点与英文痛点', () => {
      expect(RECIPES).toHaveLength(20);

      const submenuHits = matchRecipes(RECIPES, '子菜单');
      expect(submenuHits.length).toBeGreaterThan(0);
      expect(submenuHits[0]?.id).toBe('submenu-hover-navigation');

      const templateHits = matchRecipes(RECIPES, '模板味');
      expect(templateHits.length).toBeGreaterThan(0);
      expect(templateHits[0]?.id).toBe('editorial-swiss-interface');

      const vacuousHits = matchRecipes(RECIPES, '假绿测试');
      expect(vacuousHits.length).toBeGreaterThan(0);
      expect(vacuousHits[0]?.id).toBe('anti-slop-test-verification');

      expect(matchRecipes(RECIPES, '伏笔回收')[0]?.id).toBe('high-tension-story-opening');
      expect(matchRecipes(RECIPES, '护城河')[0]?.id).toBe('unit-economics-moat-audit');
      expect(matchRecipes(RECIPES, '辛普森悖论')[0]?.id).toBe('data-fallacy-visual-audit');
      expect(matchRecipes(RECIPES, '塑料感')[0]?.id).toBe('consistent-ai-art-direction');

      const enHits = matchRecipes(RECIPES, 'double-charge');
      expect(enHits[0]?.id).toBe('financial-ledger-consistency');

      // 单字符/高频单字/短拉丁串不触发自动浮出
      expect(matchRecipes(RECIPES, 'a')).toEqual([]);
      expect(matchRecipes(RECIPES, 'e')).toEqual([]);
      expect(matchRecipes(RECIPES, '的')).toEqual([]);
      expect(matchRecipes(RECIPES, 'AI')).toEqual([]);

      // 英文组合 Prompt 零汉字
      const enPrompt = buildRecipePrompt(submenuHits[0]!, 'en');
      expect(enPrompt).toContain(submenuHits[0]!.titleEn);
      expect(enPrompt).toContain(submenuHits[0]!.verifyEn);
      expect(enPrompt).not.toMatch(/[\u4e00-\u9fa5]/);
    });

    it('通过顶部唯一搜索框输入痛点可浮出配方卡片，展开后可直达词条弹窗并一键复制组合 Prompt', async () => {
      render(<App />);
      expect(screen.getAllByRole('searchbox')).toHaveLength(1);

      const search = screen.getByRole('searchbox', { name: '搜索专业术语' });
      fireEvent.change(search, { target: { value: '子菜单' } });

      const workbench = screen.getByRole('region', { name: '场景配方工作台' });
      expect(within(workbench).getByText(/命中场景配方/)).toBeInTheDocument();

      const recipeToggle = within(workbench).getByRole('button', {
        name: /多级悬停菜单与浮层防误触/,
      });
      fireEvent.click(recipeToggle);

      // 展示 3 步实操、验收线与组合词芯片
      expect(within(workbench).getByText('3 步实操')).toBeInTheDocument();
      expect(within(workbench).getByText(/验收线：/)).toBeInTheDocument();

      // 点击一键复制组合 Prompt
      const copyBtn = within(workbench).getByRole('button', { name: '一键复制组合 Prompt' });
      fireEvent.click(copyBtn);
      await waitFor(() => {
        expect(writeTextMock).toHaveBeenCalledTimes(1);
      });
      const copiedText = writeTextMock.mock.calls[0]?.[0] as string;
      expect(copiedText).toContain('多级悬停菜单与浮层防误触');
      expect(copiedText).toContain('安全三角');
      expect(copiedText).toContain('验收标准');
      expect(within(workbench).getByText('已复制组合 Prompt')).toBeInTheDocument();

      // 点击组合词芯片直达该词的 TermDialog 看交互 Demo
      const chipBtn = within(workbench).getByRole('button', { name: /安全三角/ });
      fireEvent.click(chipBtn);
      const dialog = screen.getByRole('dialog', { name: /安全三角/ });
      expect(dialog).toBeInTheDocument();
      expect(within(dialog).getByText('直接这样问 AI')).toBeInTheDocument();
    });

    it('支持通过入口打开全部 20 套场景配方，并在英文模式下保持零汉字', async () => {
      const { container } = render(<App />);

      // 切到英文
      fireEvent.click(screen.getByRole('button', { name: '切换为英文界面' }));

      const recipesBtn = screen.getByRole('button', { name: /Recipes\s*20/ });
      fireEvent.click(recipesBtn);

      const workbench = screen.getByRole('region', { name: 'Scenario Recipes Workbench' });
      expect(within(workbench).getByText('Scenario Recipes (20)')).toBeInTheDocument();

      // 展开一套配方
      fireEvent.click(
        within(workbench).getByRole('button', { name: /Forgiving Submenu Hover Navigation/ }),
      );
      expect(within(workbench).getByText('3 Steps')).toBeInTheDocument();
      expect(within(workbench).getByRole('button', { name: 'Copy Combo Prompt' })).toBeInTheDocument();

      // 除顶栏切回中文按钮外，全页（含展开配方）零汉字
      const bodyWithoutToggle = (container.textContent ?? '').replace('中文', '');
      expect(bodyWithoutToggle).not.toMatch(/[\u4e00-\u9fa5]/);

      // 复制英文组合 Prompt 零汉字
      fireEvent.click(within(workbench).getByRole('button', { name: 'Copy Combo Prompt' }));
      await waitFor(() => {
        expect(writeTextMock).toHaveBeenCalledTimes(1);
      });
      expect(writeTextMock.mock.calls[0]?.[0] as string).not.toMatch(/[\u4e00-\u9fa5]/);
    });
    it('单字符「a」「的」不触发自动浮出，命中超过 3 套配方时默认仅展示前 3 套并可原地展开全部', () => {
      const { unmount } = render(<App />);
      const search = screen.getByRole('searchbox', { name: '搜索专业术语' });

      fireEvent.change(search, { target: { value: 'a' } });
      expect(screen.queryByRole('region', { name: '场景配方工作台' })).not.toBeInTheDocument();

      fireEvent.change(search, { target: { value: '的' } });
      expect(screen.queryByRole('region', { name: '场景配方工作台' })).not.toBeInTheDocument();
      unmount();

      // 当自动匹配命中超过 3 套配方时，默认仅展示前 3 套，点击「展开全部匹配（N）」可原地展开
      const fiveMatched = RECIPES.slice(0, 5);
      const { rerender } = render(
        <RecipeWorkbench
          recipes={RECIPES}
          matchedRecipes={fiveMatched}
          query="用户 体验"
          open={false}
          onClose={() => {}}
          locale="zh"
          onOpenTerm={() => {}}
        />,
      );

      const workbench = screen.getByRole('region', { name: '场景配方工作台' });
      expect(within(workbench).getByText('命中场景配方（5）')).toBeInTheDocument();
      expect(within(workbench).getAllByRole('article')).toHaveLength(3);

      fireEvent.click(within(workbench).getByRole('button', { name: '展开全部匹配（5）' }));
      expect(within(workbench).getAllByRole('article')).toHaveLength(5);
      expect(within(workbench).getByRole('button', { name: '收起至前 3 套' })).toBeInTheDocument();

      // 英文模式下按钮文案同样精确且零汉字
      rerender(
        <RecipeWorkbench
          recipes={RECIPES}
          matchedRecipes={fiveMatched}
          query="user flow"
          open={false}
          onClose={() => {}}
          locale="en"
          onOpenTerm={() => {}}
        />,
      );
      const enWorkbench = screen.getByRole('region', { name: 'Scenario Recipes Workbench' });
      expect(within(enWorkbench).getAllByRole('article')).toHaveLength(3);
      fireEvent.click(within(enWorkbench).getByRole('button', { name: 'Show all 5 matches' }));
      expect(within(enWorkbench).getAllByRole('article')).toHaveLength(5);
    });
  });

  describe('「✦ 精选实验室」?lab=1 一键筛选与 FilterBar 排版', () => {
    it('一键筛选精准捞出 26 个定制交互实验室词条，支持与领域/搜索叠加并同步 ?lab=1', async () => {
      render(<App />);
      const labBtn = screen.getByRole('button', { name: /精选实验室/ });
      expect(labBtn).toHaveAttribute('aria-pressed', 'false');

      fireEvent.click(labBtn);
      expect(labBtn).toHaveAttribute('aria-pressed', 'true');
      expect(screen.getByText('26 条结果')).toBeInTheDocument();
      await waitFor(() => {
        expect(window.location.search).toContain('lab=1');
      });

      // 叠加领域筛选：游戏开发与手感有 7 个定制实验室
      fireEvent.click(screen.getByRole('button', { name: /游戏开发与手感/ }));
      expect(screen.getByText('7 条结果')).toBeInTheDocument();
      await waitFor(() => {
        expect(window.location.search).toContain('lab=1');
        expect(window.location.search).toContain('domain=game-feel');
      });

      // 叠加关键词搜索
      const search = screen.getByRole('searchbox', { name: '搜索专业术语' });
      fireEvent.change(search, { target: { value: 'coyote' } });
      expect(screen.getByText('1 条结果')).toBeInTheDocument();
    });

    it('URL 携带 ?lab=1 刷新页面后自动保留精选实验室筛选态', () => {
      window.history.replaceState(null, '', '/?lab=1');
      render(<App />);
      const labBtn = screen.getByRole('button', { name: /精选实验室/ });
      expect(labBtn).toHaveAttribute('aria-pressed', 'true');
      expect(screen.getByText('26 条结果')).toBeInTheDocument();
    });

    it('FilterBar 更多分组面板使用均衡 4 列栅格且展开层级高于词囊浮条（z-40 > z-30）', () => {
      render(<App />);
      const filterSection = screen.getByRole('region', { name: '搜索与筛选' });
      expect(filterSection.className).toContain('z-20');

      fireEvent.click(screen.getByRole('button', { name: /更多 \(\+/ }));
      expect(filterSection.className).toContain('z-40');

      const panel = document.getElementById('openwords-filter-panel');
      expect(panel).not.toBeNull();
      const panelOverlay = panel?.parentElement?.parentElement;
      expect(panelOverlay?.className).toContain('z-40');

      const groupGrid = panel?.firstElementChild;
      expect(groupGrid?.className).toContain('lg:grid-cols-4');
      expect(groupGrid?.className).not.toContain('md:grid-cols-3');
    });
  });

  describe('本地「词囊拼装篮」增删、持久化、8 词上限与组合 Prompt', () => {
    it('纯函数层正确处理无效 slug 容错、8 词上限与双语组合 Prompt', () => {
      // 预置包含有效、重复、无效 slug 的存储内容
      window.localStorage.setItem(
        BASKET_STORAGE_KEY,
        JSON.stringify(['coyote-time', 'not-a-real-slug', 'coyote-time', 'safe-triangle', 123]),
      );
      expect(readBasketSlugs(VALID_SLUGS)).toEqual(['coyote-time', 'safe-triangle']);

      // 坏 JSON 容错
      window.localStorage.setItem(BASKET_STORAGE_KEY, '{broken json');
      expect(readBasketSlugs(VALID_SLUGS)).toEqual([]);

      // 8 词上限校验
      const firstEight = TERMS.slice(0, BASKET_MAX_ITEMS).map((t) => t.slug);
      const ninthSlug = TERMS[BASKET_MAX_ITEMS]!.slug;
      const limitRes = toggleBasketSlug(firstEight, ninthSlug, VALID_SLUGS);
      expect(limitRes.status).toBe('limit-reached');
      expect(limitRes.slugs).toHaveLength(BASKET_MAX_ITEMS);

      // 英文 Prompt 零汉字
      const enPrompt = buildBasketPrompt(TERMS_EN.slice(0, 2), 'en');
      expect(enPrompt).toContain(TERMS_EN[0]!.en);
      expect(enPrompt).toContain(TERMS_EN[0]!.summary);
      expect(enPrompt).not.toMatch(/[\u4e00-\u9fa5]/);
    });

    it('在 TermCard 角落增删不触发详情弹窗，支持在 TermDialog 内切换，并持久化与容错无效 slug', () => {
      window.localStorage.setItem(
        BASKET_STORAGE_KEY,
        JSON.stringify(['invalid-slug-ignored', 'coyote-time']),
      );

      const { unmount } = render(<App />);

      // 悬浮条自动恢复有效词条，忽略无效 slug
      const dock = screen.getByRole('complementary', { name: '词囊拼装篮' });
      expect(within(dock).getByText('1/8')).toBeInTheDocument();
      expect(within(dock).getByText('土狼时间')).toBeInTheDocument();

      // 在卡片角落点击加入「打击感顿帧 / 顿帧」，不应触发打开详情弹窗
      const secondTerm = TERMS.find((t) => t.slug === 'hitstop')!;
      const cardAddBtn = screen.getByRole('button', {
        name: `将 ${secondTerm.zh} 加入词囊`,
      });
      fireEvent.click(cardAddBtn);
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
      expect(within(dock).getByText('2/8')).toBeInTheDocument();
      expect(JSON.parse(window.localStorage.getItem(BASKET_STORAGE_KEY) ?? '[]')).toEqual([
        'coyote-time',
        'hitstop',
      ]);

      // 打开「土狼时间」详情弹窗，在弹窗内取消加入词囊
      fireEvent.click(screen.getByRole('heading', { name: '土狼时间' }));
      const dialog = screen.getByRole('dialog', { name: '土狼时间' });
      const dialogToggleBtn = within(dialog).getByRole('button', { name: '已加入词囊' });
      fireEvent.click(dialogToggleBtn);
      expect(within(dialog).getByRole('button', { name: '加入词囊' })).toBeInTheDocument();
      expect(within(dock).getByText('1/8')).toBeInTheDocument();

      // 模拟刷新：卸载后重新渲染仍保留 hitstop
      unmount();
      render(<App />);
      const restoredDock = screen.getByRole('complementary', { name: '词囊拼装篮' });
      expect(within(restoredDock).getByText('1/8')).toBeInTheDocument();
      expect(within(restoredDock).getByText(secondTerm.zh)).toBeInTheDocument();
    });

    it('超过 8 个词时展示明确轻提示，支持单个移除、一键复制组合 Prompt 与一键清空消失', async () => {
      const initialEight = TERMS.slice(0, BASKET_MAX_ITEMS).map((t) => t.slug);
      window.localStorage.setItem(BASKET_STORAGE_KEY, JSON.stringify(initialEight));

      const { container } = render(<App />);
      const dock = screen.getByRole('complementary', { name: '词囊拼装篮' });
      expect(within(dock).getByText('8/8')).toBeInTheDocument();

      // 尝试加入第 9 个词：不增加数量，弹出清晰轻提示
      const ninthTerm = TERMS[BASKET_MAX_ITEMS]!;
      const ninthBtn = screen.getByRole('button', {
        name: `将 ${ninthTerm.zh} 加入词囊`,
      });
      fireEvent.click(ninthBtn);
      expect(within(dock).getByText('8/8')).toBeInTheDocument();
      expect(within(dock).getByRole('status')).toHaveTextContent(/最多加入 8 个词/);

      // 单个移除第 1 个词
      const firstTerm = TERMS[0]!;
      fireEvent.click(within(dock).getByRole('button', { name: `移除 ${firstTerm.zh}` }));
      expect(within(dock).getByText('7/8')).toBeInTheDocument();

      // 一键复制中文组合 Prompt
      fireEvent.click(within(dock).getByRole('button', { name: '一键复制组合 Prompt' }));
      await waitFor(() => {
        expect(writeTextMock).toHaveBeenCalledTimes(1);
      });
      const zhPrompt = writeTextMock.mock.calls[0]?.[0] as string;
      expect(zhPrompt).toContain(TERMS[1]!.zh);
      expect(zhPrompt).toContain(TERMS[1]!.summary);
      expect(zhPrompt).toContain('机制约束');
      expect(within(dock).getByText('已复制')).toBeInTheDocument();

      // 切换英文后浮条零汉字且英文复制零汉字
      fireEvent.click(screen.getByRole('button', { name: '切换为英文界面' }));
      const bodyWithoutToggle = (container.textContent ?? '').replace('中文', '');
      expect(bodyWithoutToggle).not.toMatch(/[\u4e00-\u9fa5]/);

      const enDock = screen.getByRole('complementary', { name: 'Term Basket' });
      fireEvent.click(within(enDock).getByRole('button', { name: 'Copy Combo Prompt' }));
      await waitFor(() => {
        expect(writeTextMock).toHaveBeenCalledTimes(2);
      });
      expect(writeTextMock.mock.calls[1]?.[0] as string).not.toMatch(/[\u4e00-\u9fa5]/);

      // 一键清空后浮条彻底消失且 localStorage 清空
      fireEvent.click(within(enDock).getByRole('button', { name: 'Clear' }));
      expect(screen.queryByRole('complementary', { name: 'Term Basket' })).not.toBeInTheDocument();
      expect(window.localStorage.getItem(BASKET_STORAGE_KEY)).toBeNull();
    });
  });

  describe('非安全上下文（局域网 HTTP）降级复制与失败提示', () => {
    it('当 navigator.clipboard 为 undefined 时，RecipeWorkbench 与 BasketDock 自动走 execCommand 降级并进入已复制态', async () => {
      const prevClipboard = Object.getOwnPropertyDescriptor(navigator, 'clipboard');
      const prevExecCommand = Object.getOwnPropertyDescriptor(document, 'execCommand');
      const copiedPayloads: string[] = [];

      Object.defineProperty(navigator, 'clipboard', {
        configurable: true,
        writable: true,
        value: undefined,
      });
      Object.defineProperty(document, 'execCommand', {
        configurable: true,
        writable: true,
        value: vi.fn((command: string) => {
          if (command !== 'copy') return false;
          const activeEl = document.activeElement;
          if (!(activeEl instanceof HTMLTextAreaElement)) return false;
          copiedPayloads.push(activeEl.value);
          return true;
        }),
      });

      try {
        window.localStorage.setItem(BASKET_STORAGE_KEY, JSON.stringify(['coyote-time']));
        render(<App />);

        // 1. RecipeWorkbench 降级复制
        const search = screen.getByRole('searchbox', { name: '搜索专业术语' });
        fireEvent.change(search, { target: { value: '子菜单' } });
        const workbench = screen.getByRole('region', { name: '场景配方工作台' });
        fireEvent.click(within(workbench).getByRole('button', { name: /多级悬停菜单与浮层防误触/ }));
        fireEvent.click(within(workbench).getByRole('button', { name: '一键复制组合 Prompt' }));

        await waitFor(() => {
          expect(within(workbench).getByText('已复制组合 Prompt')).toBeInTheDocument();
        });
        expect(copiedPayloads[0]).toContain('多级悬停菜单与浮层防误触');

        // 2. BasketDock 降级复制
        const dock = screen.getByRole('complementary', { name: '词囊拼装篮' });
        fireEvent.click(within(dock).getByRole('button', { name: '一键复制组合 Prompt' }));

        await waitFor(() => {
          expect(within(dock).getByText('已复制')).toBeInTheDocument();
        });
        expect(copiedPayloads[1]).toContain('土狼时间');
      } finally {
        if (prevClipboard) {
          Object.defineProperty(navigator, 'clipboard', prevClipboard);
        }
        if (prevExecCommand) {
          Object.defineProperty(document, 'execCommand', prevExecCommand);
        } else {
          delete (document as { execCommand?: unknown }).execCommand;
        }
      }
    });

    it('当 Clipboard API 与 execCommand 同时失败时，展示明确失败轻提示且不显示已复制', async () => {
      const prevClipboard = Object.getOwnPropertyDescriptor(navigator, 'clipboard');
      const prevExecCommand = Object.getOwnPropertyDescriptor(document, 'execCommand');

      Object.defineProperty(navigator, 'clipboard', {
        configurable: true,
        writable: true,
        value: undefined,
      });
      Object.defineProperty(document, 'execCommand', {
        configurable: true,
        writable: true,
        value: vi.fn().mockReturnValue(false),
      });

      try {
        window.localStorage.setItem(BASKET_STORAGE_KEY, JSON.stringify(['coyote-time']));
        render(<App />);

        // 中文模式失败提示
        const search = screen.getByRole('searchbox', { name: '搜索专业术语' });
        fireEvent.change(search, { target: { value: '子菜单' } });
        const workbench = screen.getByRole('region', { name: '场景配方工作台' });
        fireEvent.click(within(workbench).getByRole('button', { name: /多级悬停菜单与浮层防误触/ }));
        fireEvent.click(within(workbench).getByRole('button', { name: '一键复制组合 Prompt' }));

        await waitFor(() => {
          expect(within(workbench).getByText('复制失败，请手动复制')).toBeInTheDocument();
        });
        expect(within(workbench).queryByText('已复制组合 Prompt')).not.toBeInTheDocument();

        const dock = screen.getByRole('complementary', { name: '词囊拼装篮' });
        fireEvent.click(within(dock).getByRole('button', { name: '一键复制组合 Prompt' }));
        await waitFor(() => {
          expect(within(dock).getByText('复制失败，请手动复制')).toBeInTheDocument();
        });
        expect(within(dock).queryByText('已复制')).not.toBeInTheDocument();

        // 切英文模式验证英文失败提示且零汉字
        fireEvent.click(screen.getByRole('button', { name: '切换为英文界面' }));
        const enDock = screen.getByRole('complementary', { name: 'Term Basket' });
        fireEvent.click(within(enDock).getByRole('button', { name: 'Copy Combo Prompt' }));
        await waitFor(() => {
          expect(within(enDock).getByText('Copy failed')).toBeInTheDocument();
        });
      } finally {
        if (prevClipboard) {
          Object.defineProperty(navigator, 'clipboard', prevClipboard);
        }
        if (prevExecCommand) {
          Object.defineProperty(document, 'execCommand', prevExecCommand);
        } else {
          delete (document as { execCommand?: unknown }).execCommand;
        }
      }
    });
  });
});
