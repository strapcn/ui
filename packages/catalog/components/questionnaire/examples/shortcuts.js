const form = document.getElementById('survey-shortcuts');

const mode = document.getElementById('shortcut-mode');
mode.addEventListener('change', () => {
  strapcn.Questionnaire.getOrCreateInstance(form).dispose();
  form.querySelectorAll('[data-strapcn-questionnaire-shortcut]').forEach((hint) => {
    hint.textContent = '';
    hint.hidden = mode.value === 'none';
  });
  form.dataset.strapcnShortcuts = mode.value;
  strapcn.Questionnaire.getOrCreateInstance(form);
});
form.addEventListener('submit', (event) => {
  if (event.defaultPrevented) return;
  event.preventDefault();
  const values = new FormData(form);
  form.querySelector('output').textContent = 'Selected: ' + Array.from(values.values()).filter(Boolean).join(', ');
});
