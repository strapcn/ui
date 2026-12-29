const textarea = document.querySelector('#group-textarea');
const count = textarea.parentElement.querySelector('.input-group-text span');
const sync = () => {
  count.textContent = textarea.value.length + '/180 characters';
};
textarea.addEventListener('input', sync);
document.addEventListener(
  'reset',
  (event) => {
    if (event.target !== textarea.form) return;
    setTimeout(() => {
      if (!event.defaultPrevented) sync();
    }, 0);
  },
  { capture: true }
);
sync();
