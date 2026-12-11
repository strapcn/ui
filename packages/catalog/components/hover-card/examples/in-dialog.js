const host = document.querySelector('#hover-card-dialog-host');
host.addEventListener('close', () => {
  const trigger = host.querySelector('[data-bs-toggle="hover-card"]');
  const card = trigger && StrapCN.HoverCard.getInstance(trigger);
  card?.hide();
});
