const root = document.querySelector('#combobox-rtl-example');
const language = root.querySelector('#combobox-rtl-language');
const group = root.querySelector('.form-field');
const control = root.querySelector('#combo-rtl-control');
const input = root.querySelector('#combo-rtl');
const label = root.querySelector('[data-rtl-text="label"]');
const menu = root.querySelector('#combobox-rtl-menu');
const empty = menu.querySelector('.combobox-no-results');
const translations = {
  en: {
    dir: 'ltr',
    label: 'Categories',
    count: (n) => n + ' selected',
    removal: (n) => (n ? n + ' selected for removal' : 'Chip selection cleared'),
    remove: 'Remove',
    placeholder: 'Add categories',
    empty: 'No categories found.',
    technology: 'Technology',
    design: 'Design',
    business: 'Business',
    marketing: 'Marketing',
    education: 'Education',
    health: 'Health'
  },
  ar: {
    dir: 'rtl',
    label: 'الفئات',
    count: (n) => 'عدد الفئات المحددة ' + n,
    removal: (n) => (n ? 'عدد الفئات المحددة للإزالة ' + n : 'تم إلغاء تحديد الفئات'),
    remove: 'إزالة',
    placeholder: 'أضف فئات',
    empty: 'لم يتم العثور على فئات.',
    technology: 'التكنولوجيا',
    design: 'التصميم',
    business: 'الأعمال',
    marketing: 'التسويق',
    education: 'التعليم',
    health: 'الصحة'
  },
  he: {
    dir: 'rtl',
    label: 'קטגוריות',
    count: (n) => 'קטגוריות שנבחרו ' + n,
    removal: (n) => (n ? 'קטגוריות שנבחרו להסרה ' + n : 'בחירת הקטגוריות בוטלה'),
    remove: 'הסרת',
    placeholder: 'הוסף קטגוריות',
    empty: 'לא נמצאו קטגוריות.',
    technology: 'טכנולוגיה',
    design: 'עיצוב',
    business: 'עסקים',
    marketing: 'שיווק',
    education: 'חינוך',
    health: 'בריאות'
  }
};
function nameDismissButtons() {
  for (const chip of control.querySelectorAll('.chip')) {
    const button = chip.querySelector('.chip-dismiss');
    if (button) button.setAttribute('aria-label', translations[language.value].remove + ' ' + chip.textContent.trim());
  }
}
new MutationObserver(nameDismissButtons).observe(control, { childList: true, subtree: true });
function announce(message) {
  const status = menu.nextElementSibling;
  if (status?.matches('[role="status"]')) status.textContent = message;
}
// Bootstrap writes its default announcement just after the change event.
control.addEventListener('change.bs.combobox', (event) => {
  queueMicrotask(() => announce(translations[language.value].count(event.value.length)));
});
control.addEventListener('select.bs.combobox', (event) => {
  announce(translations[language.value].removal(event.selected.length));
});
const render = () => {
  const text = translations[language.value];
  group.dir = text.dir;
  group.lang = language.value;
  control.dir = text.dir;
  menu.dir = text.dir;
  label.textContent = text.label;
  input.placeholder = text.placeholder;
  input.setAttribute('aria-label', text.label);
  menu.setAttribute('aria-label', text.label);
  empty.textContent = text.empty;
  menu.querySelectorAll('[data-rtl-value]').forEach((item) => {
    item.textContent = text[item.dataset.rtlValue];
  });
  // Refresh the visible chip, its accessible name and the dismiss control together.
  const picker = strapcn.Combobox.getInstance(control);
  picker?.update();
  if (picker && menu.nextElementSibling?.textContent) announce(text.count(picker.getValues().length));
  nameDismissButtons();
};
language.addEventListener('change', render);
render();
language.disabled = false;
