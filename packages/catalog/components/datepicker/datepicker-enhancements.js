const initialized = new WeakSet();

/** Marks datepicker triggers whose display still shows the initial prompt. */
export function initializeDatepickerEnhancements(root = document) {
  const elements = [
    ...(root.matches?.('[data-bs-toggle="datepicker"]') ? [root] : []),
    ...root.querySelectorAll('[data-bs-toggle="datepicker"]')
  ];
  for (const trigger of elements) {
    if (initialized.has(trigger)) continue;
    const display = trigger.querySelector('[data-bs-datepicker-display]');
    if (!display) continue;
    initialized.add(trigger);
    const instance = window.strapcn?.Datepicker?.getInstance(trigger);
    const placeholder = (instance && instance._displayPlaceholder) || display.textContent.trim();
    const sync = () => trigger.toggleAttribute('data-empty', display.textContent.trim() === placeholder);
    sync();
    new window.MutationObserver(sync).observe(display, { childList: true, characterData: true, subtree: true });
    trigger.addEventListener('change.bs.datepicker', sync);
  }
}
