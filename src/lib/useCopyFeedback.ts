import { useCallback, useEffect, useRef, useState } from 'react';
import { copyTextToClipboard } from '@/lib/clipboard';

export type CopyStatus = 'idle' | 'copied' | 'failed';

export interface CopyFeedbackEvent {
  key: string;
  status: Exclude<CopyStatus, 'idle'>;
}

export interface UseCopyFeedbackOptions {
  /** 复制成功态持续时长（ms），默认 1600 */
  successDurationMs?: number;
  /** 复制失败态持续时长（ms），默认 2600 */
  failureDurationMs?: number;
}

export interface UseCopyFeedbackResult {
  /** 执行复制并自动管理状态与超时复位；返回是否复制成功 */
  copy: (text: string, key?: string) => Promise<boolean>;
  /** 查询指定 key 当前复制状态 */
  getStatus: (key?: string) => CopyStatus;
  /** 默认 key ('default') 的当前状态 */
  status: CopyStatus;
  /** 最近一次复制事件，便于统一渲染 role="status" 播报 */
  lastEvent: CopyFeedbackEvent | null;
  /** 清空指定 key 或全部复制状态与计时器 */
  reset: (key?: string) => void;
}

const DEFAULT_KEY = 'default';

/**
 * 统一剪贴板复制反馈 Hook：
 * 管理 idle / copied / failed 三态、并发防竞态、计时器清理与组件卸载防泄漏。
 */
export function useCopyFeedback(
  options: UseCopyFeedbackOptions = {},
): UseCopyFeedbackResult {
  const { successDurationMs = 1600, failureDurationMs = 2600 } = options;
  const [statuses, setStatuses] = useState<Record<string, CopyStatus>>({});
  const [lastEvent, setLastEvent] = useState<CopyFeedbackEvent | null>(null);
  const timersRef = useRef<Record<string, number>>({});
  const seqRef = useRef<Record<string, number>>({});
  const mountedRef = useRef(true);

  const clearTimer = useCallback((key: string) => {
    const prev = timersRef.current[key];
    if (prev !== undefined) {
      window.clearTimeout(prev);
      delete timersRef.current[key];
    }
  }, []);

  const clearAllTimers = useCallback(() => {
    for (const timerId of Object.values(timersRef.current)) {
      window.clearTimeout(timerId);
    }
    timersRef.current = {};
  }, []);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      clearAllTimers();
    };
  }, [clearAllTimers]);

  const reset = useCallback(
    (key?: string) => {
      if (key === undefined) {
        clearAllTimers();
        seqRef.current = {};
        setStatuses({});
        setLastEvent(null);
        return;
      }
      clearTimer(key);
      seqRef.current[key] = (seqRef.current[key] ?? 0) + 1;
      setStatuses((prev) => {
        if (!(key in prev)) return prev;
        const next = { ...prev };
        delete next[key];
        return next;
      });
      setLastEvent((prev) => (prev?.key === key ? null : prev));
    },
    [clearAllTimers, clearTimer],
  );

  const copy = useCallback(
    async (text: string, key = DEFAULT_KEY): Promise<boolean> => {
      clearTimer(key);
      const seq = (seqRef.current[key] ?? 0) + 1;
      seqRef.current[key] = seq;

      const ok = await copyTextToClipboard(text);
      if (!mountedRef.current || seqRef.current[key] !== seq) {
        return ok;
      }

      const nextStatus: Exclude<CopyStatus, 'idle'> = ok ? 'copied' : 'failed';
      setStatuses((prev) => ({ ...prev, [key]: nextStatus }));
      setLastEvent({ key, status: nextStatus });

      const duration = ok ? successDurationMs : failureDurationMs;
      timersRef.current[key] = window.setTimeout(() => {
        delete timersRef.current[key];
        if (!mountedRef.current || seqRef.current[key] !== seq) return;
        setStatuses((prev) => {
          if (!(key in prev)) return prev;
          const next = { ...prev };
          delete next[key];
          return next;
        });
        setLastEvent((prev) => (prev?.key === key ? null : prev));
      }, duration);

      return ok;
    },
    [clearTimer, failureDurationMs, successDurationMs],
  );

  const getStatus = useCallback(
    (key = DEFAULT_KEY): CopyStatus => statuses[key] ?? 'idle',
    [statuses],
  );

  return {
    copy,
    getStatus,
    status: statuses[DEFAULT_KEY] ?? 'idle',
    lastEvent,
    reset,
  };
}
