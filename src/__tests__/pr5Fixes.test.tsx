import { act, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import App from '@/App';
import { AgentEquipDialog } from '@/components/AgentEquipDialog';
import { ContributeDialog } from '@/components/ContributeDialog';
import { ErrorBoundary } from '@/components/ErrorBoundary';
import { TermCard } from '@/components/TermCard';
import { TermDialog } from '@/components/TermDialog';
import { TERM_BY_SLUG } from '@/data/catalog';
import * as promptsModule from '@/data/prompts';
import { BASKET_STORAGE_KEY } from '@/lib/basket';
import type { TermPromptItem } from '@/schema/term';

function disableClipboard(): () => void {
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

  return () => {
    if (prevClipboard) {
      Object.defineProperty(navigator, 'clipboard', prevClipboard);
    }
    if (prevExecCommand) {
      Object.defineProperty(document, 'execCommand', prevExecCommand);
    } else {
      delete (document as { execCommand?: unknown }).execCommand;
    }
  };
}

describe('PR #5 补丁回归验证（P1-1 / P1-2 / P1-4 / P1-8 / P2）', () => {
  beforeEach(() => {
    window.history.replaceState(null, '', '/');
    window.localStorage.clear();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('P1-1：焦点在实验室 <input type="range"> 上按 ArrowRight/ArrowLeft 时不切换词条，普通区域按键正常切换', () => {
    const ninePatch = TERM_BY_SLUG.get('nine-patch')!;
    const onPrev = vi.fn();
    const onNext = vi.fn();

    render(
      <TermDialog
        term={ninePatch}
        locale="zh"
        onClose={() => {}}
        onSelectTerm={() => {}}
        onPrev={onPrev}
        onNext={onNext}
      />,
    );

    const slider = screen.getByRole('slider');
    expect(slider.tagName).toBe('INPUT');
    expect(slider).toHaveAttribute('type', 'range');

    slider.focus();
    fireEvent.keyDown(slider, { key: 'ArrowRight' });
    fireEvent.keyDown(slider, { key: 'ArrowLeft' });
    expect(onNext).not.toHaveBeenCalled();
    expect(onPrev).not.toHaveBeenCalled();

    // 修饰键组合也不触发切换
    fireEvent.keyDown(window, { key: 'ArrowRight', altKey: true });
    fireEvent.keyDown(window, { key: 'ArrowRight', ctrlKey: true });
    fireEvent.keyDown(window, { key: 'ArrowRight', metaKey: true });
    fireEvent.keyDown(window, { key: 'ArrowRight', shiftKey: true });
    expect(onNext).not.toHaveBeenCalled();

    // 普通焦点区域按方向键正常切换词条
    fireEvent.keyDown(window, { key: 'ArrowRight' });
    fireEvent.keyDown(window, { key: 'ArrowLeft' });
    expect(onNext).toHaveBeenCalledTimes(1);
    expect(onPrev).toHaveBeenCalledTimes(1);
  });

  it('P1-2：切换词条加载新分片提示词期间立即清空旧词条提示词，绝不串显', async () => {
    const termA = TERM_BY_SLUG.get('optimistic-ui')!;
    const termB = TERM_BY_SLUG.get('coyote-time')!;

    const promptsA: TermPromptItem[] = [
      { id: 'A-1', seq: 1, scenario: '旧词条独有场景A', prompt: '旧词条独有提示词A' },
    ];
    const promptsB: TermPromptItem[] = [
      { id: 'B-1', seq: 1, scenario: '新词条独有场景B', prompt: '新词条独有提示词B' },
    ];

    let resolveB!: (items: TermPromptItem[]) => void;
    const pendingB = new Promise<TermPromptItem[]>((resolve) => {
      resolveB = resolve;
    });

    vi.spyOn(promptsModule, 'loadTermPrompts').mockImplementation((_domain, slug) => {
      if (slug === termA.slug) return Promise.resolve(promptsA);
      if (slug === termB.slug) return pendingB;
      return Promise.resolve([]);
    });

    const { rerender } = render(
      <TermDialog
        term={termA}
        locale="zh"
        onClose={() => {}}
        onSelectTerm={() => {}}
        onPrev={() => {}}
        onNext={() => {}}
      />,
    );

    expect(await screen.findByText('旧词条独有提示词A')).toBeInTheDocument();
    expect(screen.getAllByText('旧词条独有场景A').length).toBeGreaterThanOrEqual(1);

    // 切换到词条 B（此时 termB 提示词仍在异步加载中）
    rerender(
      <TermDialog
        term={termB}
        locale="zh"
        onClose={() => {}}
        onSelectTerm={() => {}}
        onPrev={() => {}}
        onNext={() => {}}
      />,
    );

    // 切换瞬间旧词条提示词必须消失
    expect(screen.queryByText('旧词条独有场景A')).not.toBeInTheDocument();
    expect(screen.queryByText('旧词条独有提示词A')).not.toBeInTheDocument();

    // 新词条加载完成后再展示新提示词
    await act(async () => {
      resolveB(promptsB);
      await pendingB;
    });

    expect(await screen.findByText('新词条独有提示词B')).toBeInTheDocument();
    expect(screen.getAllByText('新词条独有场景B').length).toBeGreaterThanOrEqual(1);
  });

  it('P1-4：剪贴板彻底不可用时，TermCard / TermDialog / AgentEquipDialog / ContributeDialog 均展示可见失败提示并配 role="status" 播报', async () => {
    const restore = disableClipboard();
    try {
      // 1. TermCard
      const sampleTerm = TERM_BY_SLUG.get('coyote-time')!;
      const { unmount: unmountCard } = render(
        <TermCard term={sampleTerm} locale="zh" onOpen={() => {}} />,
      );
      fireEvent.click(screen.getByRole('button', { name: '复制问法' }));
      await waitFor(() => {
        expect(screen.getByText('复制失败')).toBeInTheDocument();
      });
      expect(screen.getByRole('status')).toHaveTextContent('复制失败');
      unmountCard();

      // 2. TermDialog（4 处复制：分享、Agent 规则、直接问 AI、场景提示词）
      vi.spyOn(promptsModule, 'loadTermPrompts').mockResolvedValue([
        { id: 'SC-1', seq: 1, scenario: '场景一', prompt: '场景一完整提示词' },
      ]);
      const { unmount: unmountDialog } = render(
        <TermDialog
          term={sampleTerm}
          locale="zh"
          onClose={() => {}}
          onSelectTerm={() => {}}
          onPrev={() => {}}
          onNext={() => {}}
        />,
      );
      await screen.findByText('场景一完整提示词');
      fireEvent.click(screen.getByRole('button', { name: '分享' }));
      await waitFor(() => {
        expect(screen.getByText('复制失败')).toBeInTheDocument();
      });
      expect(screen.getByRole('status')).toHaveTextContent('复制失败');

      fireEvent.click(screen.getByRole('button', { name: 'Agent 规则' }));
      await waitFor(() => {
        expect(screen.getAllByText('复制失败').length).toBeGreaterThanOrEqual(2);
      });
      unmountDialog();

      // 3. AgentEquipDialog
      const { unmount: unmountEquip } = render(
        <AgentEquipDialog open locale="en" onClose={() => {}} />,
      );
      const equipCopyBtns = screen.getAllByRole('button', { name: 'Copy' });
      fireEvent.click(equipCopyBtns[0]!);
      await waitFor(() => {
        expect(screen.getByText('Copy failed')).toBeInTheDocument();
      });
      expect(screen.getByRole('status')).toHaveTextContent('Copy failed');
      unmountEquip();

      // 4. ContributeDialog（JSON + CLI）
      const { unmount: unmountContrib } = render(
        <ContributeDialog open locale="zh" onClose={() => {}} />,
      );
      fireEvent.click(screen.getByRole('button', { name: '复制 JSON' }));
      await waitFor(() => {
        expect(screen.getByText('复制失败')).toBeInTheDocument();
      });
      expect(screen.getByRole('status')).toHaveTextContent('复制失败');

      fireEvent.click(screen.getByRole('button', { name: '复制 CLI' }));
      await waitFor(() => {
        expect(screen.getAllByText('复制失败')).toHaveLength(2);
      });
      unmountContrib();
    } finally {
      restore();
    }
  });

  it('P1-8：App 筛选防抖同步回 URL 时完整保留 ?utm_source=x&ref=home 等外部参数', async () => {
    window.history.replaceState(null, '', '/?utm_source=x&ref=home');
    render(<App />);

    fireEvent.click(screen.getByRole('button', { name: /精选实验室/ }));

    await waitFor(() => {
      const params = new URLSearchParams(window.location.search);
      expect(params.get('lab')).toBe('1');
      expect(params.get('utm_source')).toBe('x');
      expect(params.get('ref')).toBe('home');
    });
  });

  it('P1-8：ErrorBoundary 捕获渲染异常并展示友好的中/英文兜底界面与刷新按钮', () => {
    const consoleErr = vi.spyOn(console, 'error').mockImplementation(() => {});
    const Broken = () => {
      throw new Error('boom');
    };

    document.documentElement.lang = 'zh-CN';
    const { unmount } = render(
      <ErrorBoundary>
        <Broken />
      </ErrorBoundary>,
    );
    expect(screen.getByRole('alert')).toHaveTextContent('页面遇到了一点问题');
    expect(screen.getByRole('button', { name: '刷新页面' })).toBeInTheDocument();
    unmount();

    document.documentElement.lang = 'en';
    render(
      <ErrorBoundary>
        <Broken />
      </ErrorBoundary>,
    );
    expect(screen.getByRole('alert')).toHaveTextContent('Something went wrong');
    expect(screen.getByRole('button', { name: 'Reload page' })).toBeInTheDocument();

    consoleErr.mockRestore();
  });

  it('P2：底部词囊浮条渲染时向页面最外层容器与根元素写入动态安全下边距，清空后复位', () => {
    window.localStorage.setItem(BASKET_STORAGE_KEY, JSON.stringify(['coyote-time']));
    const { container } = render(<App />);

    const rootShell = container.firstElementChild as HTMLElement;
    expect(rootShell.style.paddingBottom).toMatch(/^\d+px$/);
    expect(document.documentElement.style.getPropertyValue('--basket-dock-offset')).toMatch(
      /^\d+px$/,
    );

    const dock = screen.getByRole('complementary', { name: '词囊拼装篮' });
    fireEvent.click(within(dock).getByRole('button', { name: '清空' }));
    expect(rootShell.style.paddingBottom).toBe('');
    expect(document.documentElement.style.getPropertyValue('--basket-dock-offset')).toBe('');
  });
});
