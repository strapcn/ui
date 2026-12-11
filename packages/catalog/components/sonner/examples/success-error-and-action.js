const status = document.querySelector('[data-toast-action-status]');
for (const action of document.querySelectorAll('[data-toast-action]')) {
  action.addEventListener('click', () => {
    status.textContent = action.dataset.toastAction === 'Undo' ? 'Undo selected.' : 'Retry selected.';
  });
}
