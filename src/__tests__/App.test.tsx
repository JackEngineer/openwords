import { fireEvent, render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it } from 'vitest';
import App from '../App';

import { DOMAINS, getDomainCount, TERMS } from '@/data/catalog';

describe('OpenWords 主界面行为验证', () => {
  beforeEach(() => {
    window.history.replaceState(null, '', '/');
  });
  it('初始加载展示全部术语与领域筛选栏', () => {
    render(<App />);
    expect(screen.getByText(`${TERMS.length} 条结果`)).toBeInTheDocument();
    expect(screen.getByText(/Learn new words/)).toBeInTheDocument();
  });

  it('支持领域筛选与关键词搜索交叉缩小结果', () => {
    render(<App />);
    fireEvent.click(screen.getByRole('button', { name: /游戏开发与手感/ }));
    expect(screen.getByText('40 条结果')).toBeInTheDocument();

    const search = screen.getByRole('searchbox', { name: '搜索专业术语' });
    fireEvent.change(search, { target: { value: 'coyote' } });
    expect(screen.getByText('1 条结果')).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: '土狼时间' })).toBeInTheDocument();
  });

  it('点击词条打开原生详情弹窗并展示解释与 AI 问法及 5 场景实战提示词库', async () => {
    render(<App />);
    const titleBtn = screen.getByRole('heading', { name: '乐观 UI / 乐观更新' });
    fireEvent.click(titleBtn);
    expect(screen.getByText('直接这样问 AI')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: '关闭详情' })).toBeInTheDocument();
    expect(await screen.findByText('实战提示词库')).toBeInTheDocument();
    expect(screen.getByText('5 个业务场景')).toBeInTheDocument();
  });

  it('页脚保留唯一一处轻量致谢且不展示来源帖导航', () => {
    render(<App />);
    expect(screen.queryByRole('button', { name: '来源帖' })).not.toBeInTheDocument();
    expect(screen.getAllByText(/@poteto/)).toHaveLength(1);
  });

  it('支持打开贡献词条弹窗并在未填参考链接时通过结构校验且全字段预填 Issue', () => {
    render(<App />);
    fireEvent.click(screen.getByRole('button', { name: '贡献词条' }));
    expect(screen.getByText('✓ 结构校验通过')).toBeInTheDocument();
    expect(screen.getByText('动画实时预览')).toBeInTheDocument();
    expect(screen.getByPlaceholderText(/文档、论文、博客或讨论链接/)).toHaveValue('');
    const issueLink = screen.getByRole('link', { name: /带全字段跳转 GitHub 提交/ });
    const href = issueLink.getAttribute('href') ?? '';
    expect(href).toContain('en=');
    expect(href).toContain('domain=');
    expect(href).toContain('summary=');
  });

  it('首屏活体标本台支持切换标本、暂停轮换并打开完整实验室', () => {
    render(<App />);
    fireEvent.click(screen.getByRole('button', { name: '暂停自动切换' }));
    expect(screen.getByRole('button', { name: '继续自动切换' })).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: '下一个标本' }));
    const stage = screen.getByLabelText('精选词条活体标本台');
    expect(stage).toHaveTextContent('毛玻璃拟态');

    fireEvent.click(screen.getByRole('button', { name: '打开完整实验室' }));
    expect(screen.getByText('直接这样问 AI')).toBeInTheDocument();
  });

  it('切换英文界面后全站纯英文展示（除切换按钮外零汉字）', () => {
    const { container } = render(<App />);
    expect(screen.getByRole('heading', { name: '土狼时间' })).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: '切换为英文界面' }));
    expect(screen.getByRole('heading', { name: /Learn new words/ })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Coyote time' })).toBeInTheDocument();

    // 除顶栏切回中文的按钮文字外，页面正文与弹窗均不得残留汉字
    const bodyWithoutToggle = (container.textContent ?? '').replace('中文', '');
    expect(bodyWithoutToggle).not.toMatch(/[\u4e00-\u9fa5]/);

    // 详情弹窗纯英文
    fireEvent.click(screen.getByRole('heading', { name: 'Coyote time' }));
    const detailDialog = screen.getByRole('dialog', { name: 'Coyote time' });
    expect(detailDialog.textContent ?? '').not.toMatch(/[\u4e00-\u9fa5]/);
    fireEvent(detailDialog, new Event('close'));

    // 贡献弹窗纯英文
    fireEvent.click(screen.getByRole('button', { name: 'Contribute' }));
    const contributeDialog = screen.getByRole('dialog', { name: 'Contribute a term' });
    expect(contributeDialog.textContent ?? '').not.toMatch(/[\u4e00-\u9fa5]/);
    expect(screen.getByText('✓ Schema valid')).toBeInTheDocument();
  });

  it('筛选栏遵循希克定律默认收起低频领域与类型，支持展开分组面板并回显活跃标签', () => {
    render(<App />);
    // 默认不直接渲染低频领域按钮
    expect(screen.queryByRole('button', { name: /安全与隐私工程/ })).not.toBeInTheDocument();

    // 点击「更多」展开分组筛选面板（数量动态跟随 DOMAINS - 4 个高频领域）
    const hiddenCount = DOMAINS.length - 4;
    const secCount = getDomainCount('security-privacy');
    fireEvent.click(screen.getByRole('button', { name: new RegExp(`更多 \\(\\+${hiddenCount}\\)`) }));
    fireEvent.click(screen.getByRole('button', { name: /安全与隐私工程/ }));
    expect(screen.getByText(`${secCount} 条结果`)).toBeInTheDocument();

    // 收起面板后仍回显当前选中的低频领域标签并支持一键重置
    fireEvent.click(screen.getByRole('button', { name: `查看 ${secCount} 条` }));
    expect(screen.getByRole('button', { name: /筛选 · 1/ })).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: '重置' }));
    expect(screen.getByText(`${TERMS.length} 条结果`)).toBeInTheDocument();
  });

  it('全站仅保留筛选栏一个搜索入口，并支持清空搜索与分段排序切换', () => {
    render(<App />);
    expect(screen.getAllByRole('searchbox')).toHaveLength(1);
    expect(screen.queryByRole('button', { name: /搜索术语/ })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /快速搜索/ })).not.toBeInTheDocument();

    const search = screen.getByRole('searchbox', { name: '搜索专业术语' });
    fireEvent.change(search, { target: { value: 'coyote' } });
    expect(screen.getByText('1 条结果')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: '清空搜索' }));
    expect(screen.getByText(`${TERMS.length} 条结果`)).toBeInTheDocument();

    const defaultSort = screen.getByRole('button', { name: '默认' });
    const alphaSort = screen.getByRole('button', { name: 'A–Z' });
    expect(defaultSort).toHaveAttribute('aria-pressed', 'true');
    fireEvent.click(alphaSort);
    expect(alphaSort).toHaveAttribute('aria-pressed', 'true');
    expect(defaultSort).toHaveAttribute('aria-pressed', 'false');
  });
});
