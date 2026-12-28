import { useCallback, useEffect, useRef, type RefObject } from 'react';
import { AlertCircle, Check, Copy, Layers, Trash2, X } from 'lucide-react';
import { DOMAIN_MAP } from '@/data/catalog';
import { BASKET_MAX_ITEMS, buildBasketPrompt } from '@/lib/basket';
import { useCopyFeedback } from '@/lib/useCopyFeedback';
import type { Term } from '@/schema/term';

interface BasketDockProps {
  terms: readonly Term[];
  locale: 'zh' | 'en';
  notice: string | null;
  onDismissNotice: () => void;
  onOpenTerm: (term: Term) => void;
  onRemoveTerm: (slug: string) => void;
  onClear: () => void;
  onHeightChange?: (height: number) => void;
  fallbackFocusRef?: RefObject<HTMLElement | null>;
}

const FALLBACK_DOCK_OFFSET = 96;
const DOCK_EXTRA_GAP = 24;

export function BasketDock({
  terms,
  locale,
  notice,
  onDismissNotice,
  onOpenTerm,
  onRemoveTerm,
  onClear,
  onHeightChange,
  fallbackFocusRef,
}: BasketDockProps) {
  const dockRef = useRef<HTMLElement>(null);
  const hadFocusInDockRef = useRef(false);
  const prevLengthRef = useRef(terms.length);
  const { copy, status: copyState, reset: resetCopy } = useCopyFeedback({
    successDurationMs: 1800,
    failureDurationMs: 2600,
  });
  const isZh = locale === 'zh';

  const focusFallbackTarget = useCallback(() => {
    const target =
      fallbackFocusRef?.current ??
      document.querySelector<HTMLElement>('input[type="search"]');
    target?.focus();
  }, [fallbackFocusRef]);

  const restoreFocusBeforeUnmount = useCallback(() => {
    const active = document.activeElement;
    const focusInsideDock = Boolean(active && dockRef.current?.contains(active));
    if (focusInsideDock || hadFocusInDockRef.current || active === document.body || active === null) {
      hadFocusInDockRef.current = false;
      focusFallbackTarget();
    }
  }, [focusFallbackTarget]);

  // 当浮条因外部变更（如跨标签页清空）从有到无卸载时，若焦点曾位于浮条内则优雅回退
  useEffect(() => {
    const prevLength = prevLengthRef.current;
    prevLengthRef.current = terms.length;
    if (prevLength > 0 && terms.length === 0 && hadFocusInDockRef.current) {
      hadFocusInDockRef.current = false;
      const active = document.activeElement;
      if (active === document.body || active === null) {
        focusFallbackTarget();
      }
    }
  }, [terms.length, focusFallbackTarget]);

  useEffect(() => {
    resetCopy();
  }, [locale, terms.length, resetCopy]);

  // 动态测量词囊浮条实际高度并通知外层容器留足底部安全边距，避免小屏换行时遮挡 Footer
  useEffect(() => {
    if (!onHeightChange) return;
    if (terms.length === 0) {
      onHeightChange(0);
      return;
    }
    const node = dockRef.current;
    if (!node) {
      onHeightChange(FALLBACK_DOCK_OFFSET);
      return;
    }
    const reportHeight = () => {
      const rectHeight = node.getBoundingClientRect().height;
      onHeightChange(
        rectHeight > 0 ? Math.ceil(rectHeight) + DOCK_EXTRA_GAP : FALLBACK_DOCK_OFFSET,
      );
    };
    reportHeight();
    if (typeof ResizeObserver === 'undefined') {
      return () => onHeightChange(0);
    }
    const observer = new ResizeObserver(reportHeight);
    observer.observe(node);
    return () => {
      observer.disconnect();
      onHeightChange(0);
    };
  }, [terms.length, notice, copyState, onHeightChange]);

  if (terms.length === 0) return null;

  const handleCopy = async () => {
    await copy(buildBasketPrompt(terms, locale));
  };

  const handleRemove = (slug: string) => {
    if (terms.length <= 1) {
      restoreFocusBeforeUnmount();
    }
    onRemoveTerm(slug);
  };

  const handleClear = () => {
    restoreFocusBeforeUnmount();
    onClear();
  };

  const copied = copyState === 'copied';
  const failed = copyState === 'failed';
  const copyFailedNotice = failed
    ? isZh
      ? '复制失败，请手动复制'
      : 'Copy failed, please copy manually'
    : null;
  const activeNotice = copyFailedNotice ?? notice;
  const handleDismissActiveNotice = () => {
    if (copyFailedNotice) {
      resetCopy();
      return;
    }
    onDismissNotice();
  };

  return (
    <aside
      ref={dockRef}
      aria-label={isZh ? '词囊拼装篮' : 'Term Basket'}
      onFocusCapture={() => {
        hadFocusInDockRef.current = true;
      }}
      onBlurCapture={(event) => {
        if (!dockRef.current?.contains(event.relatedTarget as Node | null)) {
          hadFocusInDockRef.current = false;
        }
      }}
      className="pointer-events-none fixed inset-x-0 bottom-4 z-30 px-3 sm:px-6"
    >
      <div className="mx-auto flex max-w-4xl flex-col gap-2">
        {!activeNotice && (
          <span role="status" aria-live="polite" className="sr-only">
            {copied ? (isZh ? '已复制到剪贴板' : 'Copied to clipboard') : ''}
          </span>
        )}
        {activeNotice && (
          <div
            role="status"
            aria-live="polite"
            className={`pointer-events-auto mx-auto flex items-center gap-2 rounded-full border bg-[var(--bg-elevated)] px-3.5 py-1.5 text-xs font-medium shadow-md ${
              copyFailedNotice
                ? 'border-[color-mix(in_srgb,var(--accent-danger)_45%,var(--border-subtle))] text-[var(--accent-danger)]'
                : 'border-[color-mix(in_srgb,var(--accent-warn)_45%,var(--border-subtle))] text-[var(--ink-primary)]'
            }`}
          >
            <span>{activeNotice}</span>
            <button
              type="button"
              onClick={handleDismissActiveNotice}
              aria-label={isZh ? '关闭提示' : 'Dismiss notice'}
              className="inline-flex h-4 w-4 items-center justify-center rounded-full text-[var(--ink-muted)] hover:text-[var(--ink-primary)] cursor-pointer"
            >
              <X className="h-3 w-3" aria-hidden="true" />
            </button>
          </div>
        )}

        <div className="pointer-events-auto flex flex-wrap items-center gap-2.5 rounded-2xl border border-[var(--border-strong)] bg-[color-mix(in_srgb,var(--bg-elevated)_94%,transparent)] px-3.5 py-2.5 backdrop-blur-md shadow-[0_12px_36px_-12px_rgba(0,0,0,0.28)] sm:flex-nowrap">
          <div className="flex shrink-0 items-center gap-1.5">
            <Layers className="h-4 w-4 text-[var(--accent-brand)]" aria-hidden="true" />
            <span className="text-xs font-semibold text-[var(--ink-primary)]">
              {isZh ? '词囊' : 'Basket'}
            </span>
            <span className="rounded-md bg-[var(--bg-subtle)] px-1.5 py-0.5 font-code text-[11px] font-medium text-[var(--ink-secondary)]">
              {terms.length}/{BASKET_MAX_ITEMS}
            </span>
          </div>

          <div className="flex min-w-0 flex-1 items-center gap-1.5 overflow-x-auto no-scrollbar py-0.5">
            {terms.map((term) => {
              const accent = DOMAIN_MAP.get(term.domain)?.accent ?? '#161618';
              const label = isZh ? term.zh : term.en;
              return (
                <span
                  key={term.slug}
                  className="inline-flex shrink-0 items-center gap-1 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)] pl-2 pr-1 py-0.5 text-[11.5px] font-medium text-[var(--ink-primary)]"
                >
                  <button
                    type="button"
                    onClick={() => onOpenTerm(term)}
                    className="inline-flex items-center gap-1.5 hover:text-[var(--accent-brand)] transition-colors cursor-pointer"
                  >
                    <span
                      className="h-1.5 w-1.5 shrink-0 rounded-full"
                      style={{ backgroundColor: accent }}
                      aria-hidden="true"
                    />
                    <span className="max-w-[128px] truncate">{label}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleRemove(term.slug)}
                    aria-label={isZh ? `移除 ${label}` : `Remove ${label}`}
                    className="inline-flex h-4 w-4 items-center justify-center rounded-full text-[var(--ink-muted)] hover:bg-[var(--bg-subtle)] hover:text-[var(--ink-primary)] transition-colors cursor-pointer"
                  >
                    <X className="h-2.5 w-2.5" aria-hidden="true" />
                  </button>
                </span>
              );
            })}
          </div>

          <div className="ml-auto flex shrink-0 items-center gap-1.5">
            <button
              type="button"
              onClick={handleClear}
              className="inline-flex h-8 items-center gap-1 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2.5 text-xs font-medium text-[var(--ink-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--ink-primary)] transition-colors cursor-pointer"
            >
              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{isZh ? '清空' : 'Clear'}</span>
            </button>

            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex h-8 items-center gap-1.5 rounded-lg px-3 text-xs font-medium transition-all cursor-pointer active:scale-95"
              style={{
                backgroundColor: copied
                  ? 'var(--accent-ok)'
                  : failed
                    ? 'var(--accent-danger)'
                    : 'var(--accent-brand)',
                color: '#FFFFFF',
              }}
            >
              {copied ? (
                <>
                  <Check className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{isZh ? '已复制' : 'Copied'}</span>
                </>
              ) : failed ? (
                <>
                  <AlertCircle className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{isZh ? '复制失败' : 'Copy failed'}</span>
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{isZh ? '一键复制组合 Prompt' : 'Copy Combo Prompt'}</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </aside>
  );
}
