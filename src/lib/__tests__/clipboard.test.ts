import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { copyTextToClipboard } from '../clipboard';

describe('copyTextToClipboard', () => {
  const originalClipboardDescriptor = Object.getOwnPropertyDescriptor(navigator, 'clipboard');
  const originalExecCommandDescriptor = Object.getOwnPropertyDescriptor(document, 'execCommand');

  const setNavigatorClipboard = (value: Clipboard | undefined) => {
    Object.defineProperty(navigator, 'clipboard', {
      configurable: true,
      writable: true,
      value,
    });
  };

  const setExecCommand = (fn: ((commandId: string) => boolean) | undefined) => {
    Object.defineProperty(document, 'execCommand', {
      configurable: true,
      writable: true,
      value: fn,
    });
  };

  beforeEach(() => {
    document.body.innerHTML = '';
  });

  afterEach(() => {
    if (originalClipboardDescriptor) {
      Object.defineProperty(navigator, 'clipboard', originalClipboardDescriptor);
    }
    if (originalExecCommandDescriptor) {
      Object.defineProperty(document, 'execCommand', originalExecCommandDescriptor);
    } else {
      delete (document as { execCommand?: unknown }).execCommand;
    }
    vi.restoreAllMocks();
  });

  it('优先调用 navigator.clipboard.writeText 并在成功时返回 true', async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    const execCommand = vi.fn().mockReturnValue(true);
    setNavigatorClipboard({ writeText } as unknown as Clipboard);
    setExecCommand(execCommand);

    const ok = await copyTextToClipboard('hello openwords');

    expect(ok).toBe(true);
    expect(writeText).toHaveBeenCalledWith('hello openwords');
    expect(execCommand).not.toHaveBeenCalled();
  });

  it('当 navigator.clipboard 为 undefined（局域网 HTTP）时自动降级 execCommand 并恢复焦点与清理节点', async () => {
    setNavigatorClipboard(undefined);

    const triggerBtn = document.createElement('button');
    triggerBtn.textContent = 'Copy';
    document.body.appendChild(triggerBtn);
    triggerBtn.focus();

    let capturedTextarea: HTMLTextAreaElement | null = null;
    const execCommand = vi.fn((command: string) => {
      expect(command).toBe('copy');
      capturedTextarea = document.querySelector('textarea');
      expect(capturedTextarea).not.toBeNull();
      expect(capturedTextarea?.value).toBe('LAN HTTP prompt');
      expect(capturedTextarea?.hasAttribute('readonly')).toBe(true);
      expect(capturedTextarea?.style.position).toBe('fixed');
      expect(capturedTextarea?.style.left).toBe('-9999px');
      expect(capturedTextarea?.style.opacity).toBe('0');
      expect(capturedTextarea?.parentElement).toBe(document.body);
      expect(document.activeElement).toBe(capturedTextarea);
      return true;
    });
    setExecCommand(execCommand);

    const ok = await copyTextToClipboard('LAN HTTP prompt');

    expect(ok).toBe(true);
    expect(execCommand).toHaveBeenCalledTimes(1);
    expect(document.querySelector('textarea')).toBeNull();
    expect(document.activeElement).toBe(triggerBtn);
  });

  it('当 navigator.clipboard.writeText 抛错时自动降级为 execCommand', async () => {
    const writeText = vi.fn().mockRejectedValue(new Error('NotAllowedError'));
    const execCommand = vi.fn().mockReturnValue(true);
    setNavigatorClipboard({ writeText } as unknown as Clipboard);
    setExecCommand(execCommand);

    const ok = await copyTextToClipboard('fallback text');

    expect(ok).toBe(true);
    expect(writeText).toHaveBeenCalledTimes(1);
    expect(execCommand).toHaveBeenCalledWith('copy');
  });

  it('在打开的原生 <dialog open> 内降级复制时将临时 textarea 挂到 dialog 内以兼容 Top Layer', async () => {
    setNavigatorClipboard(undefined);

    const dialog = document.createElement('dialog');
    dialog.setAttribute('open', '');
    const dialogBtn = document.createElement('button');
    dialogBtn.textContent = 'Dialog Copy';
    dialog.appendChild(dialogBtn);
    document.body.appendChild(dialog);
    dialogBtn.focus();

    let mountedParent: Element | null = null;
    const execCommand = vi.fn(() => {
      const ta = dialog.querySelector('textarea');
      mountedParent = ta?.parentElement ?? null;
      return ta !== null && ta.value === 'inside dialog';
    });
    setExecCommand(execCommand);

    const ok = await copyTextToClipboard('inside dialog');

    expect(ok).toBe(true);
    expect(mountedParent).toBe(dialog);
    expect(dialog.querySelector('textarea')).toBeNull();
    expect(document.activeElement).toBe(dialogBtn);
  });

  it('当两种复制通道均失败时返回 false 且清理临时节点', async () => {
    setNavigatorClipboard(undefined);
    const execCommand = vi.fn().mockReturnValue(false);
    setExecCommand(execCommand);

    const ok = await copyTextToClipboard('cannot copy');

    expect(ok).toBe(false);
    expect(execCommand).toHaveBeenCalledWith('copy');
    expect(document.querySelector('textarea')).toBeNull();
  });
});
