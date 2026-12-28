import { type CSSProperties, useRef, useState, type ReactNode } from 'react';
import { Pause, Play, RotateCcw } from 'lucide-react';
import { useInViewport } from '@/hooks/useInViewport';
import { useReducedMotion } from '@/hooks/useReducedMotion';

export type DemoMode = 'card' | 'detail';

export interface DemoRenderProps {
  mode: DemoMode;
  accent: string;
  playing: boolean;
  cycle: number;
  locale: 'zh' | 'en';
  inView?: boolean;
}

interface DemoStageProps {
  mode: DemoMode;
  accent: string;
  label: string;
  caption?: string;
  interactiveHint?: string;
  locale: 'zh' | 'en';
  stageHeight?: number;
  children: (props: DemoRenderProps) => ReactNode;
}

/**
 * 统一精密光学标本动画舞台。
 * - card 模式：视口外自动暂停，注入领域微光漫射。
 * - detail 模式：提供显式播放/暂停（不设 aria-pressed）与重播控制栏。
 */
export function DemoStage({
  mode,
  accent,
  label,
  caption,
  interactiveHint,
  locale,
  stageHeight = 164,
  children,
}: DemoStageProps) {
  const stageRef = useRef<HTMLDivElement>(null);
  const inView = useInViewport(stageRef);
  const reducedMotion = useReducedMotion();

  const [manualPaused, setManualPaused] = useState(false);
  const [manualPlayOverride, setManualPlayOverride] = useState(false);
  const [cycle, setCycle] = useState(0);

  const effectivelyPaused = manualPaused || (reducedMotion && !manualPlayOverride);
  const playing = inView && !effectivelyPaused;

  const handleTogglePlay = () => {
    if (effectivelyPaused) {
      setManualPaused(false);
      setManualPlayOverride(true);
    } else {
      setManualPaused(true);
      setManualPlayOverride(false);
    }
  };

  const handleReplay = () => {
    setManualPaused(false);
    setManualPlayOverride(true);
    setCycle((c) => c + 1);
  };

  const stageStyle = {
    '--stage-accent': accent,
  } as CSSProperties;

  if (mode === 'card') {
    return (
      <div
        ref={stageRef}
        className={`stage-grid relative flex items-center justify-center overflow-hidden border-b border-[var(--border-subtle)] ${
          playing ? 'ow-play' : ''
        }`}
        aria-label={label}
        style={{ ...stageStyle, height: stageHeight }}
      >
        {children({ mode, accent, playing, cycle, locale, inView })}
      </div>
    );
  }

  return (
    <div
      ref={stageRef}
      style={stageStyle}
      className={`overflow-hidden rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-stage)] shadow-[0_1px_0_0_var(--ring-highlight)_inset] ${
        playing ? 'ow-play' : ''
      }`}
    >
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-2.5">
        <div className="flex min-w-0 items-center gap-2">
          <span
            className="inline-block h-2 w-2 shrink-0 rounded-full ring-2 ring-current/15"
            style={{ backgroundColor: accent, color: accent }}
            aria-hidden="true"
          />
          <span className="truncate text-xs font-medium text-[var(--ink-secondary)]">
            {caption ?? interactiveHint ?? (locale === 'zh' ? '交互演示台' : 'Interactive specimen')}
          </span>
        </div>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={handleTogglePlay}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2.5 py-1 text-xs font-medium text-[var(--ink-primary)] hover:border-[var(--border-strong)] transition-colors cursor-pointer"
          >
            {effectivelyPaused ? (
              <>
                <Play className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{locale === 'zh' ? '播放' : 'Play'}</span>
              </>
            ) : (
              <>
                <Pause className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{locale === 'zh' ? '暂停' : 'Pause'}</span>
              </>
            )}
          </button>
          <button
            type="button"
            onClick={handleReplay}
            aria-label={locale === 'zh' ? '重播演示' : 'Replay demo'}
            className="inline-flex items-center gap-1 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2.5 py-1 text-xs font-medium text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] hover:border-[var(--border-strong)] transition-colors cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{locale === 'zh' ? '重播' : 'Replay'}</span>
          </button>
        </div>
      </div>

      <div className="stage-grid relative flex min-h-[272px] w-full items-center justify-center p-5 sm:p-7">
        {children({ mode, accent, playing, cycle, locale, inView })}
      </div>
    </div>
  );
}
