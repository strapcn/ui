const root = document.getElementById('project-languages');
const language = root.querySelector('select');
const content = root.querySelector('[data-content]');
const labels = {
  ar: [
    'نظرة عامة',
    'التحليلات',
    'التقارير',
    'الإعدادات',
    'راجع أحدث الأنشطة في مشاريعك.',
    'زادت الزيارات هذا الشهر بنسبة ٢٥٪.',
    'خمسة تقارير جاهزة للمراجعة.',
    'عدّل تفضيلات مساحة العمل.'
  ],
  he: [
    'סקירה',
    'ניתוח',
    'דוחות',
    'הגדרות',
    'עדכונים אחרונים על הפרויקטים שלך.',
    'מספר הביקורים עלה החודש ב־25%.',
    'חמישה דוחות מוכנים לבדיקה.',
    'עריכת העדפות סביבת העבודה.'
  ],
  en: [
    'Overview',
    'Analytics',
    'Reports',
    'Settings',
    'Review recent activity across your projects.',
    'Visits increased by 25% this month.',
    'Five reports are ready for review.',
    'Edit your workspace preferences.'
  ]
};
function translate() {
  const lang = language.value;
  content.dir = lang === 'en' ? 'ltr' : 'rtl';
  content.lang = lang;
  for (const node of content.querySelectorAll('[data-label]')) {
    node.textContent = labels[lang][node.dataset.label];
  }
}
language.addEventListener('change', translate);
language.disabled = false;
