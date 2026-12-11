const group = document.querySelector('#route-resizable');
const status = document.querySelector('#resizable-status');
StrapCN.Resizable.getOrCreateInstance(group);
group.addEventListener('resize.bs.resizable', (event) => {
  status.textContent = 'First pane: ' + event.percent.toFixed(1) + '%';
});
