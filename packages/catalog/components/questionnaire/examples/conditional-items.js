const form = document.getElementById('survey-conditional-items');
const extra = form.querySelector('[data-extra]');
form.addEventListener('change', () => {
  extra.hidden = form.elements.source.value !== 'notes';
  extra.querySelector('input').disabled = extra.hidden;
});
form.addEventListener('submit', (event) => {
  if (event.defaultPrevented) return;
  event.preventDefault();
  const values = new FormData(form);
  form.querySelector('output').textContent = 'Selected: ' + Array.from(values.values()).filter(Boolean).join(', ');
});
