const root = document.querySelector('#select-rtl-example');
const language = root.querySelector('#select-rtl-language');
const group = root.querySelector('[data-select-rtl]');
const translations = {
  en: {
    dir: 'ltr',
    label: 'Select a fruit',
    placeholder: 'Select a fruit',
    apple: 'Apple',
    banana: 'Banana',
    grapes: 'Grapes',
    pineapple: 'Pineapple'
  },
  ar: {
    dir: 'rtl',
    label: 'اختر فاكهة',
    placeholder: 'اختر فاكهة',
    apple: 'تفاحة',
    banana: 'موز',
    grapes: 'عنب',
    pineapple: 'أناناس'
  },
  he: {
    dir: 'rtl',
    label: 'בחר פרי',
    placeholder: 'בחר פרי',
    apple: 'תפוח',
    banana: 'בננה',
    grapes: 'ענבים',
    pineapple: 'אננס'
  }
};
language.addEventListener('change', () => {
  const text = translations[language.value];
  group.dir = text.dir;
  group.lang = language.value;
  group.querySelectorAll('[data-rtl-text]').forEach((element) => {
    element.textContent = text[element.dataset.rtlText];
  });
  const select = group.querySelector('select');
  select.dispatchEvent(new Event('change', { bubbles: true }));
});
language.disabled = false;
