const form = document.getElementById('survey-navigation-state');
form.addEventListener('changed.strapcn.questionnaire', (event) => {
  form.querySelector('[data-current]').textContent = event.index ? 'Editing delivery' : 'Editing the source';
});
form.addEventListener('submit', (event) => {
  if (event.defaultPrevented) return;
  event.preventDefault();
  const values = new FormData(form);
  form.querySelector('output').textContent = 'Selected: ' + Array.from(values.values()).filter(Boolean).join(', ');
});
