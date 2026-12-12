const root = document.querySelector('#aspect-ratio-rtl-example');
const language = root.querySelector('select');
const figure = root.querySelector('figure');
const captions = {
  en: ['ltr', 'A beautiful landscape', 'Abstract geometric landscape'],
  ar: ['rtl', 'منظر طبيعي جميل', 'منظر هندسي تجريدي'],
  he: ['rtl', 'נוף יפה', 'נוף גיאומטרי מופשט']
};
language.addEventListener('change', () => {
  const [direction, caption, alternative] = captions[language.value];
  figure.dir = direction;
  figure.lang = language.value;
  figure.querySelector('figcaption').textContent = caption;
  figure.querySelector('img').alt = alternative;
});
language.disabled = false;
