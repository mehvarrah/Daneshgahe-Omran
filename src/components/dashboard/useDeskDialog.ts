import { useLayoutEffect, useRef } from 'react';

// The top layer contains keyboard focus even when the mobile navigation dock
// is visible. Close before unmounting so the browser restores the trigger.
export function useDeskDialog(open: boolean) {
  const ref = useRef<HTMLDialogElement>(null);
  useLayoutEffect(() => {
    const dialog = ref.current;
    if (!open || !dialog) return;
    const trigger = document.activeElement;
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    dialog.showModal();
    return () => {
      dialog.close();
      document.body.style.overflow = previous;
      // React can detach the dialog before the native restoration runs.
      queueMicrotask(() => {
        if (trigger instanceof HTMLElement && trigger.isConnected && !document.querySelector('dialog[open]')) {
          trigger.focus({ preventScroll: true });
        }
      });
    };
  }, [open]);
  return ref;
}
