const prompt = document.querySelector('#suggestion-prompt');
for (const suggestion of prompt.form.querySelectorAll('.strapcn-suggestion')) {
  suggestion.addEventListener('click', () => {
    prompt.value = suggestion.textContent.trim();
    prompt.dispatchEvent(new Event('input', { bubbles: true }));
    prompt.focus();
  });
}

const attach = document.getElementById('suggestion-attach');
const field = document.getElementById('suggestion-file');
const remove = document.getElementById('suggestion-remove');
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
