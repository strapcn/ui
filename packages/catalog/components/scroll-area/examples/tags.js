const language = document.querySelector('#tags-language');
const title = document.querySelector('#version-tags-title');
const list = title.closest('[role=region]');
language.addEventListener('change', () => {
  list.lang = language.value;
  list.dir = language.value === 'en' ? 'ltr' : 'rtl';
  title.textContent = { en: 'Tags', ar: 'العلامات', he: 'תגיות' }[language.value];
});
language.disabled = false;
