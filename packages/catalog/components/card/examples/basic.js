const status = document.querySelector('#card-login-status');
const showPreview = () => {
  status.hidden = false;
  status.textContent = 'This is a preview. Connect your application’s authentication service to use this form.';
};
document.querySelector('#card-login-preview').addEventListener('submit', (event) => {
  event.preventDefault();
  showPreview();
});
document.querySelector('#card-forgot-preview').addEventListener('click', (event) => {
  event.preventDefault();
  showPreview();
});
document.querySelector('#card-google-preview').addEventListener('click', showPreview);
