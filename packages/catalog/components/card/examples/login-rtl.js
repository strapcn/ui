const status = document.querySelector('#card-ar-login-status');
const showPreview = () => {
  status.hidden = false;
  status.textContent = 'هذه معاينة فقط. لم يتم تسجيل الدخول.';
};
document.querySelector('#card-ar-login-preview').addEventListener('submit', (event) => {
  event.preventDefault();
  showPreview();
});
document.querySelector('#card-ar-forgot-preview').addEventListener('click', (event) => {
  event.preventDefault();
  showPreview();
});
document.querySelector('#card-ar-google-preview').addEventListener('click', showPreview);
