for (const panel of document.querySelectorAll('#collection-dialog, #custom-close-dialog')) {
  if (panel.hasAttribute('data-select-on-open')) continue;
  panel.setAttribute('data-select-on-open', '');
  panel.addEventListener('shown.bs.dialog', () => {
    const field = panel.querySelector('input[autofocus]');
    if (document.activeElement === field) field.select();
  });
}
