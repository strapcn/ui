const input = document.querySelector('#strength-phrase');
const status = document.querySelector('#strength-help');
input.addEventListener('input', () => {
  window.setTimeout(() => {
    if (!input.value) status.textContent = 'Type a made-up phrase.';
  }, 0);
});
