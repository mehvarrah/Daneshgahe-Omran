/** The iOS keyboard can pan the visual viewport without resizing the page. */
export function fitDialogToViewport(dialog: HTMLDialogElement) {
  const viewport = window.visualViewport;
  const fit = () => {
    dialog.style.height = (viewport?.height ?? window.innerHeight) + 'px';
    dialog.style.top = (viewport?.offsetTop ?? 0) + 'px';
  };
  fit();
  viewport?.addEventListener('resize', fit);
  viewport?.addEventListener('scroll', fit);
  return () => {
    viewport?.removeEventListener('resize', fit);
    viewport?.removeEventListener('scroll', fit);
  };
}
