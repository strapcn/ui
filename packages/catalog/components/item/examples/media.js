const items = document.getElementById('item-examples');
const status = items.querySelector('[role=status]');
items.querySelectorAll('button').forEach((button, index) =>
  button.addEventListener('click', () => {
    status.hidden = false;
    status.textContent =
      index === 0
        ? 'Review the shared folder before granting access.'
        : 'Invitation preview for Avery Morgan. No invitation was sent.';
  })
);
