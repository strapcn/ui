// Navigation, theme and local email drafts shared by the standalone pages.
(() => {
  const mode = document.querySelector('#mode');
  const designer = window.frameElement?.closest('iframe[data-theme-frame]');
  const key = document.body.dataset.site + '-mode';
  const query = new URLSearchParams(location.search);
  const offline = location.protocol === 'file:';
  function paint(value) {
    document.documentElement.dataset.bsTheme = value;
    mode.setAttribute('aria-pressed', String(value === 'dark'));
    if (offline)
      for (const link of document.querySelectorAll('a[href*=".html"]')) {
        const url = new URL(link.href);
        url.searchParams.set('mode', value);
        link.href = url.href;
      }
  }
  if (designer) {
    document.addEventListener('designer-mode', () => paint(document.documentElement.dataset.bsTheme));
    designer.dispatchEvent(new Event('template-ready'));
  } else {
    let saved;
    try {
      saved = localStorage.getItem(key);
    } catch {}
    const theme = offline && query.has('mode') ? query.get('mode') : saved;
    paint(
      ['light', 'dark'].includes(theme) ? theme : matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
    );
  }
  mode.addEventListener('click', () => {
    paint(document.documentElement.dataset.bsTheme === 'dark' ? 'light' : 'dark');
    if (designer) return document.dispatchEvent(new Event('template-mode'));
    try {
      localStorage.setItem(key, document.documentElement.dataset.bsTheme);
    } catch {}
  });
  const menu = document.querySelector('#menu');
  const drawer = document.querySelector('#navigation');
  menu.addEventListener('click', () => {
    drawer.showModal();
    menu.setAttribute('aria-expanded', 'true');
  });
  drawer.addEventListener('close', () => menu.setAttribute('aria-expanded', 'false'));
  for (const button of document.querySelectorAll('[data-close]')) {
    button.addEventListener('click', () => button.closest('dialog').close());
  }
  for (const group of document.querySelectorAll('[data-filter-list]')) {
    const items = document.getElementById(group.dataset.filterList).querySelectorAll('[data-tags]');
    for (const button of group.querySelectorAll('[data-filter]'))
      button.addEventListener('click', () => {
        for (const item of group.querySelectorAll('[data-filter]'))
          item.setAttribute('aria-pressed', String(item === button));
        for (const item of items)
          item.hidden = !!button.dataset.filter && !item.dataset.tags.split(' ').includes(button.dataset.filter);
      });
  }
  const now = new Date();
  const today = new Date(now.getTime() - now.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
  for (const form of document.querySelectorAll('form.request')) {
    for (const field of form.querySelectorAll('select')) {
      const value = query.get(field.name);
      if ([...field.options].some((o) => o.value === value)) field.value = value;
    }
    for (const date of form.querySelectorAll('input[type="date"]')) date.min = today;
    form.addEventListener('submit', (event) => {
      event.preventDefault();
      const draft = form.querySelector('.draft');
      const rows = [...new FormData(form)]
        .filter(([, v]) => v)
        .map(([k, v]) => k.charAt(0).toUpperCase() + k.slice(1) + ': ' + v);
      const message = [form.dataset.subject, '', ...rows].join('\n');
      draft.querySelector('textarea').value = message;
      draft.querySelector('[data-mail]').href =
        'mailto:' +
        form.dataset.email +
        '?subject=' +
        encodeURIComponent(form.dataset.subject) +
        '&body=' +
        encodeURIComponent(message);
      draft.showModal();
    });
  }
})();
