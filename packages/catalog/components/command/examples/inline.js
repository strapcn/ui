const element = document.querySelector('#command-inline');
const status = document.querySelector('#command-inline-status');
StrapCN.Command.getOrCreateInstance(element);
element.addEventListener('select.bs.command', (event) => {
  const label = event.item.querySelector('span');
  status.textContent = 'Selected command: ' + (label || event.item).textContent.trim();
});
