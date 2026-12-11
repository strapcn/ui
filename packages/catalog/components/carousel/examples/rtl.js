const root = document.querySelector('#carousel-rtl-example');
const language = root.querySelector('#carousel-rtl-language');
const carousel = root.querySelector('#rtl-carousel');
StrapCN.Carousel.getOrCreateInstance(carousel);
const translations = {
  en: {
    dir: 'ltr',
    label: 'Collection stops',
    first: 'Reception shelf',
    firstBody: 'Collect labelled parcels.',
    second: 'Workshop desk',
    secondBody: 'Confirm protective packaging.',
    third: 'Library locker',
    thirdBody: 'Leave a collection receipt.',
    prev: 'Previous',
    next: 'Next'
  },
  ar: {
    dir: 'rtl',
    label: 'محطات الاستلام',
    first: 'رف الاستقبال',
    firstBody: 'اجمع الطرود الموسومة.',
    second: 'مكتب الورشة',
    secondBody: 'أكّد التغليف الواقي.',
    third: 'خزانة المكتبة',
    thirdBody: 'اترك إيصال الاستلام.',
    prev: 'السابق',
    next: 'التالي'
  },
  he: {
    dir: 'rtl',
    label: 'תחנות איסוף',
    first: 'מדף קבלה',
    firstBody: 'אסוף חבילות מסומנות.',
    second: 'שולחן סדנה',
    secondBody: 'אשר אריזה מגינה.',
    third: 'לוקר ספרייה',
    thirdBody: 'השאר קבלה.',
    prev: 'הקודם',
    next: 'הבא'
  }
};
language.addEventListener('change', () => {
  const text = translations[language.value];
  carousel.dir = text.dir;
  carousel.lang = language.value;
  carousel.setAttribute('aria-label', text.label);
  root.querySelectorAll('[data-rtl-text]').forEach((element) => {
    element.textContent = text[element.dataset.rtlText];
  });
});
language.disabled = false;
