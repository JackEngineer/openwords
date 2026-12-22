/**
 * 为不支持 HTMLDialogElement.closedBy 的浏览器（如部分 Safari 版本）提供外点轻关回退。
 * 遵循 Modern Web Guidance：检测 pointerdown + pointerup 均落在 dialog 矩形外才关闭，
 * 避免拖动选文本松手时误关弹窗。
 */
export function attachDialogLightDismissFallback(dialog: HTMLDialogElement): () => void {
  if ('closedBy' in HTMLDialogElement.prototype) {
    return () => {};
  }

  let pressedOutside = false;

  const isOutside = (event: PointerEvent): boolean => {
    const rect = dialog.getBoundingClientRect();
    return (
      event.clientX < rect.left ||
      event.clientX > rect.right ||
      event.clientY < rect.top ||
      event.clientY > rect.bottom
    );
  };

  const onDown = (event: PointerEvent) => {
    pressedOutside = isOutside(event);
  };

  const onUp = (event: PointerEvent) => {
    if (pressedOutside && isOutside(event) && dialog.open) {
      dialog.close();
    }
    pressedOutside = false;
  };

  dialog.addEventListener('pointerdown', onDown);
  dialog.addEventListener('pointerup', onUp);

  return () => {
    dialog.removeEventListener('pointerdown', onDown);
    dialog.removeEventListener('pointerup', onUp);
  };
}
