const root = document.querySelector('#button-group-composer');
const voice = root.querySelector('[aria-pressed]');
const input = root.querySelector('input');
voice.addEventListener('click', () => {
  const enabled = voice.getAttribute('aria-pressed') !== 'true';
  voice.setAttribute('aria-pressed', String(enabled));
  input.disabled = enabled;
  input.placeholder = enabled ? 'Record and send audio...' : 'Send a message...';
});
