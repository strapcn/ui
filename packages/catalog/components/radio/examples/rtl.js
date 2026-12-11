const root = document.querySelector('#radio-rtl-example');
const language = root.querySelector('#radio-rtl-language');
const group = root.querySelector('[data-radio-rtl]');
const translations = {
  en: {
    dir: 'ltr',
    legend: 'Workspace',
    default: 'Default',
    description: 'Standard spacing for most use cases.',
    comfortable: 'Comfortable',
    compact: 'Compact'
  },
  ar: {
    dir: 'rtl',
    legend: 'مساحة العمل',
    default: 'افتراضي',
    description: 'المسافة القياسية لمعظم الحالات.',
    comfortable: 'مريح',
    compact: 'مضغوط'
  },
  he: {
    dir: 'rtl',
    legend: 'סביבת עבודה',
    default: 'ברירת מחדל',
    description: 'מרווח סטנדרטי לרוב השימושים.',
    comfortable: 'נוח',
    compact: 'קומפקטי'
  }
};
language.addEventListener('change', () => {
  const text = translations[language.value];
  group.dir = text.dir;
  group.lang = language.value;
  group.querySelectorAll('[data-rtl-text]').forEach((element) => {
    element.textContent = text[element.dataset.rtlText];
  });
});
language.disabled = false;
