const form = document.getElementById('survey-resume');
const saved = { source: 'notes', index: 1 };
form.elements.source.value = saved.source;
strapcn.Questionnaire.getOrCreateInstance(form).goTo(saved.index, { focus: false });
form.addEventListener('submit', (event) => {
  if (event.defaultPrevented) return;
  event.preventDefault();
  const values = new FormData(form);
  form.querySelector('output').textContent = 'Selected: ' + Array.from(values.values()).filter(Boolean).join(', ');
});
