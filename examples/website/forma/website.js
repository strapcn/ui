// All pages work from local files. Storage can be unavailable for a file:// origin.
const mode = document.querySelector('#mode');
const system = matchMedia('(prefers-color-scheme: dark)');
const query = new URLSearchParams(location.search);
const designer = window.frameElement?.closest('iframe[data-theme-frame]');
let preference;

function paintMode() {
  const theme = preference || (system.matches ? 'dark' : 'light');
  document.documentElement.dataset.bsTheme = theme;
  mode.setAttribute('aria-pressed', String(theme === 'dark'));
  mode.title = theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode';
  if (preference && location.protocol === 'file:') {
    for (const link of document.querySelectorAll('a[href$=".html"],a[href*=".html?"]')) {
      const href = new URL(link.href);
      href.searchParams.set('mode', theme);
      link.href = href;
    }
  }
}
mode.addEventListener('click', () => {
  preference = document.documentElement.dataset.bsTheme === 'dark' ? 'light' : 'dark';
  paintMode();
  if (designer) {
    document.dispatchEvent(new Event('website-mode'));
    return;
  }
  try {
    localStorage.setItem('forma-mode', preference);
  } catch {}
});
if (designer) {
  // The editor owns the preview mode. Keep the standalone site's preference separate.
  document.documentElement.dataset.framework = 'lite';
  document.addEventListener('designer-mode', () => {
    preference = document.documentElement.dataset.bsTheme;
    paintMode();
  });
  designer.dispatchEvent(new Event('website-ready'));
} else {
  try {
    preference = localStorage.getItem('forma-mode');
  } catch {}
  if (location.protocol === 'file:' && ['light', 'dark'].includes(query.get('mode'))) preference = query.get('mode');
  system.addEventListener('change', paintMode);
  paintMode();
}

for (const trigger of document.querySelectorAll('[data-open]')) {
  const dialog = document.getElementById(trigger.dataset.open);
  trigger.addEventListener('click', () => {
    dialog.showModal();
    trigger.setAttribute('aria-expanded', 'true');
    dialog.querySelector('[data-close]').focus();
  });
  dialog.addEventListener('close', () => trigger.setAttribute('aria-expanded', 'false'));
}
for (const dialog of document.querySelectorAll('dialog')) {
  dialog.querySelector('[data-close]').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', (event) => {
    if (event.target !== dialog) return;
    const box = dialog.getBoundingClientRect();
    if (event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom)
      dialog.close();
  });
}
matchMedia('(min-width: 55rem)').addEventListener('change', (e) => {
  if (e.matches) document.getElementById('navigation').close();
});

const carousel = document.querySelector('#featured');
if (carousel) {
  const slides = [...carousel.querySelectorAll('.carousel-item')];
  const link = carousel.querySelector('.featured-project');
  const update = () => {
    const index = slides.findIndex((slide) => slide.classList.contains('active'));
    if (index < 0) return;
    const slide = slides[index];
    link.href = slide.dataset.href;
    if (preference && location.protocol === 'file:') link.search = '?mode=' + preference;
    link.querySelector('span').textContent = slide.dataset.name;
    carousel.querySelector('[data-index]').textContent = String(index + 1).padStart(2, '0');
    carousel.querySelector('.track span').style.width = ((index + 1) / slides.length) * 100 + '%';
  };
  carousel.addEventListener('slid.bs.carousel', update);
  strapcn.Carousel.getOrCreateInstance(carousel);
}

const filters = document.querySelectorAll('[data-filter]');
for (const filter of filters) {
  filter.addEventListener('click', () => {
    for (const button of filters) button.setAttribute('aria-pressed', String(button === filter));
    const selected = filter.dataset.filter;
    let count = 0;
    for (const card of document.querySelectorAll('[data-category]')) {
      card.hidden = selected !== 'All' && card.dataset.category !== selected;
      if (!card.hidden) count++;
    }
    document.querySelector('[data-count]').textContent = count + (count === 1 ? ' project' : ' projects');
  });
}

const form = document.querySelector('#inquiry');
if (form) {
  const draft = document.querySelector('#draft');
  const preview = draft.querySelector('textarea');
  const feedback = draft.querySelector('[role=status]');
  const select = form.elements.service;
  const service = query.get('service');
  if (service !== null && select.options[service]) select.selectedIndex = Number(service);
  for (const field of [form.elements.namedItem('name'), form.elements.message]) {
    field.addEventListener('input', () =>
      field.setCustomValidity(field.value.trim() ? '' : 'Please fill in this field.')
    );
  }
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const fields = new FormData(form);
    const text = fields.get('message').trim() + '\n\n' + fields.get('name').trim() + '\n' + fields.get('email').trim();
    const subject = 'Project inquiry — ' + fields.get('service');
    preview.value = subject + '\n\n' + text;
    draft.querySelector('[data-mail]').href =
      document.querySelector('[data-email]').href +
      '?subject=' +
      encodeURIComponent(subject) +
      '&body=' +
      encodeURIComponent(text);
    feedback.textContent = '';
    draft.showModal();
  });
  draft.querySelector('[data-copy]').addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(preview.value);
      feedback.textContent = 'Draft copied.';
    } catch {
      preview.select();
      feedback.textContent = 'Text selected. Use Copy on your device.';
    }
  });
  form.querySelector('[type=submit]').disabled = false;
}
