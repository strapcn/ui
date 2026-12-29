const root = document.querySelector('#input-group-rtl-example');
const language = root.querySelector('#input-group-rtl-language');
const group = root.querySelector('[data-input-group-rtl]');
const translations = {
  en: { dir: 'ltr', label: 'Email address' },
  ar: { dir: 'rtl', label: 'البريد الإلكتروني' },
  he: { dir: 'rtl', label: 'כתובת אימייל' }
};
language.addEventListener('change', () => {
  const text = translations[language.value];
  group.dir = text.dir;
  group.lang = language.value;
  group.querySelector('[data-rtl-text="label"]').textContent = text.label;
});
language.disabled = false;

const message = group.querySelector('textarea');
const post = group.querySelector('button');
const preview = group.querySelector('[role=status]');
const sync = () => {
  const [search, total, loading, body, action] = {
    ar: ['بحث', '12 نتيجة', 'جارٍ التحميل', 'رسالة', 'نشر'],
    en: ['Search', '12 results', 'Loading', 'Message', 'Post'],
    he: ['חיפוש', '12 תוצאות', 'טוען', 'הודעה', 'פרסום']
  }[language.value];
  group.querySelector('[data-search]').setAttribute('aria-label', search);
  group.querySelector('[data-total]').textContent = total;
  group.querySelector('[data-waiting]').setAttribute('aria-label', loading);
  message.setAttribute('aria-label', body);
  post.textContent = action;
  group.querySelector('output').value = message.value.length + '/' + message.maxLength;
  post.disabled = !message.value.trim();
};
post.addEventListener('click', () => {
  preview.hidden = false;
  preview.textContent = message.value;
  message.value = '';
  sync();
  message.focus();
});
message.addEventListener('input', sync);
language.addEventListener('change', sync);
sync();
