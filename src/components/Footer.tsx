import { ORIGIN_POST_URL, REPO_URL } from '@/data/catalog';

interface FooterProps {
  locale: 'zh' | 'en';
}

export function Footer({ locale }: FooterProps) {
  return (
    <footer className="mt-16 border-t border-[var(--border-subtle)] bg-[var(--bg-surface)]">
      <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-4 px-4 py-7 text-xs text-[var(--ink-secondary)] sm:px-6 lg:px-8">
        <div className="space-y-1">
          <p className="font-editorial text-sm font-semibold text-[var(--ink-primary)]">
            OpenWords · MIT License
          </p>
          <p className="text-[var(--ink-muted)]">
            {locale === 'zh'
              ? '源自 @poteto 与社区共创讨论，欢迎通过 Pull Request 增补新词与动画演示。'
              : 'Inspired by @poteto and community contributors. PRs for new terms and demos are welcome.'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-5 font-medium">
          <a href={ORIGIN_POST_URL} target="_blank" rel="noopener noreferrer" className="hover:text-[var(--ink-primary)]">
            @poteto 原帖
          </a>
          <a href="./terms.json" target="_blank" rel="noopener noreferrer" className="hover:text-[var(--ink-primary)]">
            terms.json
          </a>
          <a href="./llms.txt" target="_blank" rel="noopener noreferrer" className="hover:text-[var(--ink-primary)]">
            llms.txt
          </a>
          <a href={REPO_URL} target="_blank" rel="noopener noreferrer" className="hover:text-[var(--ink-primary)]">
            GitHub
          </a>
        </div>
      </div>
    </footer>
  );
}
