const root = document.querySelector('#breadcrumb-rtl-example');
const language = root.querySelector('#breadcrumb-rtl-language');
const nav = root.querySelector('[data-rtl-nav]');
const labels = {
  en: {
    dir: 'ltr',
    name: 'Breadcrumb',
    home: 'Home',
    components: 'Components',
    current: 'Breadcrumb',
    documentation: 'Documentation',
    themes: 'Themes',
    github: 'GitHub'
  },
  ar: {
    dir: 'rtl',
    name: 'مسار التنقل',
    home: 'الرئيسية',
    components: 'المكونات',
    current: 'مسار التنقل',
    documentation: 'التوثيق',
    themes: 'السمات',
    github: 'جيت هاب'
  },
  he: {
    dir: 'rtl',
    name: 'פירורי לחם',
    home: 'בית',
    components: 'רכיבים',
    current: 'פירורי לחם',
    documentation: 'תיעוד',
    themes: 'ערכות נושא',
    github: 'גיטהאב'
  }
};
const menu = root.querySelector('[role="menu"]');
root.querySelector('[data-bs-toggle="menu"]').addEventListener('shown.bs.menu', () => {
  menu.focus({ preventScroll: true });
});
menu.addEventListener('keydown', (event) => {
  if (event.target !== menu || !['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(event.key)) return;
  event.preventDefault();
  const items = menu.querySelectorAll('[role="menuitem"]');
  items[event.key === 'ArrowUp' || event.key === 'End' ? items.length - 1 : 0]?.focus();
});
language.addEventListener('change', () => {
  const text = labels[language.value];
  nav.dir = text.dir;
  nav.lang = language.value;
  nav.setAttribute('aria-label', text.name);
  nav.querySelector('[data-rtl-menu]').setAttribute('aria-label', text.components);
  nav.querySelectorAll('[data-rtl-label]').forEach((element) => {
    element.textContent = text[element.dataset.rtlLabel];
  });
});
language.disabled = false;
