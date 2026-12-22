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
    expect(screen.getByRole('heading', { name: 'Coyote time' })).toBeInTheDocument();
  });

  it('点击词条打开原生详情弹窗并展示解释与 AI 问法', () => {
    render(<App />);
    const titleBtn = screen.getByRole('heading', { name: 'Optimistic UI' });
    fireEvent.click(titleBtn);
    expect(screen.getByText('直接这样问 AI')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: '关闭详情' })).toBeInTheDocument();
  });

  it('支持切换到来源帖视图并按作者反查词条', () => {
    render(<App />);
    fireEvent.click(screen.getByRole('button', { name: '来源帖' }));
    expect(screen.getByText('社区来源帖汇总')).toBeInTheDocument();

    const viewButtons = screen.getAllByRole('button', { name: '看词条' });
    fireEvent.click(viewButtons[0]!);
    expect(screen.getByText('@poteto')).toBeInTheDocument();
  });

  it('支持打开贡献词条弹窗并实时预览 JSON', () => {
    render(<App />);
    fireEvent.click(screen.getByRole('button', { name: '贡献词条' }));
    expect(screen.getByText('✓ 结构校验通过')).toBeInTheDocument();
    expect(screen.getByText('动画实时预览')).toBeInTheDocument();
  });
});
