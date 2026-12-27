/**
 * Shared guard for global keyboard shortcuts.
 *
 * A focused button/link must keep its native Space/Enter activation; a
 * window-level shortcut handler that preventDefault()s those keys steals
 * keyboard operation from the control the user actually focused.
 */

interface ShortcutEventLike {
  key: string;
  code?: string;
  target: unknown;
}

interface TargetLike {
  tagName?: string;
  isContentEditable?: boolean;
  closest?: (selector: string) => unknown;
}

const TEXT_ENTRY_TAGS = new Set(['INPUT', 'TEXTAREA', 'SELECT']);
const ACTIVATABLE_SELECTOR = 'button, a[href], summary, [role="button"], [role="tab"], [role="radio"], [role="checkbox"], [role="switch"]';

export function isTextEntryTarget(target: unknown): boolean {
  const el = target as TargetLike | null;
  if (!el) return false;
  return Boolean(el.isContentEditable) || TEXT_ENTRY_TAGS.has(el.tagName ?? '');
}

export function isActivatableTarget(target: unknown): boolean {
  const el = target as TargetLike | null;
  if (!el) return false;
  if (el.tagName === 'BUTTON' || el.tagName === 'A' || el.tagName === 'SUMMARY') return true;
  return typeof el.closest === 'function' && el.closest(ACTIVATABLE_SELECTOR) !== null;
}

/**
 * True when a global shortcut must yield: typing in a field, or Space/Enter
 * on a focused activatable control (native activation wins).
 */
export function shouldIgnoreShortcut(event: ShortcutEventLike): boolean {
  if (isTextEntryTarget(event.target)) return true;
  const isActivationKey =
    event.key === 'Enter' || event.key === ' ' || event.code === 'Space';
  return isActivationKey && isActivatableTarget(event.target);
}
