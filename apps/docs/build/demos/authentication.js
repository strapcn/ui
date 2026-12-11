for (const form of document.querySelectorAll('[data-login-preview-form],[data-signup-preview-form]')) {
  const status = form.querySelector('.login-status');
  function announce(message) {
    if (status) {
      status.hidden = false;
      status.textContent = message;
    }
  }
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    announce('Demo only. No account information was sent.');
  });
  for (const provider of form.querySelectorAll('[data-login-provider],[data-signup-provider]')) {
    provider.addEventListener('click', () => announce('This provider is available in a connected application.'));
  }
}
