const root = document.querySelector('#attachment-rtl-example');
const language = root.querySelector('select');
const attachment = root.querySelector('[data-attachment-rtl]');
const text = {
  en: ['ltr', 'Research summary.pdf', 'PDF · 1.4 MB', 'Remove research summary'],
  ar: ['rtl', 'ملخص البحث.pdf', 'PDF · ١٫٤ ميغابايت', 'إزالة ملخص البحث'],
  he: ['rtl', 'סיכום המחקר.pdf', 'PDF · 1.4 מגה־בייט', 'הסרת סיכום המחקר']
};
language.addEventListener('change', () => {
  const [direction, title, description, action] = text[language.value];
  attachment.dir = direction;
  attachment.lang = language.value;
  attachment.querySelector('.chat-attachment-title').textContent = title;
  attachment.querySelector('.chat-attachment-description').textContent = description;
  attachment.querySelector('.chat-attachment-action').setAttribute('aria-label', action);
});
attachment.querySelector('.chat-attachment-action').addEventListener('click', () => {
  attachment.remove();
  language.focus();
});
language.disabled = false;
