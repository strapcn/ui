const trigger = document.querySelector('[data-bs-target="#hover-card-route-card"]');
const status = document.querySelector('#hover-card-status');
StrapCN.HoverCard.getOrCreateInstance(trigger);
trigger.addEventListener('show.bs.hover-card', () => {
  status.textContent = 'Preview opened.';
});
trigger.addEventListener('hide.bs.hover-card', () => {
  status.textContent = 'Preview closed.';
});
