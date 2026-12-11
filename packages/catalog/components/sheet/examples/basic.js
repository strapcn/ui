document.getElementById('profile-sheet').addEventListener('show.bs.drawer', (event) => {
  const field = event.currentTarget.querySelector('input[autofocus]');
  field.setSelectionRange(field.value.length, field.value.length);
});
