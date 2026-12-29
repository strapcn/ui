const card = document.querySelector('#card-spacing-preview');
const buttons = document.querySelectorAll('[data-card-spacing]');
buttons.forEach((button) => {
  button.addEventListener('click', () => {
    card.style.setProperty('--card-spacing', button.dataset.cardSpacing);
    for (const choice of buttons) {
      const selected = choice === button;
      choice.setAttribute('aria-pressed', String(selected));
      choice.classList.toggle('btn-solid', selected);
      choice.classList.toggle('btn-outline', !selected);
    }
  });
});

const status = document.querySelector('#card-spacing-login-status');
const showPreview = () => {
  status.hidden = false;
  status.textContent = 'This is a preview. Connect your application’s authentication service to use this form.';
};
document.querySelector('#card-spacing-login-preview').addEventListener('submit', (event) => {
  event.preventDefault();
  showPreview();
});
document.querySelector('#card-spacing-forgot-preview').addEventListener('click', (event) => {
  event.preventDefault();
  showPreview();
});
document.querySelector('#card-spacing-google-preview').addEventListener('click', showPreview);
