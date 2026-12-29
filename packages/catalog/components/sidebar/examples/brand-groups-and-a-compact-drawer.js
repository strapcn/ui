const drawer = document.getElementById('compact-sidebar');
const toggle = document.querySelector('[aria-controls="compact-sidebar"]');
const navigation = toggle.closest('.d-flex').querySelector('.app-sidebar');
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
    if (!restore || compact || lastFocus?.checkVisibility()) return;
    const section = firstLink.closest('details');
    const target = section.open ? firstLink : section.querySelector('summary');
    target.focus();
  };
  if (drawer.open) {
    drawer.addEventListener('hidden.bs.drawer', focusLink, { once: true });
    strapcn.Drawer.getInstance(drawer)?.hide();
  } else {
    focusLink();
  }
});
observer.observe(toggle);

const desktopToggle = document.querySelector('[aria-controls="workspace-sidebar"]');
const heading = document.getElementById('workspace-view');
desktopToggle.addEventListener('click', () => {
  const collapsed = navigation.toggleAttribute('data-icons');
  desktopToggle.setAttribute('aria-expanded', String(!collapsed));
});
document.addEventListener('keydown', (event) => {
  if (
    event.defaultPrevented ||
    event.repeat ||
    event.altKey ||
    event.shiftKey ||
    !(event.metaKey || event.ctrlKey) ||
    event.key.toLowerCase() !== 'b'
  )
    return;
  if (event.target.isContentEditable || event.target.closest('input,textarea,select,[role=textbox]')) return;
  if (document.querySelector('dialog[open]') && !drawer.open) return;
  event.preventDefault();
  if (drawer.open) strapcn.Drawer.getInstance(drawer)?.hide();
  else (toggle.checkVisibility() ? toggle : desktopToggle).click();
});
for (const item of navigation.querySelectorAll('[data-team]')) {
  item.addEventListener('click', () => {
    const button = navigation.querySelector('.sidebar-brand');
    button.querySelector('.badge').textContent = item.dataset.team;
    button.querySelector('[data-team-name]').textContent = item.textContent;
    drawer.querySelector('.drawer-title').textContent = item.textContent;
    button.setAttribute('aria-label', 'Switch team, ' + item.textContent);
    button.focus();
  });
}
const links = [...navigation.querySelectorAll('a'), ...drawer.querySelectorAll('a')];
for (const link of links) {
  link.addEventListener('click', (event) => {
    event.preventDefault();
    const label = link.textContent.trim();
    heading.textContent = label;
    for (const option of links) {
      const active = option.textContent.trim() === label;
      option.classList.toggle('active', active);
      if (active) option.setAttribute('aria-current', 'page');
      else option.removeAttribute('aria-current');
    }
    if (drawer.open) {
      drawer.addEventListener('hidden.bs.drawer', () => heading.focus(), { once: true });
      strapcn.Drawer.getInstance(drawer)?.hide();
    } else heading.focus();
  });
}
