const root = document.querySelector('#scroll-rtl-example');
const language = root.querySelector('#scroll-rtl-language');
const region = root.querySelector('#scroll-rtl-region');
const translations = {
  en: {
    dir: 'ltr',
    title: 'Featured works',
    hint: 'Scroll sideways with Shift + wheel, trackpad or Arrow keys.',
    caption1: 'Photo by Ornella Binni',
    caption2: 'Photo by Tom Byrom',
    caption3: 'Photo by Vladimir Malyavko'
  },
  ar: {
    dir: 'rtl',
    title: 'الأعمال المميزة',
    hint: 'مرّر أفقيًا باستخدام Shift مع العجلة أو لوحة اللمس أو مفاتيح الأسهم.',
    caption1: 'بقلم أورنيلا بيني',
    caption2: 'بقلم توم بايروم',
    caption3: 'بقلم فلاديمير ماليافكو'
  },
  he: {
    dir: 'rtl',
    title: 'עבודות נבחרות',
    hint: 'גלול לצד עם Shift והגלגל, משטח המגע או מקשי החצים.',
    caption1: 'צילום: אורנלה ביני',
    caption2: 'צילום: טום ביירום',
    caption3: 'צילום: ולדימיר מליאבקו'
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
