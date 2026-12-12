const form = document.querySelector('#questionnaire-example');
form.addEventListener('submit', (event) => {
  if (event.defaultPrevented) return;
  event.preventDefault();
  const answers = new FormData(form);
  const updates = answers.getAll('updates');
  form.querySelector('output').textContent =
    'Plan: ' +
    answers.get('direction') +
    '; updates: ' +
    (updates.join(', ') || 'none') +
    '; start: ' +
    answers.get('start') +
    '.';
});
