import { useEffect, useState } from 'react';

/**
 * 离散节拍推进钩子：支持视口外自动冻结、重播立即归零，在静态暂停态停在黄金展示帧。
 */
export function useDemoStep(
  playing: boolean,
  cycle: number,
  steps: number,
  intervalMs = 1350,
  restStep = 0,
): number {
  const safeSteps = Math.max(1, steps);
  const [step, setStep] = useState(() => (playing ? 0 : Math.min(restStep, safeSteps - 1)));

  useEffect(() => {
    setStep(0);
  }, [cycle]);

  useEffect(() => {
    if (!playing) return;
    const id = window.setInterval(() => {
      setStep((prev) => (prev + 1) % safeSteps);
    }, intervalMs);
    return () => window.clearInterval(id);
  }, [playing, safeSteps, intervalMs]);

  return step % safeSteps;
}

/**
 * 连续归一化相位钩子 t ∈ [0, 1)：使用 requestAnimationFrame 提供丝滑插值。
 * 当 !playing 时零开销停止在 restProgress（默认 0.62 黄金关键帧）。
 */
export function useDemoProgress(
  playing: boolean,
  cycle: number,
  durationMs = 3200,
  restProgress = 0.62,
): number {
  const [progress, setProgress] = useState(() => (playing ? 0 : restProgress));

  useEffect(() => {
    if (!playing) {
      setProgress(restProgress);
      return;
    }

    let rafId = 0;
    const start = performance.now();
    let lastEmit = -100;

    const tick = (now: number) => {
      if (now - lastEmit >= 28) {
        lastEmit = now;
        const elapsed = (now - start) % durationMs;
        setProgress(elapsed / durationMs);
      }
      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [playing, cycle, durationMs, restProgress]);

  return progress;
}

/** 平滑缓动函数（Ease-in-out cubic） */
export function easeInOutCubic(t: number): number {
  const clamped = Math.max(0, Math.min(1, t));
  return clamped < 0.5
    ? 4 * clamped * clamped * clamped
    : 1 - Math.pow(-2 * clamped + 2, 3) / 2;
}

/** 往返呼吸波形 0 -> 1 -> 0 */
export function pingPong(t: number): number {
  const tri = t < 0.5 ? t * 2 : (1 - t) * 2;
  return easeInOutCubic(tri);
}
