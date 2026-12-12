const form = document.getElementById('survey-custom-progress');
form.addEventListener('changed.strapcn.questionnaire', (event) => {
  form.querySelector('progress').value = event.index + 1;
});
form.addEventListener('submit', (event) => {
  if (event.defaultPrevented) return;
  event.preventDefault();
  const values = new FormData(form);
  form.querySelector('output').textContent = 'Selected: ' + Array.from(values.values()).filter(Boolean).join(', ');
});
