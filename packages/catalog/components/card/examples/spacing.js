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
