/**
 * 复制文本到系统剪贴板。
 * 优先调用异步 Clipboard API；在非安全上下文（如局域网 HTTP）或权限受限时，
 * 自动降级为临时 <textarea> + document.execCommand('copy')，并兼容原生 <dialog> Top Layer。
 */
export async function copyTextToClipboard(text: string): Promise<boolean> {
  if (
    typeof navigator !== 'undefined' &&
    typeof navigator.clipboard?.writeText === 'function'
  ) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      // Clipboard API 不可用或被浏览器拒绝，降级到 execCommand
    }
  }

  if (typeof document === 'undefined' || !document.body) {
    return false;
  }

  const activeElement =
    document.activeElement instanceof HTMLElement ? document.activeElement : null;
  const openDialog =
    document.activeElement?.closest('dialog[open]') ??
    document.querySelector('dialog[open]');
  const container = openDialog ?? document.body;

  const textarea = document.createElement('textarea');
  textarea.value = text;
  textarea.setAttribute('readonly', '');
  textarea.setAttribute('aria-hidden', 'true');
  textarea.tabIndex = -1;
  textarea.style.position = 'fixed';
  textarea.style.top = '0';
  textarea.style.left = '-9999px';
  textarea.style.opacity = '0';
  textarea.style.pointerEvents = 'none';

  container.appendChild(textarea);

  try {
    textarea.focus({ preventScroll: true });
    textarea.select();
    textarea.setSelectionRange(0, text.length);
    return typeof document.execCommand === 'function' && document.execCommand('copy');
  } catch {
    return false;
  } finally {
    textarea.remove();
    if (activeElement && activeElement.isConnected) {
      try {
        activeElement.focus({ preventScroll: true });
      } catch {
        // 忽略无法恢复焦点的元素
      }
    }
  }
}
