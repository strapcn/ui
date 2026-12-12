for (const form of document.querySelectorAll('form')) {
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    let status = form.querySelector('[data-message-status]');
    if (!status) {
      status = document.createElement('p');
      status.className = 'form-text';
      status.dataset.messageStatus = '';
      status.setAttribute('role', 'status');
      form.append(status);
    }
    status.textContent = 'Demo only. No message was sent.';
  });
}
