const form = document.getElementById('survey-animated-items');
form.addEventListener('changed.strapcn.questionnaire', (event) => {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  form.querySelectorAll('fieldset')[event.index].animate([{ opacity: 0.4 }, { opacity: 1 }], { duration: 160 });
});
form.addEventListener('submit', (event) => {
  if (event.defaultPrevented) return;
  event.preventDefault();
  const values = new FormData(form);
  form.querySelector('output').textContent = 'Selected: ' + Array.from(values.values()).filter(Boolean).join(', ');
});
