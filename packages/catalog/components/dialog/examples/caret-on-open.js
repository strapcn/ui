for (const panel of document.querySelectorAll('#collection-dialog, #custom-close-dialog')) {
  if (panel.hasAttribute('data-caret-on-open')) continue;
  panel.setAttribute('data-caret-on-open', '');
  panel.addEventListener('show.bs.dialog', () => {
    const field = panel.querySelector('input[autofocus]');
    field.setSelectionRange(field.value.length, field.value.length);
  });
}
