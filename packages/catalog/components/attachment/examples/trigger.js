const example = document.querySelector('#attachment-trigger-example');
const trigger = example.querySelector('[data-bs-toggle="dialog"]');
const dialog = example.querySelector('dialog');
dialog.addEventListener('show.bs.dialog', () => trigger.setAttribute('aria-expanded', 'true'));
dialog.addEventListener('hide.bs.dialog', () => trigger.setAttribute('aria-expanded', 'false'));
example.querySelector('[data-copy-link]').addEventListener('click', () => {
  navigator.clipboard?.writeText(window.location.href.split('#')[0] + '#trigger').catch(() => {});
});
