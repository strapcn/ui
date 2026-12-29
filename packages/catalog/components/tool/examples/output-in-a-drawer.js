const root = document.getElementById('tool-run');
const form = root.querySelector('form');
const status = root.querySelector('output');
const result = root.querySelector('.strapcn-trace');
const send = form.querySelector('[type=submit]');
let timer;
result.hidden = true;
form.addEventListener('submit', (event) => {
  event.preventDefault();
  if (send.disabled) return;
  result.hidden = true;
  send.disabled = true;
  status.textContent = 'Reading the sample test output…';
  timer = setTimeout(() => {
    result.hidden = false;
    send.disabled = false;
    status.textContent = 'Sample complete. All tests passed.';
  }, 900);
});
form.addEventListener('reset', () => {
  clearTimeout(timer);
  send.disabled = false;
  status.textContent = '';
  result.hidden = true;
  form.querySelector('input').focus();
});
