import Toast from 'bootstrap/js/dist/toast.js';

const attached = new WeakSet();
const returnFocus = new WeakMap();

export function initializeToastTriggers(root) {
  const selector = '[data-show-toast]';
  const triggers = [...(root.matches?.(selector) ? [root] : []), ...root.querySelectorAll(selector)];
  for (const trigger of triggers) {
    if (attached.has(trigger)) continue;
    attached.add(trigger);
    trigger.addEventListener('click', () => {
      const id = trigger.dataset.showToast;
      const toast = id.startsWith('#') && trigger.getRootNode().getElementById?.(id.slice(1));
      if (!toast?.classList?.contains('toast')) return;
      if (!returnFocus.has(toast)) {
        toast.addEventListener('hidden.bs.toast', () => {
          if (document.activeElement === document.body || toast.contains(document.activeElement))
            returnFocus.get(toast)?.focus();
        });
      }
      returnFocus.set(toast, trigger);
      Toast.getOrCreateInstance(toast).show();
    });
  }
}
