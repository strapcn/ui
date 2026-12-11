const drawer = document.querySelector('#compact-sidebar');
const desktop = matchMedia('(min-width: 768px)');
desktop.addEventListener('change', () => {
  if (!desktop.matches || !drawer.open) return;
  drawer.addEventListener(
    'hidden.bs.drawer',
    () => {
      if (desktop.matches) document.querySelector('.app-sidebar [aria-current="page"]').focus();
    },
    { once: true }
  );
  StrapCN.Drawer.getInstance(drawer)?.hide();
});
