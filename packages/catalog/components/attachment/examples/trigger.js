const example = document.querySelector('#attachment-trigger-example');
const trigger = example.querySelector('[data-bs-toggle="dialog"]');
const dialog = example.querySelector('dialog');
dialog.addEventListener('show.bs.dialog', () => trigger.setAttribute('aria-expanded', 'true'));
dialog.addEventListener('hide.bs.dialog', () => trigger.setAttribute('aria-expanded', 'false'));
const status = example.querySelector('[role="status"]');
example.querySelector('[data-copy-link]').addEventListener('click', async () => {
  const link = new URL(window.location.href);
  link.hash = example.id;
  try {
    await navigator.clipboard.writeText(link.href);
    status.textContent = 'Link copied.';
  } catch {
    status.textContent = 'Copy this link manually ' + link.href;
  }
});
