const form = document.getElementById('survey-controlled');
const survey = strapcn.Questionnaire.getOrCreateInstance(form);
form.querySelector('[data-restart]').addEventListener('click', () => survey.goTo(0));
form.addEventListener('submit', (event) => {
  if (event.defaultPrevented) return;
  event.preventDefault();
  const values = new FormData(form);
  form.querySelector('output').textContent = 'Selected: ' + Array.from(values.values()).filter(Boolean).join(', ');
});
