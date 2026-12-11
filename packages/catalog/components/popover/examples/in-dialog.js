const host = document.querySelector('#popover-dialog-host');
host.addEventListener('close', () => {
  const trigger = host.querySelector('[data-bs-toggle="interactive-popover"]');
  const popover = trigger && StrapCN.InteractivePopover.getInstance(trigger);
  popover?.hide();
});
