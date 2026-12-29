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

const star = document.getElementById('url-star');
star.addEventListener('click', () => {
  const selected = star.getAttribute('aria-pressed') === 'true';
  star.setAttribute('aria-pressed', String(!selected));
  star.textContent = selected ? '☆' : '★';
});
const info = document.getElementById('url-info');
info.addEventListener('click', () =>
  strapcn.Dialog.getOrCreateInstance(document.getElementById('url-help')).show(info)
);
const query = document.getElementById('group-query');
function find() {
  status.textContent = query.value.trim() ? 'Search preview: ' + query.value : 'Enter a search term.';
}
document.getElementById('group-find').addEventListener('click', find);
query.addEventListener('keydown', (event) => {
  if (event.key === 'Enter') {
    event.preventDefault();
    find();
  }
});
