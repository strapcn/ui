// The checkbox stays interactive outside the non-modal dialog.
const panel = document.getElementById('drawer-nonmodal');
document.getElementById('drawer-page-check').addEventListener('keydown', (event) => {
  if (event.key !== 'Escape' || event.defaultPrevented || !panel.open) return;
  event.preventDefault();
  strapcn.Drawer.getInstance(panel)?.hide();
});
