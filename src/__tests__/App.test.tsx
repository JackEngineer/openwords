import { fireEvent, render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it } from 'vitest';
import App from '../App';

describe('OpenWords 主界面行为验证', () => {
  beforeEach(() => {
    window.history.replaceState(null, '', '/');
  });
  it('初始加载展示全部 184 条术语与领域筛选栏', () => {
    render(<App />);
    expect(screen.getByText('184 条结果')).toBeInTheDocument();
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

  it('点击词条打开原生详情弹窗并展示解释与 AI 问法', () => {
    render(<App />);
    const titleBtn = screen.getByRole('heading', { name: '乐观 UI / 乐观更新' });
    fireEvent.click(titleBtn);
    expect(screen.getByText('直接这样问 AI')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: '关闭详情' })).toBeInTheDocument();
  });

  it('页脚保留唯一一处轻量致谢且不展示来源帖导航', () => {
    render(<App />);
    expect(screen.queryByRole('button', { name: '来源帖' })).not.toBeInTheDocument();
    expect(screen.getAllByText(/@poteto/)).toHaveLength(1);
  });

  it('支持打开贡献词条弹窗并在未填参考链接时通过结构校验', () => {
    render(<App />);
    fireEvent.click(screen.getByRole('button', { name: '贡献词条' }));
    expect(screen.getByText('✓ 结构校验通过')).toBeInTheDocument();
    expect(screen.getByText('动画实时预览')).toBeInTheDocument();
    expect(screen.getByPlaceholderText(/文档、论文、博客或讨论链接/)).toHaveValue('');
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

  it('切换英文界面后以英文为主标题展示', () => {
    render(<App />);
    expect(screen.getByRole('heading', { name: '土狼时间' })).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: '切换为英文界面' }));
    expect(screen.getByRole('heading', { name: /Learn new words/ })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Coyote time' })).toBeInTheDocument();
  });
});
