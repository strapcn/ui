const root = document.querySelector('#badge-rtl-example');
const language = root.querySelector('#badge-rtl-language');
const controls = root.querySelector('[data-rtl-controls]');
const labels = {
  en: {
    dir: 'ltr',
    badge: 'Badge',
    secondary: 'Secondary',
    danger: 'Destructive',
    outline: 'Outline',
    verified: 'Verified',
    bookmark: 'Bookmark'
  },
  ar: {
    dir: 'rtl',
    badge: 'شارة',
    secondary: 'ثانوي',
    danger: 'مدمر',
    outline: 'مخطط',
    verified: 'متحقق',
    bookmark: 'إشارة مرجعية'
  },
  he: {
    dir: 'rtl',
    badge: 'תג',
    secondary: 'משני',
    danger: 'מחיקה',
    outline: 'מתאר',
    verified: 'מאומת',
    bookmark: 'סימנייה'
  }
};
language.addEventListener('change', () => {
  const text = labels[language.value];
  controls.dir = text.dir;
  controls.lang = language.value;
  controls.querySelectorAll('[data-rtl-label]').forEach((element) => {
    element.textContent = text[element.dataset.rtlLabel];
  });
});
language.disabled = false;
