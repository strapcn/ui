const root = document.getElementById('toggle-languages');
const language = root.querySelector('select');
const content = root.querySelector('[data-content]');
const labels = { ar: { bookmark: 'إشارة مرجعية' }, he: { bookmark: 'סימנייה' }, en: { bookmark: 'Bookmark' } };
function translate() {
  const lang = language.value;
  content.dir = lang === 'en' ? 'ltr' : 'rtl';
  content.lang = lang;
  for (const node of content.querySelectorAll('[data-label]')) {
    node.textContent = labels[lang][node.dataset.label];
  }
}
language.addEventListener('change', translate);
language.disabled = false;
