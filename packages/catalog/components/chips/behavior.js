import Chips from 'bootstrap/js/dist/chips.js';

const initialized = new WeakSet();

const chipValue = (chip) => {
  if (chip.dataset.bsChipValue) return chip.dataset.bsChipValue;
  const clone = chip.cloneNode(true);
  clone.querySelector('.chip-dismiss')?.remove();
  return clone.textContent?.trim() || '';
};

const syncLabels = (root) => {
  for (const chip of root.querySelectorAll('.chip')) {
    if (!chip.querySelector('.chip-text')) {
      const dismiss = chip.querySelector('.chip-dismiss');
      const textNodes = [...chip.childNodes].filter(
        (node) => node.nodeType === window.Node.TEXT_NODE && node.textContent.trim()
      );
      if (textNodes.length) {
        const text = document.createElement('span');
        text.className = 'chip-text';
        for (const node of textNodes) text.append(node);
        chip.insertBefore(text, dismiss || null);
      }
    }
    const dismiss = chip.querySelector('.chip-dismiss');
    const value = chipValue(chip);
    if (dismiss && value) dismiss.setAttribute('aria-label', `Remove ${value}`);
  }
};

/**
 * Keeps the generated chip dismiss names specific and makes the documented
 * single Backspace removal work before Bootstrap's chip-selection step.
 */
export function initializeChipsEnhancements(root = document) {
  const elements = [...(root.matches?.('[data-bs-chips]') ? [root] : []), ...root.querySelectorAll('[data-bs-chips]')];
  for (const element of elements) {
    if (initialized.has(element)) continue;
    initialized.add(element);
    const instance = Chips.getOrCreateInstance(element);
    const editor = element.querySelector('.form-ghost');
    const form = element.closest('form');
    if (form) form.addEventListener('reset', () => window.setTimeout(() => instance.clear(), 0));
    syncLabels(element);
    new window.MutationObserver(() => syncLabels(element)).observe(element, { childList: true, subtree: true });
    element.addEventListener(
      'keydown',
      (event) => {
        if (event.target !== editor || event.key !== 'Backspace') return;
        if (editor.value || event.metaKey || event.ctrlKey || event.altKey || event.shiftKey || event.isComposing)
          return;
        const chips = [...element.querySelectorAll('.chip')];
        if (!chips.length) return;
        event.preventDefault();
        event.stopImmediatePropagation();
        instance.remove(chips.at(-1));
        editor.focus({ preventScroll: true });
      },
      true
    );
  }
}
