const trigger = document.querySelector('#promise-toast-trigger');
const element = document.querySelector('#promise-toast');
const toast = StrapCN.Toast.getOrCreateInstance(element, { autohide: false });
element.addEventListener('hidden.bs.toast', () => {
  if (document.activeElement === document.body || element.contains(document.activeElement)) trigger.focus();
});
const icon = document.querySelector('#promise-toast-icon');
const title = document.querySelector('#promise-toast-title');
const body = document.querySelector('#promise-toast-body');
let timer = null;
trigger.addEventListener('click', () => {
  clearTimeout(timer);
  icon.innerHTML = '<span class="spinner-border" style="font-size: 0.75rem"></span>';
  icon.style.color = '';
  title.textContent = 'Uploading…';
  body.textContent = 'Preparing the file.';
  toast.show();
  timer = setTimeout(() => {
    icon.innerHTML =
      '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6 9 17l-5-5"></path></svg>';
    icon.style.color = 'var(--bs-success-fg)';
    title.textContent = 'Upload complete';
    body.textContent = 'The file is ready to review.';
  }, 1500);
});
