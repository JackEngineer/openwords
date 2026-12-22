/**
 * 遵循 Modern Web Guidance 的双态明暗主题切换器：
 * - 无存储值时跟随系统偏好（meta content="light dark"）
 * - 切回当前系统偏好时删除 localStorage 项，而非写入固定值
 * - 监听 storage 事件实现多标签同步
 */
const STORAGE_KEY = 'color-scheme';

function getSystemScheme(): 'light' | 'dark' {
  if (typeof window === 'undefined' || !window.matchMedia) return 'light';
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

function getMetaElement(): HTMLMetaElement | null {
  return document.querySelector('meta[name="color-scheme"]');
}

export function getRenderedScheme(): 'light' | 'dark' {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored === 'light' || stored === 'dark') return stored;
  } catch {
    // 忽略被禁用的 localStorage
  }
  return getSystemScheme();
}

export function toggleColorScheme(): void {
  const current = getRenderedScheme();
  const target: 'light' | 'dark' = current === 'dark' ? 'light' : 'dark';
  const system = getSystemScheme();
  const meta = getMetaElement();

  if (target === system) {
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      // 忽略异常
    }
    if (meta) meta.content = 'light dark';
  } else {
    try {
      localStorage.setItem(STORAGE_KEY, target);
    } catch {
      // 忽略异常
    }
    if (meta) meta.content = target;
  }
}

export function subscribeColorSchemeStorage(): () => void {
  const onStorage = (event: StorageEvent) => {
    if (event.key !== STORAGE_KEY) return;
    const meta = getMetaElement();
    if (!meta) return;
    if (event.newValue === 'light' || event.newValue === 'dark') {
      meta.content = event.newValue;
    } else {
      meta.content = 'light dark';
    }
  };
  window.addEventListener('storage', onStorage);
  return () => window.removeEventListener('storage', onStorage);
}
