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
  const values =
    StrapCN.Combobox.getInstance(control)?.getValues() ||
    [...menu.querySelectorAll('.menu-item.selected')].map((item) => item.dataset.bsValue);
  control.querySelectorAll('.chip').forEach((chip, index) => {
    const labelText = text[values[index]] || '';
    if (chip.firstElementChild && labelText) chip.firstElementChild.textContent = labelText;
  });
};
language.addEventListener('change', render);
render();
language.disabled = false;
