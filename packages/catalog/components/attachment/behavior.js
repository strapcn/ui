const attached = new WeakSet();

export function initializeAttachmentActions(root) {
  const selector = '[data-remove-attachment]';
  const buttons = [...(root.matches?.(selector) ? [root] : []), ...root.querySelectorAll(selector)];
  for (const button of buttons) {
    if (attached.has(button)) continue;
    attached.add(button);
    button.addEventListener('click', () => {
      const item = button.closest('.chat-attachment');
      if (!item) return;
      const group = item.parentElement;
      const next = item.nextElementSibling ?? item.previousElementSibling;
      item.remove();
      (next?.querySelector(selector) ?? group.closest('[tabindex]'))?.focus();
    });
  }
}
