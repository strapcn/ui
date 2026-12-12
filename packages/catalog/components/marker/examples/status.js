const button = document.getElementById('review-status-action');
const status = document.querySelector('#review-status span');
button.addEventListener('click', () => {
  button.disabled = true;
  status.textContent = 'Checking the draft…';
  setTimeout(() => {
    status.textContent = 'Review complete';
    button.disabled = false;
  }, 1500);
});
