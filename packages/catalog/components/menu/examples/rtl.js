const root = document.querySelector('#menu-rtl-example');
const language = root.querySelector('#menu-rtl-language');
const menu = root.querySelector('#menu-rtl');
const translations = {
  en: {
    view: 'View',
    status: 'Status bar',
    activity: 'Activity bar',
    panel: 'Panel',
    place: 'Position',
    top: 'Top',
    bottom: 'Bottom',
    right: 'Right',
    left: 'Left',
    exit: 'Log out',
    dir: 'ltr',
    trigger: 'Open menu',
    header: 'Account',
    profile: 'Profile',
    billing: 'Billing',
    settings: 'Settings',
    team: 'Team',
    invite: 'Invite users',
    email: 'Email',
    message: 'Message',
    create: 'New Team'
  },
  ar: {
    view: 'عرض',
    status: 'شريط الحالة',
    activity: 'شريط النشاط',
    panel: 'اللوحة',
    place: 'الموضع',
    top: 'أعلى',
    bottom: 'أسفل',
    right: 'يمين',
    left: 'يسار',
    exit: 'تسجيل الخروج',
    dir: 'rtl',
    trigger: 'فتح القائمة',
    header: 'الحساب',
    profile: 'الملف الشخصي',
    billing: 'الفواتير',
    settings: 'الإعدادات',
    team: 'الفريق',
    invite: 'دعوة المستخدمين',
    email: 'بريد إلكتروني',
    message: 'رسالة',
    create: 'فريق جديد'
  },
  he: {
    view: 'תצוגה',
    status: 'שורת מצב',
    activity: 'סרגל פעילות',
    panel: 'חלונית',
    place: 'מיקום',
    top: 'למעלה',
    bottom: 'למטה',
    right: 'ימין',
    left: 'שמאל',
    exit: 'יציאה',
    dir: 'rtl',
    trigger: 'פתח תפריט',
    header: 'חשבון',
    profile: 'פרופיל',
    billing: 'חיוב',
    settings: 'הגדרות',
    team: 'צוות',
    invite: 'הזמנת משתמשים',
    email: 'דוא״ל',
    message: 'הודעה',
    create: 'צוות חדש'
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
