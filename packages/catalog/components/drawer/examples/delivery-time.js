const panel = document.getElementById('delivery-drawer');
const summary = document.getElementById('delivery-summary');
const choices = [...panel.querySelectorAll('input[name="delivery"]')];
let saved = choices.find((choice) => choice.checked);
panel.addEventListener('show.bs.drawer', () => {
  saved.checked = true;
});
panel.querySelector('[data-confirm-time]').addEventListener('click', () => {
  saved = choices.find((choice) => choice.checked);
  summary.value = saved.value;
});
