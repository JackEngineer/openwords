import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import App from '../App';
import { registerOpenWordsWebMcp } from '@/lib/webmcp';

describe('装备 AI 工作台与 WebMCP 交互验证', () => {
  afterEach(() => {
    delete (navigator as { modelContext?: unknown }).modelContext;
    vi.restoreAllMocks();
  });

  it('打开装备 AI 弹窗支持切换页签、勾选领域并保持英文模式零汉字', () => {
    render(<App />);
    fireEvent.click(screen.getByRole('button', { name: '装备 AI' }));
    const dialog = screen.getByRole('dialog', { name: '装备 AI' });
    expect(dialog).toHaveTextContent('npx skills add JackEngineer/openwords');
    expect(dialog).toHaveTextContent('/openwords-reframe');

    fireEvent.click(screen.getByRole('tab', { name: 'MCP' }));
    expect(dialog).toHaveTextContent('openwords.mjs');
    expect(dialog).toHaveTextContent('https://jackengineer.github.io/openwords/llms.txt');

    fireEvent.click(screen.getByRole('tab', { name: 'AGENTS.md' }));
    expect(dialog).toHaveTextContent('llms/software-engineering.md');
    fireEvent.click(screen.getByRole('button', { name: '游戏开发与手感' }));
    expect(dialog).toHaveTextContent('llms/game-feel.md');

    fireEvent(dialog, new Event('close'));
    fireEvent.click(screen.getByRole('button', { name: '切换为英文界面' }));
    fireEvent.click(screen.getByRole('button', { name: 'Equip AI' }));
    const enDialog = screen.getByRole('dialog', { name: 'Equip AI' });
    fireEvent.click(screen.getByRole('tab', { name: 'AGENTS.md' }));
    expect(enDialog.textContent ?? '').not.toMatch(/[\u4e00-\u9fa5]/);
    expect(enDialog).toHaveTextContent('llms/en/game-feel.md');
  });

  it('词条详情弹窗支持一键复制 Agent 规则片段', async () => {
    const writeText = vi.spyOn(navigator.clipboard, 'writeText').mockResolvedValue(undefined);

    render(<App />);
    fireEvent.click(screen.getByRole('heading', { name: '乐观 UI / 乐观更新' }));
    fireEvent.click(screen.getByRole('button', { name: 'Agent 规则' }));

    await waitFor(() => {
      expect(writeText).toHaveBeenCalledTimes(1);
    });
    const copied = writeText.mock.calls[0]?.[0] as string;
    expect(copied).toContain('### 乐观 UI / 乐观更新 (Optimistic UI)');
    expect(copied).toContain('- 触发：');
    expect(copied).toContain('- 指令：');
    expect(copied).toContain('- 验收：');
  });

  it('WebMCP 在缺失环境静默无副作用，在支持环境正确注册与注销三个工具', () => {
    const noopDispose = registerOpenWordsWebMcp({
      getLocale: () => 'zh',
      onFocusTerm: () => {},
      onFilterDomain: () => {},
    });
    expect(() => noopDispose()).not.toThrow();

    const registered = new Map<string, { execute: (params: Record<string, unknown>) => unknown }>();
    const unregisterTool = vi.fn((name: string) => registered.delete(name));
    Object.defineProperty(navigator, 'modelContext', {
      value: {
        registerTool: vi.fn((tool) => {
          registered.set(tool.name, tool);
        }),
        unregisterTool,
      },
      configurable: true,
    });

    const onFocusTerm = vi.fn();
    const onFilterDomain = vi.fn();
    const dispose = registerOpenWordsWebMcp({
      getLocale: () => 'zh',
      onFocusTerm,
      onFilterDomain,
    });

    expect([...registered.keys()]).toEqual([
      'openwords_search',
      'openwords_get_term',
      'openwords_focus_term',
    ]);

    const searchRes = registered.get('openwords_search')!.execute({
      query: 'coyote',
      limit: 3,
    }) as { count: number; results: Array<{ slug: string; agentSpec: { check: string } }> };
    expect(searchRes.count).toBeGreaterThanOrEqual(1);
    expect(searchRes.results[0]?.slug).toBe('coyote-time');
    expect(searchRes.results[0]?.agentSpec.check.length).toBeGreaterThan(5);

    const focusRes = registered.get('openwords_focus_term')!.execute({
      slug: 'safe-triangle',
      domain: 'ui-ux',
    }) as { ok: boolean; opened: string };
    expect(focusRes).toEqual({ ok: true, opened: 'safe-triangle' });
    expect(onFilterDomain).toHaveBeenCalledWith('ui-ux');
    expect(onFocusTerm).toHaveBeenCalledTimes(1);

    dispose();
    expect(unregisterTool).toHaveBeenCalledTimes(3);
  });
});
