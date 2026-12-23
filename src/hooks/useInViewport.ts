import { useEffect, useState, type RefObject } from 'react';

type InViewCallback = (inView: boolean) => void;

/** 全站共享单例 IntersectionObserver（按 threshold 复用，避免 299 张卡各自创建实例） */
const observerPools = new Map<
  number,
  { observer: IntersectionObserver; callbacks: Map<Element, InViewCallback> }
>();

function getSharedObserver(threshold: number) {
  let pool = observerPools.get(threshold);
  if (pool) return pool;

  const callbacks = new Map<Element, InViewCallback>();
  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        const cb = callbacks.get(entry.target);
        if (cb) cb(entry.isIntersecting);
      }
    },
    { threshold, rootMargin: '120px 0px' },
  );

  pool = { observer, callbacks };
  observerPools.set(threshold, pool);
  return pool;
}

/** 全站共享单例 visibilitychange 监听 */
const visibilityListeners = new Set<(visible: boolean) => void>();
let visibilityAttached = false;

function handleGlobalVisibility() {
  const visible = document.visibilityState === 'visible';
  for (const listener of visibilityListeners) {
    listener(visible);
  }
}

function subscribeVisibility(listener: (visible: boolean) => void): () => void {
  if (typeof document === 'undefined') return () => {};
  if (!visibilityAttached) {
    document.addEventListener('visibilitychange', handleGlobalVisibility);
    visibilityAttached = true;
  }
  visibilityListeners.add(listener);
  return () => {
    visibilityListeners.delete(listener);
    if (visibilityListeners.size === 0 && visibilityAttached) {
      document.removeEventListener('visibilitychange', handleGlobalVisibility);
      visibilityAttached = false;
    }
  };
}

/**
 * 检测元素是否处于视口内且当前标签页可见。
 * 使用全站单例 Observer 与事件监听，杜绝海量卡片滚动时的内存与回调风暴。
 */
export function useInViewport(ref: RefObject<HTMLElement | null>, threshold = 0.08): boolean {
  const [inView, setInView] = useState(
    () => typeof IntersectionObserver === 'undefined',
  );
  const [pageVisible, setPageVisible] = useState(
    () => (typeof document === 'undefined' ? true : document.visibilityState === 'visible'),
  );

  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;

    const pool = getSharedObserver(threshold);
    pool.callbacks.set(el, setInView);
    pool.observer.observe(el);

    return () => {
      pool.callbacks.delete(el);
      pool.observer.unobserve(el);
      if (pool.callbacks.size === 0) {
        pool.observer.disconnect();
        observerPools.delete(threshold);
      }
    };
  }, [ref, threshold]);

  useEffect(() => {
    return subscribeVisibility(setPageVisible);
  }, []);

  return inView && pageVisible;
}
