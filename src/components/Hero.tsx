import { type CSSProperties, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  Pause,
  Play,
  Search,
  Shuffle,
} from 'lucide-react';
import { DOMAIN_MAP, DOMAINS, getTerms, KINDS } from '@/data/catalog';
import type { Term } from '@/schema/term';
import { TermDemo } from './demos/registry';

interface HeroProps {
  locale: 'zh' | 'en';
  onOpenTerm?: (term: Term) => void;
  onFocusSearch?: () => void;
}

/** 首屏精选活体标本词条（覆盖游戏、交互、视觉、渲染、AI 与音频） */
const SHOWCASE_SLUGS = [
  'coyote-time',
  'glassmorphism',
  'fresnel-effect',
  'swiss-grid',
  'safe-triangle',
  'context-rot',
  'audio-ducking',
] as const;

const ROTATE_INTERVAL_MS = 6000;

export function Hero({ locale, onOpenTerm, onFocusSearch }: HeroProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const terms = useMemo(() => getTerms(locale), [locale]);

  const customLabs = useMemo(
    () => terms.filter((t) => t.demo.engine === 'custom'),
    [terms],
  );

  const showcaseTerms = useMemo(() => {
    const bySlug = new Map(terms.map((t) => [t.slug, t]));
    const picked = SHOWCASE_SLUGS.map((slug) => bySlug.get(slug)).filter(
      (term): term is Term => Boolean(term),
    );
    return picked.length > 0 ? picked : customLabs.slice(0, 7);
  }, [terms, customLabs]);

  const [activeIdx, setActiveIdx] = useState(0);
  const [paused, setPaused] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [prefersReduced, setPrefersReduced] = useState(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return false;
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });

  // 订阅系统减弱动效偏好
  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onChange = (event: MediaQueryListEvent) => setPrefersReduced(event.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  const isRotating = !paused && !hovered && !prefersReduced && showcaseTerms.length > 1;

  useEffect(() => {
    if (!isRotating) return;
    const timer = window.setInterval(() => {
      setActiveIdx((prev) => (prev + 1) % showcaseTerms.length);
    }, ROTATE_INTERVAL_MS);
    return () => window.clearInterval(timer);
  }, [isRotating, showcaseTerms.length]);

  const activeTerm = showcaseTerms[activeIdx] ?? terms[0]!;
  const activeDomain = DOMAIN_MAP.get(activeTerm.domain);
  const activeAccent = activeDomain?.accent ?? '#C84B31';

  const handlePointerMove = useCallback((event: React.PointerEvent<HTMLElement>) => {
    const node = sectionRef.current;
    if (!node) return;
    const rect = node.getBoundingClientRect();
    const x = ((event.clientX - rect.left) / rect.width) * 100;
    const y = ((event.clientY - rect.top) / rect.height) * 100;
    node.style.setProperty('--hero-mx', `${x.toFixed(1)}%`);
    node.style.setProperty('--hero-my', `${y.toFixed(1)}%`);
  }, []);

  const handlePrev = useCallback(() => {
    setActiveIdx((prev) => (prev - 1 + showcaseTerms.length) % showcaseTerms.length);
  }, [showcaseTerms.length]);

  const handleNext = useCallback(() => {
    setActiveIdx((prev) => (prev + 1) % showcaseTerms.length);
  }, [showcaseTerms.length]);

  const handleRandomLab = useCallback(() => {
    if (customLabs.length === 0) return;
    const pool = customLabs.filter((t) => t.id !== activeTerm.id);
    const list = pool.length > 0 ? pool : customLabs;
    const picked = list[Math.floor(Math.random() * list.length)]!;
    onOpenTerm?.(picked);
  }, [activeTerm.id, customLabs, onOpenTerm]);

  const sectionStyle = {
    '--hero-accent': activeAccent,
  } as CSSProperties;

  return (
    <section
      ref={sectionRef}
      style={sectionStyle}
      onPointerMove={handlePointerMove}
      className="hero-surface relative overflow-x-clip border-b border-[var(--border-subtle)]"
    >
      {/* 背景装饰层：坐标网格 + 领域光晕 + 指针微光 */}
      <div className="hero-architectural-grid pointer-events-none absolute inset-0" aria-hidden="true" />
      <div className="hero-aura pointer-events-none absolute inset-0" aria-hidden="true" />
      <div className="hero-spotlight pointer-events-none absolute inset-0" aria-hidden="true" />

      <div className="relative mx-auto max-w-[1440px] px-4 py-10 sm:px-6 sm:py-14 lg:px-8 lg:py-16">
        <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12 lg:gap-10">
          {/* 左栏：编辑部海报级宣言、行动入口与指标 */}
          <div className="lg:col-span-7">
            {locale === 'zh' ? (
              <>
                <h1 className="font-editorial text-4xl font-semibold tracking-tight text-[var(--ink-primary)] sm:text-5xl xl:text-[3.4rem] leading-[1.16]">
                  「学点新词。你只能向世界索取你能
                  <span className="hero-accent-underline">想象</span>
                  出来的东西。」
                </h1>
                <p className="mt-3 font-editorial text-sm italic text-[var(--ink-muted)] sm:text-base">
                  “Learn new words. You can only ask for what you can imagine.”
                </p>
              </>
            ) : (
              <h1 className="font-editorial text-4xl font-semibold tracking-tight text-[var(--ink-primary)] sm:text-5xl xl:text-[3.6rem] leading-[1.08]">
                “Learn new words. You can only ask for what you can{' '}
                <span className="hero-accent-underline">imagine</span>.”
              </h1>
            )}

            <p className="mt-5 max-w-2xl text-sm leading-relaxed text-[var(--ink-secondary)] sm:text-base">
              {locale === 'zh'
                ? '汇集跨领域高杠杆专业词汇，按领域与类型分类，每条均配通俗解释、可直接复制的 AI 提问示例与动态演示。开源共创，欢迎提交新词。'
                : 'An open-source visual lexicon of precise domain words. Every entry pairs a plain explanation, a copy-ready AI prompt example, and a live interactive demo.'}
            </p>

            <div className="mt-7 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={handleRandomLab}
                className="inline-flex h-10 items-center gap-2 rounded-xl px-4 text-xs sm:text-sm font-medium text-white transition-all hover:opacity-92 cursor-pointer"
                style={{ backgroundColor: activeAccent }}
              >
                <Shuffle className="h-4 w-4" aria-hidden="true" />
                <span>{locale === 'zh' ? '随机探索实验室' : 'Explore a random lab'}</span>
              </button>

              {onFocusSearch && (
                <button
                  type="button"
                  onClick={onFocusSearch}
                  className="inline-flex h-10 items-center gap-2 rounded-xl border border-[var(--border-strong)] bg-[color-mix(in_srgb,var(--bg-surface)_86%,transparent)] px-4 text-xs sm:text-sm font-medium text-[var(--ink-primary)] backdrop-blur-sm transition-colors hover:bg-[var(--bg-surface)] cursor-pointer"
                >
                  <Search className="h-4 w-4 text-[var(--ink-muted)]" aria-hidden="true" />
                  <span>{locale === 'zh' ? '快速搜索' : 'Quick search'}</span>
                  <kbd className="rounded bg-[var(--bg-subtle)] px-1.5 py-0.5 font-code text-[10px] text-[var(--ink-muted)]">
                    ⌘K
                  </kbd>
                </button>
              )}
            </div>

            <dl className="mt-9 flex flex-wrap gap-x-8 gap-y-4 border-t border-[var(--border-subtle)] pt-5 text-sm">
              <div className="flex items-baseline gap-2">
                <dt className="text-xs text-[var(--ink-muted)]">{locale === 'zh' ? '专业术语' : 'Terms'}</dt>
                <dd className="font-code text-lg font-semibold text-[var(--ink-primary)]">{terms.length}</dd>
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
                <dd className="font-code text-lg font-semibold text-[var(--ink-primary)]">{customLabs.length}</dd>
              </div>
            </dl>
          </div>

          {/* 右栏：活体词条标本台（复用真实专属实验室） */}
          <div className="lg:col-span-5">
            <div
              onMouseEnter={() => setHovered(true)}
              onMouseLeave={() => setHovered(false)}
              onFocus={() => setHovered(true)}
              onBlur={(event) => {
                if (!event.currentTarget.contains(event.relatedTarget)) {
                  setHovered(false);
                }
              }}
              aria-label={locale === 'zh' ? '精选词条活体标本台' : 'Featured live term specimen'}
              className="hero-specimen-frame overflow-hidden rounded-2xl border border-[var(--border-strong)] bg-[color-mix(in_srgb,var(--bg-surface)_92%,transparent)] backdrop-blur-sm"
            >
              {/* 展台顶部编号与控制栏 */}
              <div className="flex items-center justify-between gap-2 border-b border-[var(--border-subtle)] px-4 py-2.5 text-xs">
                <div className="flex min-w-0 items-center gap-2">
                  <span
                    className="h-2 w-2 shrink-0 rounded-full"
                    style={{ backgroundColor: activeAccent }}
                    aria-hidden="true"
                  />
                  <span className="font-code text-[11px] font-medium text-[var(--ink-muted)]">
                    #{String(activeTerm.id).padStart(3, '0')}
                  </span>
                  <span className="truncate font-medium text-[var(--ink-secondary)]">
                    {locale === 'zh' ? activeDomain?.nameZh : activeDomain?.nameEn}
                  </span>
                </div>

                <div className="flex shrink-0 items-center gap-1">
                  <button
                    type="button"
                    onClick={handlePrev}
                    aria-label={locale === 'zh' ? '上一个标本' : 'Previous specimen'}
                    className="inline-flex h-6 w-6 items-center justify-center rounded-md border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[var(--ink-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--ink-primary)] cursor-pointer transition-colors"
                  >
                    <ChevronLeft className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setPaused((p) => !p)}
                    aria-label={
                      paused
                        ? locale === 'zh'
                          ? '继续自动切换'
                          : 'Resume showcase rotation'
                        : locale === 'zh'
                          ? '暂停自动切换'
                          : 'Pause showcase rotation'
                    }
                    className="inline-flex h-6 w-6 items-center justify-center rounded-md border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[var(--ink-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--ink-primary)] cursor-pointer transition-colors"
                  >
                    {paused ? (
                      <Play className="h-3 w-3" aria-hidden="true" />
                    ) : (
                      <Pause className="h-3 w-3" aria-hidden="true" />
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={handleNext}
                    aria-label={locale === 'zh' ? '下一个标本' : 'Next specimen'}
                    className="inline-flex h-6 w-6 items-center justify-center rounded-md border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[var(--ink-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--ink-primary)] cursor-pointer transition-colors"
                  >
                    <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>
              </div>

              {/* 细轮换进度条 */}
              <div className="h-0.5 w-full bg-[var(--border-subtle)]/50 overflow-hidden" aria-hidden="true">
                <div
                  key={`${activeTerm.id}-${isRotating ? 'run' : 'stop'}`}
                  className={`hero-progress-bar h-full w-full ${isRotating ? 'is-running' : ''}`}
                  style={{ backgroundColor: activeAccent }}
                />
              </div>

              {/* 真实动画舞台 */}
              <div key={activeTerm.id} className="hero-specimen-enter">
                <div
                  className="cursor-pointer border-b border-[var(--border-subtle)]"
                  onClick={() => onOpenTerm?.(activeTerm)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(event) => {
                    if (event.key === 'Enter' || event.key === ' ') {
                      event.preventDefault();
                      onOpenTerm?.(activeTerm);
                    }
                  }}
                >
                  <TermDemo term={activeTerm} accent={activeAccent} mode="card" locale={locale} />
                </div>

                {/* 展签信息（不用 heading 标签，避免与下方词库卡片 h2 重复冲突） */}
                <div className="p-4">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <div className="truncate font-editorial text-xl font-semibold text-[var(--ink-primary)] leading-snug">
                        {locale === 'zh' ? activeTerm.zh : activeTerm.en}
                      </div>
                      {locale === 'zh' && (
                        <div className="mt-0.5 text-xs font-medium text-[var(--ink-secondary)]">
                          {activeTerm.en}
                        </div>
                      )}
                    </div>

                    <button
                      type="button"
                      onClick={() => onOpenTerm?.(activeTerm)}
                      className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2.5 py-1.5 text-[11px] font-medium text-[var(--ink-primary)] hover:border-[var(--border-strong)] transition-colors cursor-pointer"
                    >
                      <span>{locale === 'zh' ? '打开完整实验室' : 'Open lab'}</span>
                      <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </div>

                  <p className="mt-2.5 text-xs leading-relaxed text-[var(--ink-secondary)] line-clamp-2">
                    {activeTerm.summary}
                  </p>
                </div>
              </div>

              {/* 标本快速切换条 */}
              <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar border-t border-[var(--border-subtle)] bg-[var(--bg-canvas)]/70 px-3 py-2">
                {showcaseTerms.map((term, idx) => {
                  const isActive = idx === activeIdx;
                  const dotAccent = DOMAIN_MAP.get(term.domain)?.accent ?? activeAccent;
                  return (
                    <button
                      key={term.id}
                      type="button"
                      onClick={() => setActiveIdx(idx)}
                      aria-label={
                        locale === 'zh'
                          ? `切换至标本 ${term.zh}`
                          : `Switch to specimen ${term.en}`
                      }
                      aria-current={isActive ? 'true' : undefined}
                      className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-2 py-1 text-[10.5px] font-medium transition-all cursor-pointer ${
                        isActive
                          ? 'bg-[var(--bg-surface)] text-[var(--ink-primary)] shadow-sm ring-1 ring-[var(--border-strong)]'
                          : 'text-[var(--ink-muted)] hover:bg-[var(--bg-subtle)] hover:text-[var(--ink-primary)]'
                      }`}
                    >
                      <span
                        className="h-1.5 w-1.5 rounded-full"
                        style={{ backgroundColor: dotAccent }}
                        aria-hidden="true"
                      />
                      {isActive && (
                        <span className="max-w-[110px] truncate">
                          {locale === 'zh' ? term.zh : term.en}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
