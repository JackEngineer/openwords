import { useEffect, useState } from 'react';

type TickListener = (now: number) => void;

/** 全站共享单例 rAF 时钟：无论视口内多少张卡片播放，最多只运行 1 条 rAF 循环 */
const tickListeners = new Set<TickListener>();
let sharedRafId: number | null = null;
let lastFrameEmit = -100;

function stopSharedClock() {
  if (sharedRafId !== null) {
    window.cancelAnimationFrame(sharedRafId);
    sharedRafId = null;
  }
  lastFrameEmit = -100;
}

function onSharedTick(now: number) {
  sharedRafId = null;
  if (tickListeners.size === 0) {
    lastFrameEmit = -100;
    return;
  }
  if (now - lastFrameEmit >= 42) {
    lastFrameEmit = now;
    for (const listener of tickListeners) {
      listener(now);
    }
  }
  if (tickListeners.size > 0) {
    sharedRafId = window.requestAnimationFrame(onSharedTick);
  }
}

function subscribeClock(listener: TickListener): () => void {
  tickListeners.add(listener);
  if (sharedRafId === null) {
    sharedRafId = window.requestAnimationFrame(onSharedTick);
  }
  return () => {
    tickListeners.delete(listener);
    if (tickListeners.size === 0) {
      stopSharedClock();
    }
  };
}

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
 * 连续归一化相位钩子 t ∈ [0, 1)：共用全站单例 requestAnimationFrame 时钟驱动。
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

    const start = performance.now();
    return subscribeClock((now) => {
      const elapsed = Math.max(0, now - start) % durationMs;
      setProgress(elapsed / durationMs);
    });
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
