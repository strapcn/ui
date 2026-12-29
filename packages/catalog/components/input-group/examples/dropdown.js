document.getElementById('menu-copy-path').addEventListener('click', async () => {
  const field = document.getElementById('menu-path');
  const feedback = document.getElementById('menu-result');
  try {
    await navigator.clipboard.writeText(field.value);
    feedback.textContent = 'Copied.';
  } catch {
    field.focus();
    field.select();
    feedback.textContent = 'Copy the selected text.';
  }
});
const status = document.getElementById('menu-result');
document.getElementById('file-choices').addEventListener('click', (event) => {
  const item = event.target.closest('.menu-item');
  if (!item || item.id === 'menu-copy-path') return;
  const path = document.getElementById('menu-path').value;
  status.textContent = item.textContent === 'Settings' ? 'Settings preview for ' + path : 'Location preview: ' + path;
});
document.getElementById('scope-choices').addEventListener('click', (event) => {
  const item = event.target.closest('.menu-item');
  if (!item) return;
  document.getElementById('scope-menu').textContent = 'Search in ' + item.textContent;
  status.textContent = 'Search limited to ' + item.textContent;
});
