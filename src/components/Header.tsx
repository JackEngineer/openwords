import { Github, Moon, Plus, Search, Sun } from 'lucide-react';
import { BrandMark } from '@/components/BrandMark';
import { REPO_URL } from '@/data/catalog';
import { toggleColorScheme } from '@/lib/theme';

interface HeaderProps {
  locale: 'zh' | 'en';
  onLocaleToggle: () => void;
  onOpenContribute: () => void;
  onFocusSearch: () => void;
}

export function Header({
  locale,
  onLocaleToggle,
  onOpenContribute,
  onFocusSearch,
}: HeaderProps) {
  return (
    <header className="sticky top-0 z-30 border-b border-[var(--border-subtle)] bg-[color-mix(in_srgb,var(--bg-canvas)_86%,transparent)] backdrop-blur-xl shadow-[0_1px_0_0_var(--ring-highlight)_inset]">
      <div className="mx-auto flex h-14 max-w-[1440px] items-center justify-between gap-2 px-3 sm:gap-3 sm:px-6 lg:px-8">
        <div className="flex min-w-0 items-center gap-2.5">
          <button
            type="button"
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            className="group flex shrink-0 items-center gap-2.5 cursor-pointer"
          >
            <BrandMark className="h-7 w-7 shrink-0 transition-transform duration-200 group-hover:scale-105" />
            <span className="font-editorial text-base font-semibold tracking-tight text-[var(--ink-primary)] sm:text-[19px]">
              OpenWords
            </span>
          </button>
        </div>

        <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
          <button
            type="button"
            onClick={onFocusSearch}
            className="hidden md:inline-flex h-8 items-center gap-2 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 text-xs text-[var(--ink-muted)] shadow-[0_1px_0_0_var(--ring-highlight)_inset] hover:border-[var(--border-strong)] hover:text-[var(--ink-primary)] transition-colors cursor-pointer"
          >
            <Search className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{locale === 'zh' ? '搜索术语' : 'Search'}</span>
            <kbd className="rounded border border-[var(--border-subtle)] bg-[var(--bg-subtle)] px-1.5 py-0.5 font-code text-[10px] text-[var(--ink-secondary)]">
              ⌘K
            </kbd>
          </button>

          <button
            type="button"
            onClick={onLocaleToggle}
            aria-label={locale === 'zh' ? '切换为英文界面' : 'Switch to Chinese'}
            className="inline-flex h-8 items-center justify-center rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 font-code text-xs font-medium text-[var(--ink-secondary)] shadow-[0_1px_0_0_var(--ring-highlight)_inset] hover:text-[var(--ink-primary)] hover:border-[var(--border-strong)] transition-colors cursor-pointer"
          >
            {locale === 'zh' ? 'EN' : '中文'}
          </button>

          <button
            type="button"
            onClick={toggleColorScheme}
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--ink-secondary)] shadow-[0_1px_0_0_var(--ring-highlight)_inset] hover:text-[var(--ink-primary)] hover:border-[var(--border-strong)] transition-colors cursor-pointer"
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
            className="hidden sm:inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--ink-secondary)] shadow-[0_1px_0_0_var(--ring-highlight)_inset] hover:text-[var(--ink-primary)] hover:border-[var(--border-strong)] transition-colors"
          >
            <Github className="h-4 w-4" aria-hidden="true" />
          </a>

          <button
            type="button"
            onClick={onOpenContribute}
            aria-label={locale === 'zh' ? '贡献词条' : 'Contribute'}
            className="inline-flex h-8 shrink-0 items-center gap-1.5 rounded-lg px-2.5 sm:px-3.5 text-xs font-medium transition-all hover:opacity-90 active:scale-[0.98] cursor-pointer"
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
