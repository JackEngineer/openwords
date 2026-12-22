import { useEffect, useState, type RefObject } from 'react';

/**
 * 检测元素是否处于视口内且当前标签页可见。
 * 避免 184 张卡片在屏外同时播放动画造成掉帧。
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

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (entry) {
          setInView(entry.isIntersecting);
        }
      },
      { threshold, rootMargin: '80px 0px' },
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [ref, threshold]);

  useEffect(() => {
    if (typeof document === 'undefined') return;
    const handleVisibility = () => {
      setPageVisible(document.visibilityState === 'visible');
    };
    document.addEventListener('visibilitychange', handleVisibility);
    return () => document.removeEventListener('visibilitychange', handleVisibility);
  }, []);

  return inView && pageVisible;
}
