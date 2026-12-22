import { Github, Moon, Plus, Search, Sun } from 'lucide-react';
import { REPO_URL } from '@/data/catalog';
import type { ActiveTab } from '@/lib/filterTerms';
import { toggleColorScheme } from '@/lib/theme';

interface HeaderProps {
  tab: ActiveTab;
  onTabChange: (tab: ActiveTab) => void;
  locale: 'zh' | 'en';
  onLocaleToggle: () => void;
  onOpenContribute: () => void;
  onFocusSearch: () => void;
}

export function Header({
  tab,
  onTabChange,
  locale,
  onLocaleToggle,
  onOpenContribute,
  onFocusSearch,
}: HeaderProps) {
  return (
    <header className="sticky top-0 z-30 border-b border-[var(--border-subtle)] bg-[color-mix(in_srgb,var(--bg-canvas)_88%,transparent)] backdrop-blur-md">
      <div className="mx-auto flex h-14 max-w-[1440px] items-center justify-between gap-2 px-3 sm:gap-3 sm:px-6 lg:px-8">
        <div className="flex items-center gap-2 sm:gap-5 min-w-0">
          <button
            type="button"
            onClick={() => onTabChange('lexicon')}
            className="flex items-center gap-2 shrink-0 cursor-pointer"
          >
            <span
              className="inline-flex h-6 w-6 items-center justify-center rounded-md text-xs font-bold text-white"
              style={{ backgroundColor: 'var(--accent-brand)' }}
              aria-hidden="true"
            >
              O
            </span>
            <span className="font-editorial text-base sm:text-lg font-semibold tracking-tight text-[var(--ink-primary)]">
              OpenWords
            </span>
          </button>

          <nav aria-label={locale === 'zh' ? '主导航' : 'Primary navigation'} className="flex items-center gap-0.5 sm:gap-1">
            <button
              type="button"
              onClick={() => onTabChange('lexicon')}
              className={`rounded-md px-2 py-1.5 text-xs sm:px-2.5 sm:text-sm font-medium transition-colors cursor-pointer shrink-0 ${
                tab === 'lexicon'
                  ? 'bg-[var(--bg-subtle)] text-[var(--ink-primary)]'
                  : 'text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
              }`}
            >
              {locale === 'zh' ? '词库' : 'Lexicon'}
            </button>
            <button
              type="button"
              onClick={() => onTabChange('sources')}
              className={`rounded-md px-2 py-1.5 text-xs sm:px-2.5 sm:text-sm font-medium transition-colors cursor-pointer shrink-0 ${
                tab === 'sources'
                  ? 'bg-[var(--bg-subtle)] text-[var(--ink-primary)]'
                  : 'text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
              }`}
            >
              {locale === 'zh' ? '来源帖' : 'Sources'}
            </button>
          </nav>
        </div>

        <div className="flex items-center gap-1 sm:gap-2 shrink-0">
          <button
            type="button"
            onClick={onFocusSearch}
            className="hidden md:inline-flex items-center gap-2 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 py-1.5 text-xs text-[var(--ink-muted)] hover:border-[var(--border-strong)] hover:text-[var(--ink-primary)] transition-colors cursor-pointer"
          >
            <Search className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{locale === 'zh' ? '搜索术语' : 'Search'}</span>
            <kbd className="rounded bg-[var(--bg-subtle)] px-1 py-0.5 font-code text-[10px]">⌘K</kbd>
          </button>

          <button
            type="button"
            onClick={onLocaleToggle}
            aria-label={locale === 'zh' ? '切换为英文界面' : 'Switch to Chinese'}
            className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 py-1.5 text-xs font-medium text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] hover:border-[var(--border-strong)] transition-colors cursor-pointer"
          >
            {locale === 'zh' ? 'EN' : '中文'}
          </button>

          <button
            type="button"
            onClick={toggleColorScheme}
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] hover:border-[var(--border-strong)] transition-colors cursor-pointer"
          >
            <span className="theme-icon-dark items-center justify-center">
              <Moon className="h-4 w-4" aria-hidden="true" />
              <span className="sr-only">{locale === 'zh' ? '切换到深色主题' : 'Switch to dark theme'}</span>
            </span>
            <span className="theme-icon-light items-center justify-center">
              <Sun className="h-4 w-4" aria-hidden="true" />
              <span className="sr-only">{locale === 'zh' ? '切换到浅色主题' : 'Switch to light theme'}</span>
            </span>
          </button>

          <a
            href={REPO_URL}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="GitHub"
            className="hidden sm:inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] hover:border-[var(--border-strong)] transition-colors"
          >
            <Github className="h-4 w-4" aria-hidden="true" />
          </a>

          <button
            type="button"
            onClick={onOpenContribute}
            aria-label={locale === 'zh' ? '贡献词条' : 'Contribute'}
            className="inline-flex h-8 items-center gap-1.5 rounded-lg px-2 sm:px-3 text-xs font-medium text-white transition-opacity hover:opacity-90 cursor-pointer shrink-0"
            style={{ backgroundColor: 'var(--ink-primary)', color: 'var(--bg-canvas)' }}
          >
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            <span className="hidden sm:inline">{locale === 'zh' ? '贡献词条' : 'Contribute'}</span>
          </button>
        </div>
      </div>
    </header>
  );
}
