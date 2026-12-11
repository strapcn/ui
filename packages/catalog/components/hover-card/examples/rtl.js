const root = document.querySelector('#hover-card-rtl-example');
const language = root.querySelector('#hover-card-rtl-language');
const card = root.querySelector('#hover-card-rtl');
const translations = {
  en: {
    dir: 'ltr',
    trigger: 'Harbor loop',
    title: 'Harbor loop',
    body: 'A 6 km waterfront route with two rest points and a parcel locker.'
  },
  ar: {
    dir: 'rtl',
    trigger: 'مسار الميناء',
    title: 'مسار الميناء',
    body: 'مسار ساحلي بطول ٦ كم مع نقطتي استراحة وخزانة طرود.'
  },
  he: {
    dir: 'rtl',
    trigger: 'מסלול הנמל',
    title: 'מסלול הנמל',
    body: 'מסלול חוף באורך 6 ק״מ עם שתי נקודות מנוחה ותא חבילות.'
  }
};
language.addEventListener('change', () => {
  const text = translations[language.value];
  card.dir = text.dir;
  root.dir = card.dir;
  root.lang = language.value;
  card.lang = language.value;
  root.querySelectorAll('[data-rtl-text]').forEach((element) => {
    element.textContent = text[element.dataset.rtlText];
  });
});
language.disabled = false;
