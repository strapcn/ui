const form = document.getElementById('survey-multiple-selection');

form.addEventListener('submit', (event) => {
  if (event.defaultPrevented) return;
  event.preventDefault();
  const values = new FormData(form);
  form.querySelector('output').textContent = 'Selected: ' + values.getAll('context').join(', ');
});
