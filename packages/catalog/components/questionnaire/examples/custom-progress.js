const form = document.getElementById('survey-custom-progress');
form.addEventListener('changed.strapcn.questionnaire', (event) => {
  form.querySelector('progress').value = event.index + 1;
});
const checkpoint = form.querySelector('[data-checkpoint]');
function showStep() {
  const questions = Array.from(form.querySelectorAll('[data-strapcn-question]'));
  const index = questions.findIndex((question) => !question.hidden);
  checkpoint.textContent =
    'Step ' + (index + 1) + ' of ' + questions.length + ' · ' + questions[index].querySelector('legend').textContent;
}
form.addEventListener('changed.strapcn.questionnaire', showStep);
showStep();
form.addEventListener('submit', (event) => {
  if (event.defaultPrevented) return;
  event.preventDefault();
  const values = new FormData(form);
  form.querySelector('output').textContent = 'Selected: ' + Array.from(values.values()).filter(Boolean).join(', ');
});
