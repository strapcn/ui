const group = document.querySelector('#vertical-resizable');
const status = document.querySelector('#vertical-resizable-status');
strapcn.Resizable.getOrCreateInstance(group);
group.addEventListener('resize.bs.resizable', (event) => {
  status.textContent = 'First pane: ' + event.percent.toFixed(1) + '%';
});
