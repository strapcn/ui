const root = document.querySelector('#scroll-rtl-example');
const language = root.querySelector('#scroll-rtl-language');
const region = root.querySelector('#scroll-rtl-region');
const translations = {
  en: {
    dir: 'ltr',
    title: 'Featured works',
    hint: 'Scroll sideways with the wheel, trackpad or Arrow keys.',
    caption1: 'Photo by Ornella Binni',
    caption2: 'Photo by Tom Byrom',
    caption3: 'Photo by Vladimir Malyav'
  },
  ar: {
    dir: 'rtl',
    title: 'الأعمال المميزة',
    hint: 'مرّر أفقيًا باستخدام العجلة أو لوحة اللمس أو مفاتيح الأسهم.',
    caption1: 'بقلم أورنيلا بيني',
    caption2: 'بقلم توم بايروم',
    caption3: 'بقلم فلاديمير مالياف'
  },
  he: {
    dir: 'rtl',
    title: 'עבודות נבחרות',
    hint: 'גלול לצד עם הגלגל, משטח המגע או מקשי החצים.',
    caption1: 'צילום: אורנלה ביני',
    caption2: 'צילום: טום ביירום',
    caption3: 'צילום: ולדימיר מליאב'
  }
};
language.addEventListener('change', () => {
  const text = translations[language.value];
  region.dir = text.dir;
  region.lang = language.value;
  root.querySelectorAll('[data-rtl-text]').forEach((element) => {
    element.textContent = text[element.dataset.rtlText];
  });
});
language.disabled = false;
