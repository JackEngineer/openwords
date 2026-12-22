import { ArrowUpRight, Filter } from 'lucide-react';
import { SOURCES } from '@/data/catalog';
import { formatCompactNumber } from '@/lib/filterTerms';

interface SourcesViewProps {
  locale: 'zh' | 'en';
  onFilterByAuthor: (author: string) => void;
}

export function SourcesView({ locale, onFilterByAuthor }: SourcesViewProps) {
  return (
    <section className="mx-auto max-w-[1440px] px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-6 max-w-2xl">
        <h2 className="font-editorial text-2xl font-semibold text-[var(--ink-primary)]">
          {locale === 'zh' ? '社区来源帖汇总' : 'Community source posts'}
        </h2>
        <p className="mt-1.5 text-sm text-[var(--ink-secondary)]">
          {locale === 'zh'
            ? '收录 @poteto 起源原帖与 21 篇衍生拆解贴，点击作者可回到词库筛选对应术语。'
            : 'All 22 community posts starting from @poteto’s original thread.'}
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
        {SOURCES.map((post) => (
          <article
            key={post.id}
            className="flex flex-col rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 transition-colors hover:border-[var(--border-strong)]"
          >
            <div className="flex items-center justify-between gap-2 text-xs">
              <span className="font-code font-semibold text-[var(--ink-primary)]">{post.author}</span>
              <span className="font-code text-[11px] text-[var(--ink-muted)]">
                {post.publishedAt.slice(0, 10)}
              </span>
            </div>

            <h3 className="mt-2 text-sm font-semibold text-[var(--ink-primary)]">{post.topic}</h3>
            <p className="mt-1.5 flex-1 text-xs leading-relaxed text-[var(--ink-secondary)]">
              {post.summary}
            </p>

            <div className="mt-4 flex items-center justify-between gap-2 border-t border-[var(--border-subtle)] pt-3 text-[11px] text-[var(--ink-muted)]">
              <div className="flex items-center gap-3 font-code">
                <span>{post.termCount} {locale === 'zh' ? '词' : 'words'}</span>
                <span>♥ {formatCompactNumber(post.likes, locale)}</span>
                <span>{formatCompactNumber(post.views, locale)}</span>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => onFilterByAuthor(post.author)}
                  className="inline-flex items-center gap-1 rounded border border-[var(--border-subtle)] px-2 py-0.5 text-[11px] font-medium text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] hover:border-[var(--border-strong)] cursor-pointer"
                >
                  <Filter className="h-3 w-3" aria-hidden="true" />
                  <span>{locale === 'zh' ? '看词条' : 'Terms'}</span>
                </button>
                <a
                  href={post.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`${post.author} 原帖`}
                  className="inline-flex h-6 w-6 items-center justify-center rounded border border-[var(--border-subtle)] text-[var(--ink-secondary)] hover:text-[var(--accent-brand)] hover:border-[var(--border-strong)]"
                >
                  <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              </div>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
