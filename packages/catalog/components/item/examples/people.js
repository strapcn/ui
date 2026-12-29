const item = document.getElementById('choose-reviewer');
item.querySelectorAll('[data-radio-item]').forEach((choice) =>
  choice.addEventListener('click', () => {
    item.querySelector('[role=status]').textContent = choice.dataset.value;
  })
);
