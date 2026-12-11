document.getElementById('profile-sheet').addEventListener('shown.bs.drawer', (event) => {
  const field = event.currentTarget.querySelector('input[autofocus]');
  if (document.activeElement === field) field.select();
});
