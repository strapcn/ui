const root = document.querySelector('#bubble-rtl-example');
const language = root.querySelector('#bubble-rtl-language');
const controls = root.querySelector('[data-rtl-controls]');
const labels = {
  en: {
    dir: 'ltr',
    incoming: 'Can you review the changes?',
    outgoing: 'Yes, I will review them now.',
    reaction: 'Thumbs up'
  },
  ar: { dir: 'rtl', incoming: 'هل يمكنك مراجعة التغييرات؟', outgoing: 'نعم، سأراجعها الآن.', reaction: 'إعجاب' },
  he: { dir: 'rtl', incoming: 'אפשר לבדוק את השינויים?', outgoing: 'כן, אבדוק אותם עכשיו.', reaction: 'אהבתי' }
};
language.addEventListener('change', () => {
  const text = labels[language.value];
  controls.dir = text.dir;
  controls.lang = language.value;
  controls.querySelectorAll('[data-rtl-label]').forEach((element) => {
    element.textContent = text[element.dataset.rtlLabel];
  });
  controls.querySelector('[data-rtl-reaction]').setAttribute('aria-label', text.reaction);
});
language.disabled = false;
