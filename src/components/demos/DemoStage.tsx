import { useRef, useState, type ReactNode } from 'react';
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
}

interface DemoStageProps {
  mode: DemoMode;
  accent: string;
  label: string;
  caption?: string;
  interactiveHint?: string;
  locale: 'zh' | 'en';
  children: (props: DemoRenderProps) => ReactNode;
}

/**
 * 统一动画演示舞台。
 * - card 模式：轻盈预览，视口外自动暂停。
 * - detail 模式：提供显式播放/暂停（不设 aria-pressed）与重播按钮。
 */
export function DemoStage({
  mode,
  accent,
  label,
  caption,
  interactiveHint,
  locale,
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

  if (mode === 'card') {
    return (
      <div
        ref={stageRef}
        className={`stage-grid relative overflow-hidden rounded-t-xl border-b border-[var(--border-subtle)] ${
          playing ? 'ow-play' : ''
        }`}
        aria-label={label}
        style={{ height: 148 }}
      >
        {children({ mode, accent, playing, cycle, locale })}
      </div>
    );
  }

  return (
    <div
      ref={stageRef}
      className={`rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-stage)] overflow-hidden ${
        playing ? 'ow-play' : ''
      }`}
    >
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-2.5">
        <div className="flex items-center gap-2 min-w-0">
          <span
            className="inline-block h-2 w-2 shrink-0 rounded-full"
            style={{ backgroundColor: accent }}
            aria-hidden="true"
          />
          <span className="truncate text-xs font-medium text-[var(--ink-secondary)]">
            {caption ?? interactiveHint ?? (locale === 'zh' ? '交互演示' : 'Interactive demo')}
          </span>
        </div>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={handleTogglePlay}
            className="inline-flex items-center gap-1.5 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2.5 py-1 text-xs font-medium text-[var(--ink-primary)] hover:border-[var(--border-strong)] transition-colors cursor-pointer"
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
            className="inline-flex items-center gap-1 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2 py-1 text-xs font-medium text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] hover:border-[var(--border-strong)] transition-colors cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{locale === 'zh' ? '重播' : 'Replay'}</span>
          </button>
        </div>
      </div>

      <div className="stage-grid relative min-h-[260px] w-full flex items-center justify-center p-4 sm:p-6">
        {children({ mode, accent, playing, cycle, locale })}
      </div>
    </div>
  );
}
