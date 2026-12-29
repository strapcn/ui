const form = document.getElementById('survey-custom-validation');
const input = form.querySelector('[data-strapcn-questionnaire-input]');
function validateProject() {
  input.setCustomValidity(input.validity.patternMismatch ? 'Use UI- followed by three digits.' : '');
}
input.addEventListener('input', validateProject);
form.addEventListener('reset', () => setTimeout(validateProject, 0));
form.addEventListener('submit', (event) => {
  if (event.defaultPrevented) return;
  event.preventDefault();
  const values = new FormData(form);
  form.querySelector('output').textContent = 'Selected: ' + Array.from(values.values()).filter(Boolean).join(', ');
});
