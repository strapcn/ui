const status = document.getElementById('terms-status');
status
  .closest('article')
  .querySelectorAll('[data-decision]')
  .forEach((button) => {
    button.addEventListener('click', () => {
      status.hidden = false;
      status.textContent = 'Terms ' + button.dataset.decision + '.';
    });
  });
