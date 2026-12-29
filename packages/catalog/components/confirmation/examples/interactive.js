const root = document.getElementById('confirmation-turn');
const send = root.querySelector('[data-send]');
const thought = root.querySelector('details');
const reset = root.querySelector('[data-reset]');
const result = root.querySelector('[data-result]');
const request = root.querySelector('[data-request]');
const [deny, approve] = request.querySelectorAll('button');
let timer;
send.addEventListener('click', () => {
  send.hidden = true;
  reset.hidden = false;
  thought.hidden = false;
  thought.open = true;
  reset.focus();
  timer = setTimeout(() => {
    thought.open = false;
    request.hidden = false;
    if (document.activeElement === reset) deny.focus();
  }, 1450);
});
function choose(approved) {
  request.hidden = true;
  result.textContent = approved ? 'Approved.' : 'Denied.';
  reset.focus();
  timer = setTimeout(() => {
    result.textContent += approved ? ' The simulated operation finished.' : ' No changes were made.';
  }, 750);
}
deny.addEventListener('click', () => choose(false));
approve.addEventListener('click', () => choose(true));
reset.addEventListener('click', () => {
  clearTimeout(timer);
  reset.hidden = request.hidden = thought.hidden = true;
  result.textContent = '';
  send.hidden = false;
  send.focus();
});
