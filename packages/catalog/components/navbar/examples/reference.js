const drawer = document.getElementById('parcel-navbar-panel');
const toggle = document.querySelector('[aria-controls="parcel-navbar-panel"]');
const navigation = drawer;
const firstLink = navigation.querySelector('.nav-link');
let compact = toggle.checkVisibility();
let lastFocus = null;

// A container query can hide a focused control before the resize callback.
document.addEventListener('focusin', (event) => {
  lastFocus = event.target;
});
const observer = new ResizeObserver(() => {
  const wasCompact = compact;
  compact = toggle.checkVisibility();
  if (compact === wasCompact) return;

  if (compact) {
    if (navigation.contains(lastFocus)) toggle.focus();
    return;
  }
  const restore = lastFocus === toggle || drawer.contains(lastFocus);
  const focusLink = () => {
    if (restore && !compact && !lastFocus?.checkVisibility()) firstLink.focus();
  };
  if (drawer.open) {
    drawer.addEventListener('hidden.bs.drawer', focusLink, { once: true });
    StrapCN.Drawer.getInstance(drawer)?.hide();
  } else {
    focusLink();
  }
});
observer.observe(toggle);
