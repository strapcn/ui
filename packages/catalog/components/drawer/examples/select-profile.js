document.getElementById('responsive-editor').addEventListener('shown.bs.dialog', (event) => {
  const field = event.currentTarget.querySelector('input[autofocus]');
  if (document.activeElement === field) field.select();
});
