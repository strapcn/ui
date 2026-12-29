const actions = document.getElementById('message-actions');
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

const edit = document.getElementById('edit-message');
const prompt = edit.closest('.chat-message').querySelector('.chat-bubble-content');
edit.addEventListener('click', () => {
  const field = prompt.querySelector('textarea');
  if (field) {
    if (!field.reportValidity()) return;
    prompt.textContent = field.value;
    edit.textContent = 'Edit';
    return;
  }
  const editor = document.createElement('textarea');
  editor.className = 'form-control';
  editor.setAttribute('aria-label', 'Edit message');
  editor.required = true;
  editor.value = prompt.textContent.trim();
  editor.addEventListener('keydown', (event) => {
    if (event.key !== 'Escape') return;
    prompt.textContent = editor.defaultValue;
    edit.textContent = 'Edit';
    edit.focus();
  });
  editor.defaultValue = editor.value;
  prompt.replaceChildren(editor);
  edit.textContent = 'Save';
  editor.focus();
});
