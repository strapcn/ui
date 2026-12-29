const field = document.getElementById('post-body');
const post = document.getElementById('post-update');
const preview = document.getElementById('post-preview');
function sync() {
  post.disabled = !field.value.trim();
  document.querySelector('[for="post-body"]').value = field.value.length + '/' + field.maxLength;
}
field.addEventListener('input', sync);
post.addEventListener('click', () => {
  preview.textContent = 'Local post: ' + field.value;
  field.value = '';
  sync();
  field.focus();
});
sync();
