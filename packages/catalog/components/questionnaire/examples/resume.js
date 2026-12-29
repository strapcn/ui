const form = document.getElementById('survey-resume');
const survey = strapcn.Questionnaire.getOrCreateInstance(form);
function restore() {
  form.elements.source.value = 'notes';
  form.querySelectorAll('[name=delivery]').forEach((choice) => (choice.checked = true));
  form.elements.detail.value = '';
  form.querySelector('output').textContent = '';
  survey.goTo(1, { focus: false });
}
restore();
document.getElementById('reset-draft').addEventListener('click', () => {
  form.reset();
  setTimeout(restore, 0);
});
form.addEventListener('submit', (event) => {
  if (event.defaultPrevented) return;
  event.preventDefault();
  const values = new FormData(form);
  form.querySelector('output').textContent = 'Selected: ' + Array.from(values.values()).filter(Boolean).join(', ');
});
