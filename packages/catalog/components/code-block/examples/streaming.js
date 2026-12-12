const replay = document.getElementById('replay-output');
const output = document.querySelector('#code-stream code');
replay.addEventListener('click', () => {
  replay.disabled = true;
  output.textContent = 'Starting build';
  const lines = ['Loading assets', 'Checking links', 'Build complete'];
  const timer = setInterval(() => {
    output.append('\n' + lines.shift());
    if (!lines.length) {
      clearInterval(timer);
      replay.disabled = false;
    }
  }, 500);
});
