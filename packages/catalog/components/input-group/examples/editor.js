document.getElementById('copy-script').addEventListener('click', async () => {
  const field = document.getElementById('script-text');
  const feedback = document.getElementById('editor-status');
  try {
    await navigator.clipboard.writeText(field.value);
    feedback.textContent = 'Copied.';
  } catch {
    field.focus();
    field.select();
    feedback.textContent = 'Copy the selected text.';
  }
});
const editor = document.getElementById('script-text');
const feedback = document.getElementById('editor-status');
const position = document.querySelector('output[for="script-text"]');
function sync() {
  const lines = editor.value.slice(0, editor.selectionStart).split('\n');
  position.value = 'Ln ' + lines.length + ', Col ' + (lines.at(-1).length + 1);
}
for (const type of ['input', 'selectionchange', 'click', 'keyup']) editor.addEventListener(type, sync);
document.getElementById('clear-script').addEventListener('click', () => {
  editor.value = '';
  feedback.textContent = '';
  editor.focus();
  sync();
});
document.getElementById('run-script').addEventListener('click', () => {
  feedback.textContent = 'Preview only. Connect a sandboxed runner to execute scripts.';
});
