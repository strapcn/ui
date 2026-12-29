const root = document.getElementById('volume-example');
const language = root.querySelector('select');
const group = root.querySelector('.form-range');
alignRangeKeys(group);
language.addEventListener('change', () => {
  group.lang = language.value;
  group.dir = language.value === 'en' ? 'ltr' : 'rtl';
  group
    .querySelector('input')
    .setAttribute('aria-label', { ar: 'مستوى الصوت', he: 'עוצמת קול', en: 'Volume' }[group.lang]);
});
language.disabled = false;
