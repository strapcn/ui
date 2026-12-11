const root = document.querySelector('#label-rtl-example');
const language = root.querySelector('#label-rtl-language');
const group = root.querySelector('#label-rtl');
const input = root.querySelector('#label-rtl-name');
const translations = {
  en: {
    dir: 'ltr',
    label: 'Recipient name',
    help: 'Print the name exactly as it appears on the parcel.',
    placeholder: 'Enter the name'
  },
  ar: { dir: 'rtl', label: 'اسم المستلم', help: 'اطبع الاسم كما يظهر على الطرد.', placeholder: 'اكتب الاسم' },
  he: { dir: 'rtl', label: 'שם הנמען', help: 'הדפס את השם בדיוק כפי שהוא מופיע על החבילה.', placeholder: 'הזן את השם' }
};
language.addEventListener('change', () => {
  const text = translations[language.value];
  group.dir = text.dir;
  group.lang = language.value;
  input.setAttribute('placeholder', text.placeholder);
  root.querySelectorAll('[data-rtl-text]').forEach((element) => {
    element.textContent = text[element.dataset.rtlText];
  });
});
language.disabled = false;
