import { useRef, type MouseEvent } from 'react';

/** Keep the caret and soft keyboard while tapping a search helper. A keyboard
 * user can still Tab into each button, and touch scrolling remains native. */
export function useSearchField() {
  const input = useRef<HTMLInputElement>(null);

  function keepCaret(event: MouseEvent<HTMLButtonElement>) {
    if (event.button === 0 && document.activeElement === input.current) event.preventDefault();
  }

  function focusInput() {
    input.current?.focus({ preventScroll: true });
  }

  return { input, keepCaret, focusInput };
}
