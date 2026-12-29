const root = document.querySelector('#range-rtl-example');
const language = root.querySelector('#range-rtl-language');
const group = root.querySelector('[data-range-rtl]');
const track = group.querySelector('#range-rtl');
const range = strapcn.Range.getOrCreateInstance(track);
alignRangeKeys(track);
const thumbs = track.querySelectorAll('input');
const output = group.querySelector('[data-rtl-text="value"]');
const translations = {
  en: { dir: 'ltr', label: 'Price range', min: 'Minimum price', max: 'Maximum price' },
  ar: { dir: 'rtl', label: 'نطاق السعر', min: 'الحد الأدنى', max: 'الحد الأقصى' },
  he: { dir: 'rtl', label: 'טווח מחירים', min: 'מינימום', max: 'מקסימום' }
};
track.addEventListener('changed.bs.range', () => {
  output.textContent = range.getValues().join(' - ');
});
function translate() {
  const text = translations[language.value];
  group.dir = text.dir;
  group.lang = language.value;
  group.querySelector('[data-rtl-text="label"]').textContent = text.label;
  thumbs[0].setAttribute('aria-label', text.min);
  thumbs[1].setAttribute('aria-label', text.max);
  range.update();
}
language.addEventListener('change', translate);
document.addEventListener(
  'reset',
  (event) => {
    if (event.target !== language.form) return;
    setTimeout(() => {
      if (!event.defaultPrevented) translate();
    }, 0);
  },
  { capture: true }
);
translate();
language.disabled = false;
