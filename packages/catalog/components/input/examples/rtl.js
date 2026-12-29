const root = document.querySelector('#form-control-rtl-example');
const language = root.querySelector('#form-control-rtl-language');
const group = root.querySelector('[data-form-control-rtl]');
const translations = {
  en: {
    dir: 'ltr',
    label: 'Email',
    description: 'We will never share your email with anyone.',
    status: 'Status',
    placeholder: 'Select status',
    todo: 'Todo',
    cancelled: 'Cancelled',
    feedback: 'Your feedback helps us improve...',
    hint: 'Share your thoughts about our service.',
    progress: 'In Progress',
    done: 'Done',
    comments: 'Comments'
  },
  ar: {
    dir: 'rtl',
    label: 'البريد الإلكتروني',
    description: 'لن نشارك بريدك الإلكتروني مع أي شخص.',
    status: 'الحالة',
    placeholder: 'اختر الحالة',
    todo: 'مهام',
    cancelled: 'ملغي',
    feedback: 'تعليقاتك تساعدنا على التحسين...',
    hint: 'شاركنا أفكارك حول خدمتنا.',
    progress: 'قيد التنفيذ',
    done: 'منجز',
    comments: 'التعليقات'
  },
  he: {
    dir: 'rtl',
    label: 'כתובת אימייל',
    description: 'לעולם לא נשתף את כתובת האימייל שלך.',
    status: 'מצב',
    placeholder: 'בחירת מצב',
    todo: 'לביצוע',
    cancelled: 'בוטל',
    feedback: 'המשוב שלך עוזר לנו להשתפר...',
    hint: 'שתפו אותנו בחוות דעתכם על השירות.',
    progress: 'בתהליך',
    done: 'הושלם',
    comments: 'הערות'
  }
};
language.addEventListener('change', () => {
  const text = translations[language.value];
  group.dir = text.dir;
  group.lang = language.value;
  group.querySelector('textarea').placeholder = text.feedback;
  group.querySelectorAll('[data-rtl-text]').forEach((element) => {
    element.textContent = text[element.dataset.rtlText];
  });
});
language.disabled = false;
