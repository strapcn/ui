const form = document.getElementById('control-comment-form');
form.addEventListener('submit', (event) => {
  event.preventDefault();
  form.querySelector('[role="status"]').textContent = 'Preview only. No comment was posted.';
});
