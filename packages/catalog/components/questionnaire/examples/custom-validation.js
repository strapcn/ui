const form = document.getElementById('survey-custom-validation');
const input = form.querySelector('[data-strapcn-questionnaire-input]');
input.addEventListener('input', () => {
  input.setCustomValidity(input.validity.patternMismatch ? 'Use UI- followed by three digits.' : '');
});
form.addEventListener('submit', (event) => {
  if (event.defaultPrevented) return;
  event.preventDefault();
  const values = new FormData(form);
  form.querySelector('output').textContent = 'Selected: ' + Array.from(values.values()).filter(Boolean).join(', ');
});
