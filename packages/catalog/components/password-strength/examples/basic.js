const input = document.querySelector('#strength-phrase');
const status = document.querySelector('#strength-help');
const meter = strapcn.Strength.getOrCreateInstance('#strength-meter');
function showHint() {
  if (!input.value) status.textContent = 'Type a made-up phrase.';
}
input.addEventListener('input', showHint);
document.addEventListener(
  'reset',
  (event) => {
    if (event.target !== input.form) return;
    setTimeout(() => {
      if (event.defaultPrevented) return;
      meter.evaluate();
      showHint();
    }, 0);
  },
  { capture: true }
);
