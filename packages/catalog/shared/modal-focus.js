const initialized = new WeakSet();
const focusableSelector =
  'a[href], area[href], button, input:not([type="hidden"]), select, textarea, summary, iframe, object, embed, ' +
  '[tabindex], [contenteditable]:not([contenteditable="false"]), audio[controls], video[controls]';

export function initializeModalFocus(root) {
  const document = root.nodeType === 9 ? root : root.ownerDocument;
  if (!document || initialized.has(document)) return;
  initialized.add(document);

  document.addEventListener('keydown', (event) => {
    if (event.key !== 'Tab' || event.defaultPrevented) return;
    const modal = event.target.closest?.('dialog:modal');
    if (
      !modal ||
      (!modal.matches('.dialog, .drawer, [class*=":drawer"]') &&
        !modal.closest(
          '[data-app-sidebar], [data-sidebar-block], [data-workspace-block], [data-special-block], [data-settings-preview]'
        ))
    )
      return;

    const candidates = [...modal.querySelectorAll(focusableSelector)].filter((element) => {
      const editable =
        element.isContentEditable && !element.hasAttribute('tabindex') && !element.parentElement?.isContentEditable;
      return (
        (element.tabIndex >= 0 || editable) &&
        !element.matches(':disabled') &&
        !element.closest('[hidden], [inert]') &&
        element.getClientRects().length > 0 &&
        document.defaultView.getComputedStyle(element).visibility !== 'hidden'
      );
    });
    const stops = candidates
      .filter((element) => {
        if (element.type !== 'radio' || !element.name) return true;
        const group = candidates.filter(
          (candidate) =>
            candidate.type === 'radio' && candidate.name === element.name && candidate.form === element.form
        );
        return element === (group.find((candidate) => candidate.checked) ?? group[0]);
      })
      .sort(
        (first, second) =>
          (first.tabIndex > 0 ? first.tabIndex : Infinity) - (second.tabIndex > 0 ? second.tabIndex : Infinity)
      );

    if (!stops.length) {
      event.preventDefault();
      modal.focus();
      return;
    }

    const active = document.activeElement;
    const current = stops.indexOf(active);
    if (current === -1 && active !== modal && modal.contains(active)) {
      const position = event.shiftKey
        ? document.defaultView.Node.DOCUMENT_POSITION_PRECEDING
        : document.defaultView.Node.DOCUMENT_POSITION_FOLLOWING;
      if (stops.some((element) => active.compareDocumentPosition(element) & position)) return;
    }
    if (event.shiftKey && current <= 0) {
      event.preventDefault();
      stops.at(-1).focus();
    } else if (!event.shiftKey && (current === -1 || current === stops.length - 1)) {
      event.preventDefault();
      stops[0].focus();
    }
  });
}
