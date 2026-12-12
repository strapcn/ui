const host = document.querySelector('#popover-dialog-host');
host.addEventListener('close', () => {
  const trigger = host.querySelector('[data-bs-toggle="interactive-popover"]');
  const popover = trigger && strapcn.InteractivePopover.getInstance(trigger);
  popover?.hide();
});
