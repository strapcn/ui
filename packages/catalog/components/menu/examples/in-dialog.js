const host = document.querySelector('#menu-dialog-host');
host.addEventListener('close', () => {
  const trigger = host.querySelector('[data-bs-toggle="menu"]');
  strapcn.Menu.getInstance(trigger)?.hide();
});
