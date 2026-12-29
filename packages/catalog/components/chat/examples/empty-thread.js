const message = document.getElementById('chat-empty-message');
const form = message.form;
const file = form.elements.context;
const status = form.querySelector('output');
form.querySelector('[aria-label="Add context"]').addEventListener('click', () => file.click());
file.addEventListener('change', () => {
  status.textContent = file.files[0]?.name || '';
});
form.addEventListener('reset', (event) =>
  setTimeout(() => {
    if (!event.defaultPrevented) {
      status.textContent = '';
      message.focus();
    }
  }, 0)
);
