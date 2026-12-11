const root = document.querySelector('#card-rtl-example');
const language = root.querySelector('#card-rtl-language');
const card = root.querySelector('#card-rtl');
const translations = {
  en: {
    dir: 'ltr',
    title: 'Release health',
    description: 'Track readiness across the launch signals.',
    action: 'Refresh',
    checks: 'Checks passed',
    blockers: 'Open blockers',
    footer: 'View report'
  },
  ar: {
    dir: 'rtl',
    title: 'صحة الإصدار',
    description: 'تابع الجاهزية عبر إشارات الإطلاق.',
    action: 'تحديث',
    checks: 'الفحوصات الناجحة',
    blockers: 'العوائق المفتوحة',
    footer: 'عرض التقرير'
  },
  he: {
    dir: 'rtl',
    title: 'בריאות השחרור',
    description: 'עקוב אחר המוכנות לאורך אותות ההשקה.',
    action: 'רענן',
    checks: 'בדיקות שעברו',
    blockers: 'חסמים פתוחים',
    footer: 'הצג דוח'
  }
};
language.addEventListener('change', () => {
  const text = translations[language.value];
  card.dir = text.dir;
  card.lang = language.value;
  root.querySelectorAll('[data-rtl-text]').forEach((element) => {
    element.textContent = text[element.dataset.rtlText];
  });
});
language.disabled = false;
