// The scratchpad and native controls handle their own keyboard input.
export function ignoreGameKey(event: KeyboardEvent): boolean {
  if (event.defaultPrevented || event.repeat || event.altKey || event.metaKey || event.ctrlKey) return true;
  if (document.querySelector('.zpt-drawer')) return true;
  const target = event.target;
  if (!(target instanceof Element)) return false;
  if (target.closest('input, textarea, select, dialog, [contenteditable]')) return true;
  return (event.key === ' ' || event.key === 'Enter') && !!target.closest('button, a, summary, [role=button]');
}
