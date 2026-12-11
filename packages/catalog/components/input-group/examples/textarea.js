const textarea = document.querySelector('#group-textarea');
const count = textarea.parentElement.querySelector('.input-group-text span');
const sync = () => {
  count.textContent = textarea.value.length + '/180 characters';
};
textarea.addEventListener('input', sync);
sync();
