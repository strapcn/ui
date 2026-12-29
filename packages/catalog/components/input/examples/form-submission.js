const form = document.getElementById('form-form-control');
const status = form.querySelector('[role=status]');
let pendingReset;
form.addEventListener('submit', (event) => {
  clearTimeout(pendingReset);
  event.preventDefault();
  status.textContent = 'Preview complete. No information was sent.';
  status.hidden = false;
});
form.addEventListener('reset', (event) => {
  clearTimeout(pendingReset);
  pendingReset = setTimeout(() => {
    if (!event.defaultPrevented) status.hidden = true;
  }, 0);
});
