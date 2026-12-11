const root = document.querySelector('#popover-rtl-example');
const language = root.querySelector('#popover-rtl-language');
const panel = root.querySelector('#popover-rtl');
const translations = {
  en: { dir: 'ltr', trigger: 'Open dimensions', title: 'Dimensions', body: 'Set the dimensions for the layer.' },
  ar: { dir: 'rtl', trigger: 'فتح الأبعاد', title: 'الأبعاد', body: 'حدّد أبعاد الطبقة.' },
  he: { dir: 'rtl', trigger: 'פתח מידות', title: 'מידות', body: 'הגדר את מידות השכבה.' }
};
language.addEventListener('change', () => {
  const text = translations[language.value];
  panel.dir = text.dir;
  root.dir = panel.dir;
  root.lang = language.value;
  panel.lang = language.value;
  root.querySelectorAll('[data-rtl-text]').forEach((element) => {
    element.textContent = text[element.dataset.rtlText];
  });
});
language.disabled = false;
