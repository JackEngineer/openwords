import { ArrowUpRight } from 'lucide-react';
import { DOMAINS, KINDS, ORIGIN_POST_URL, SOURCES, TERMS } from '@/data/catalog';

interface HeroProps {
  locale: 'zh' | 'en';
}

export function Hero({ locale }: HeroProps) {
  const customCount = TERMS.filter((t) => t.demo.engine === 'custom').length;

  return (
    <section className="mx-auto max-w-[1440px] px-4 pt-10 pb-6 sm:px-6 sm:pt-14 sm:pb-8 lg:px-8">
      <div className="max-w-3xl">
        <a
          href={ORIGIN_POST_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--ink-secondary)] hover:text-[var(--accent-brand)] transition-colors mb-4"
        >
          <span>{locale === 'zh' ? '灵感源于 @poteto' : 'Inspired by @poteto'}</span>
          <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
        </a>

        <h1 className="font-editorial text-3xl font-semibold tracking-tight text-[var(--ink-primary)] sm:text-5xl leading-[1.12]">
          “Learn new words. You can only ask for what you can imagine.”
        </h1>

        <p className="mt-4 max-w-2xl text-sm leading-relaxed text-[var(--ink-secondary)] sm:text-base">
          {locale === 'zh'
            ? '汇总社区高杠杆专业词汇，按领域与类型分类，每条均配通俗解释、可直接复制的 AI 提问示例与动态演示。开源共创，欢迎提交新词。'
            : 'A community-maintained visual lexicon of precise domain words. Every entry pairs a plain explanation, an AI prompt example, and a live interactive demo.'}
        </p>
      </div>

      <dl className="mt-7 flex flex-wrap gap-x-8 gap-y-3 border-t border-[var(--border-subtle)] pt-5 text-sm">
        <div className="flex items-baseline gap-2">
          <dt className="text-xs text-[var(--ink-muted)]">{locale === 'zh' ? '专业术语' : 'Terms'}</dt>
          <dd className="font-code text-lg font-semibold text-[var(--ink-primary)]">{TERMS.length}</dd>
        </div>
        <div className="flex items-baseline gap-2">
          <dt className="text-xs text-[var(--ink-muted)]">{locale === 'zh' ? '领域' : 'Domains'}</dt>
          <dd className="font-code text-lg font-semibold text-[var(--ink-primary)]">{DOMAINS.length}</dd>
        </div>
        <div className="flex items-baseline gap-2">
          <dt className="text-xs text-[var(--ink-muted)]">{locale === 'zh' ? '概念类型' : 'Types'}</dt>
          <dd className="font-code text-lg font-semibold text-[var(--ink-primary)]">{KINDS.length}</dd>
        </div>
        <div className="flex items-baseline gap-2">
          <dt className="text-xs text-[var(--ink-muted)]">{locale === 'zh' ? '专属实验室' : 'Interactive labs'}</dt>
          <dd className="font-code text-lg font-semibold text-[var(--ink-primary)]">{customCount}</dd>
        </div>
        <div className="flex items-baseline gap-2">
          <dt className="text-xs text-[var(--ink-muted)]">{locale === 'zh' ? '来源帖' : 'Sources'}</dt>
          <dd className="font-code text-lg font-semibold text-[var(--ink-primary)]">{SOURCES.length}</dd>
        </div>
      </dl>
    </section>
  );
}
