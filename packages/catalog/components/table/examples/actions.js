document.querySelectorAll('[data-row-action]').forEach((item) => {
  item.addEventListener('click', () => {
    document.querySelector('#table-action-status').textContent = 'Preview action: ' + item.dataset.rowAction;
  });
});
