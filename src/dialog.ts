// Older embedded browsers may expose <dialog> without showModal().
export function openDialog(el: HTMLDialogElement, dismiss: () => void) {
  if (typeof el.showModal === 'function') {
    if (!el.open) el.showModal();
    return;
  }
  const previous = document.activeElement;
  const backdrop = document.createElement('div');
  backdrop.className = 'pb-dialog-shade';
  backdrop.addEventListener('click', dismiss);
  el.before(backdrop);
  el.setAttribute('open', '');
  el.setAttribute('role', 'dialog');
  el.setAttribute('aria-modal', 'true');
  const controls = () =>
    Array.from(
      el.querySelectorAll<HTMLElement>(
        'a[href],button:not(:disabled),input:not(:disabled),select:not(:disabled),textarea:not(:disabled)'
      )
    ).filter((item) => item.getClientRects().length);
  controls()[0]?.focus();
  const key = (event: KeyboardEvent) => {
    if (event.key === 'Escape') {
      event.preventDefault();
      event.stopPropagation();
      dismiss();
    } else if (event.key === 'Tab') {
      const list = controls();
      const first = list[0],
        last = list[list.length - 1];
      if (
        !el.contains(document.activeElement) ||
        document.activeElement === (event.shiftKey ? first : last)
      ) {
        event.preventDefault();
        (event.shiftKey ? last : first)?.focus();
      }
    }
  };
  document.addEventListener('keydown', key, true);
  return () => {
    document.removeEventListener('keydown', key, true);
    backdrop.remove();
    for (const name of ['open', 'role', 'aria-modal']) el.removeAttribute(name);
    if (previous instanceof HTMLElement && previous.isConnected) previous.focus();
  };
}
