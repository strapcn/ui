const form = document.getElementById('field-payment-rtl');
const status = form.querySelector('[role=status]');
let pendingReset;
form.addEventListener('submit', (event) => {
  clearTimeout(pendingReset);
  event.preventDefault();
  status.textContent = 'هذه معاينة فقط. لم يتم إرسال أي بيانات.';
  status.hidden = false;
});
form.addEventListener('reset', (event) => {
  clearTimeout(pendingReset);
  pendingReset = setTimeout(() => {
    if (!event.defaultPrevented) status.hidden = true;
  }, 0);
});
