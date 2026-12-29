const title = document.getElementById('group-title');
const count = document.getElementById('group-counter');
title.addEventListener('input', () => {
  count.value = title.value.length + '/' + title.maxLength;
});

const message = document.getElementById('growing-message');
const submit = document.getElementById('submit-message');
function resize() {
  message.style.height = 'auto';
  message.style.height = message.scrollHeight + 'px';
  submit.disabled = !message.value.trim();
}
message.addEventListener('input', resize);
submit.addEventListener('click', () => {
  document.getElementById('message-preview').textContent = 'Preview: ' + message.value;
  message.value = '';
  resize();
  message.focus();
});
resize();
if ('ResizeObserver' in window) {
  let width = message.clientWidth;
  new ResizeObserver(() => {
    if (message.clientWidth !== width) {
      width = message.clientWidth;
      resize();
    }
  }).observe(message);
}
