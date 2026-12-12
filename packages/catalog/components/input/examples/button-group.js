const form = document.getElementById('control-connected');
const result = document.createElement('p');
result.className = 'form-text';
result.setAttribute('role', 'status');
form.after(result);
form.addEventListener('submit', (event) => {
  event.preventDefault();
  result.textContent = 'Search query: ' + new FormData(form).get('q');
});
