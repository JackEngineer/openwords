import { Component, type ErrorInfo, type ReactNode } from 'react';

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
}

/**
 * 应用根级错误边界：捕获未处理渲染异常并提供友好的中英刷新兜底界面。
 */
export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo): void {
    console.error('[OpenWords] Unhandled render error:', error, info.componentStack);
  }

  private handleReload = () => {
    window.location.reload();
  };

  render(): ReactNode {
    if (!this.state.hasError) {
      return this.props.children;
    }

    const isEn =
      typeof document !== 'undefined' &&
      document.documentElement.lang.toLowerCase().startsWith('en');

    return (
      <div
        role="alert"
        className="flex min-h-screen flex-col items-center justify-center bg-[var(--bg-canvas)] px-6 py-12 text-center text-[var(--ink-primary)]"
      >
        <div className="max-w-md space-y-4 rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-surface)] p-6 shadow-sm">
          <h1 className="font-editorial text-xl font-semibold">
            {isEn ? 'Something went wrong' : '页面遇到了一点问题'}
          </h1>
          <p className="text-sm leading-relaxed text-[var(--ink-secondary)]">
            {isEn
              ? 'The current view could not be displayed. Reload the page to restore a clean state.'
              : '当前页面暂时无法正常显示，请刷新页面以恢复使用。'}
          </p>
          <button
            type="button"
            onClick={this.handleReload}
            className="inline-flex h-9 items-center justify-center rounded-lg bg-[var(--ink-primary)] px-4 text-xs font-medium text-[var(--bg-canvas)] cursor-pointer hover:opacity-90 transition-opacity"
          >
            {isEn ? 'Reload page' : '刷新页面'}
          </button>
        </div>
      </div>
    );
  }
}
