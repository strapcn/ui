const form = document.getElementById('survey-branches');
const template = form.querySelector('template');
const region = template.content.firstElementChild;
function sync() {
  const cloud = form.elements.source.value === 'cloud';
  if (region.isConnected === cloud) return;
  strapcn.Questionnaire.getOrCreateInstance(form).dispose();
  if (cloud) template.after(region);
  else {
    region.querySelectorAll('input').forEach((input) => (input.checked = false));
    region.remove();
  }
  strapcn.Questionnaire.getOrCreateInstance(form);
}
form.addEventListener('change', sync);
form.addEventListener('reset', (event) =>
  setTimeout(() => {
    if (!event.defaultPrevented) sync();
  }, 0)
);
sync();
form.addEventListener('submit', (event) => {
  if (event.defaultPrevented) return;
  event.preventDefault();
  const values = new FormData(form);
  form.querySelector('output').textContent = 'Selected: ' + Array.from(values.values()).filter(Boolean).join(', ');
});
