const exchange = document.getElementById('markdown-exchange');
const status = exchange.querySelector('output');
const edit = exchange.querySelector('[data-edit-message]');
const prompt = exchange.querySelector('.chat-bubble-content');
const feedback = exchange.querySelectorAll('[aria-pressed]');
const retry = exchange.querySelector('[data-retry]');
for (const button of exchange.querySelectorAll('[data-copy-message]')) {
  button.addEventListener('click', async () => {
    const bubble = button.closest('.chat-message').querySelector('.chat-bubble-content');
    try {
      await navigator.clipboard.writeText(bubble.querySelector('textarea')?.value ?? bubble.innerText);
      status.textContent = 'Copied.';
    } catch {
      status.textContent = 'Copy unavailable. Select the message to copy it.';
    }
  });
}
for (const choice of feedback) {
  choice.addEventListener('click', () => {
    const selected = choice.getAttribute('aria-pressed') === 'false';
    for (const item of feedback) item.setAttribute('aria-pressed', String(selected && item === choice));
    status.textContent = selected ? choice.getAttribute('aria-label') + ' selected.' : 'Feedback cleared.';
  });
}
function finish(value) {
  prompt.textContent = value;
  edit.title = 'Edit message';
  edit.setAttribute('aria-label', edit.title);
  edit.focus();
}
edit.addEventListener('click', () => {
  const current = prompt.querySelector('textarea');
  if (current) {
    if (current.value.trim()) finish(current.value);
    else current.focus();
    return;
  }
  const editor = document.createElement('textarea');
  editor.className = 'form-control';
  editor.setAttribute('aria-label', 'Edit prompt');
  editor.defaultValue = prompt.textContent.trim();
  editor.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') finish(editor.defaultValue);
  });
  prompt.replaceChildren(editor);
  edit.title = 'Save message';
  edit.setAttribute('aria-label', edit.title);
  editor.focus();
});
retry.addEventListener('click', () => {
  const bubble = retry.closest('.chat-message').querySelector('.chat-bubble');
  if (bubble.hidden) return;
  bubble.hidden = true;
  retry.setAttribute('aria-disabled', 'true');
  status.textContent = 'Replaying the sample reply…';
  setTimeout(() => {
    bubble.hidden = false;
    retry.removeAttribute('aria-disabled');
    status.textContent = '';
    for (const item of feedback) item.setAttribute('aria-pressed', 'false');
  }, 650);
});
