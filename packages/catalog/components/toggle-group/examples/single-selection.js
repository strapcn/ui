const form = document.querySelector('#toggle-group-form');
const status = form.querySelector('#toggle-status');

function updateStatus() {
  const data = new FormData(form);
  const density = data.get('density') || 'none';
  const statuses = data.getAll('status');
  status.textContent = 'Density: ' + density + '. Statuses: ' + (statuses.length ? statuses.join(', ') : 'none') + '.';
}

form.addEventListener('change', updateStatus);
form.addEventListener('reset', () => setTimeout(updateStatus, 0));
updateStatus();
