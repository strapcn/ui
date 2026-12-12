const input = document.querySelector('#group-button');
const button = document.querySelector('[data-copy-invite]');
const status = document.querySelector('#group-button-status');
button.addEventListener('click', async () => {
  try {
    await navigator.clipboard.writeText(input.value);
    status.textContent = 'Invite code copied.';
  } catch {
    status.textContent = 'Clipboard unavailable; select the code to copy it.';
  }
});
