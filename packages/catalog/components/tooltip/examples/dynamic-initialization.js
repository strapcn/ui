document.querySelector('#add-route-hint').addEventListener('click', () => {
  const host = document.querySelector('#route-hint-host');
  const old = host.querySelector('button');
  if (old) StrapCN.Tooltip.getInstance(old)?.dispose();
  const trigger = document.createElement('button');
  trigger.type = 'button';
  trigger.className = 'btn-outline theme-secondary';
  trigger.textContent = 'Locker receipt';
  trigger.dataset.bsToggle = 'tooltip';
  trigger.dataset.bsTitle = 'Keep it until delivery is confirmed.';
  host.replaceChildren(trigger);
  StrapCN.init(trigger);
  StrapCN.init(trigger);
});
