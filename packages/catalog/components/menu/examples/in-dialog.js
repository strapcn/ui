const host = document.querySelector('#menu-dialog-host');
host.addEventListener('close', () => {
  const trigger = host.querySelector('[data-bs-toggle="menu"]');
  StrapCN.Menu.getInstance(trigger)?.hide();
});
