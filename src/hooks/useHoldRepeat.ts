import { useLayoutEffect, useState, type MouseEvent, type PointerEvent } from 'react';

export function createHoldRepeat(action: () => void, disabled: boolean) {
  let timer: ReturnType<typeof setTimeout> | undefined;
  let pointer: number | undefined;

  function stop() {
    if (pointer === undefined) return;
    pointer = undefined;
    clearTimeout(timer);
    window.removeEventListener('blur', stop);
    document.removeEventListener('visibilitychange', stop);
  }

  function fire(delay: number) {
    timer = setTimeout(() => fire(110), delay);
    action();
  }

  function release(event: PointerEvent<HTMLButtonElement>) {
    if (event.pointerId === pointer) stop();
  }

  return {
    update(nextAction: () => void, nextDisabled: boolean) {
      action = nextAction;
      disabled = nextDisabled;
      if (disabled) stop();
    },
    stop,
    handlers: {
      onPointerDown(event: PointerEvent<HTMLButtonElement>) {
        if (disabled || pointer !== undefined || !event.isPrimary || event.button !== 0) return;
        pointer = event.pointerId;
        const button = event.currentTarget;
        if (button.hasPointerCapture(pointer)) button.releasePointerCapture(pointer);
        window.addEventListener('blur', stop);
        document.addEventListener('visibilitychange', stop);
        fire(360);
      },
      onPointerUp: release,
      onPointerLeave: release,
      onPointerCancel: release,
      onClick(event: MouseEvent<HTMLButtonElement>) {
        if (!disabled && event.detail === 0) action();
      },
      onContextMenu: (event: MouseEvent<HTMLButtonElement>) => event.preventDefault(),
    },
  };
}

export function useHoldRepeat(action: () => void, disabled: boolean) {
  const [repeat] = useState(() => createHoldRepeat(action, disabled));
  useLayoutEffect(() => repeat.update(action, disabled), [repeat, action, disabled]);
  useLayoutEffect(() => repeat.stop, [repeat]);
  return repeat.handlers;
}
