document.getElementById('copy-path').addEventListener('click', async () => {
  const field = document.getElementById('project-path');
  const feedback = document.getElementById('path-feedback');
  try {
    await navigator.clipboard.writeText(field.value);
    feedback.textContent = 'Copied.';
  } catch {
    field.focus();
    field.select();
    feedback.textContent = 'Copy the selected text.';
  }
});
