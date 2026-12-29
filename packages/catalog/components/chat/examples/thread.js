const actions = document.getElementById('thread-actions');
const copy = actions.querySelector('[data-copy-reply]');
const feedback = actions.querySelectorAll('[aria-pressed]');
const status = actions.querySelector('[role="status"]');
copy.addEventListener('click', async () => {
  const reply = actions.closest('.chat-message').querySelector('.chat-bubble-content');
  try {
    await navigator.clipboard.writeText(reply.innerText);
    status.textContent = 'Copied.';
  } catch {
    status.textContent = 'Select the reply and copy it manually.';
  }
});
for (const button of feedback) {
  button.addEventListener('click', () => {
    const pressed = button.getAttribute('aria-pressed') !== 'true';
    for (const item of feedback) {
      const selected = item === button && pressed;
      item.setAttribute('aria-pressed', String(selected));
      item.classList.toggle('bg-1', selected);
    }
    status.textContent = pressed ? button.textContent + ' selected.' : 'Feedback cleared.';
  });
}
