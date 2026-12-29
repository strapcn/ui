const attach = document.getElementById('selector-attach');
const field = document.getElementById('selector-file');
const remove = document.getElementById('selector-remove');
const name = field.form.querySelector('[data-file-name]');
const update = () => {
  name.textContent = field.files[0]?.name || '';
  remove.hidden = !field.files.length;
};
attach.addEventListener('click', () => field.click());
field.addEventListener('change', update);
remove.addEventListener('click', () => {
  field.value = '';
  update();
  attach.focus();
});
field.form.addEventListener('reset', (event) =>
  setTimeout(() => {
    if (!event.defaultPrevented) update();
  }, 0)
);
