const form = document.getElementById('survey-conditional-items');
const extra = form.querySelector('[data-extra]');
function syncDate() {
  extra.hidden = form.elements.source.value !== 'notes';
  extra.querySelector('input').disabled = extra.hidden;
}
form.addEventListener('change', syncDate);
form.addEventListener('reset', () => setTimeout(syncDate, 0));
syncDate();
form.addEventListener('submit', (event) => {
  if (event.defaultPrevented) return;
  event.preventDefault();
  const values = new FormData(form);
  form.querySelector('output').textContent = 'Selected: ' + Array.from(values.values()).filter(Boolean).join(', ');
});
