const root = document.querySelector('#menu-rtl-example');
const language = root.querySelector('#menu-rtl-language');
const menu = root.querySelector('#menu-rtl');
const translations = {
  en: {
    dir: 'ltr',
    trigger: 'Open menu',
    header: 'Account',
    profile: 'Profile',
    billing: 'Billing',
    settings: 'Settings',
    more: 'More',
    workshop: 'Workshop',
    library: 'Library'
  },
  ar: {
    dir: 'rtl',
    trigger: 'فتح القائمة',
    header: 'الحساب',
    profile: 'الملف الشخصي',
    billing: 'الفواتير',
    settings: 'الإعدادات',
    more: 'المزيد',
    workshop: 'ورشة العمل',
    library: 'المكتبة'
  },
  he: {
    dir: 'rtl',
    trigger: 'פתח תפריט',
    header: 'חשבון',
    profile: 'פרופיל',
    billing: 'חיוב',
    settings: 'הגדרות',
    more: 'עוד',
    workshop: 'סדנה',
    library: 'ספרייה'
  }
};
language.addEventListener('change', () => {
  const text = translations[language.value];
  menu.dir = text.dir;
  root.dir = menu.dir;
  root.lang = language.value;
  menu.lang = language.value;
  root.querySelectorAll('[data-rtl-text]').forEach((element) => {
    element.textContent = text[element.dataset.rtlText];
  });
});
language.disabled = false;
