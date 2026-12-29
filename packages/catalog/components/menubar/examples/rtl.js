const root = document.querySelector('#menubar-rtl-example');
const language = root.querySelector('#menubar-rtl-language');
const menubar = root.querySelector('.menubar');
const menus = root.querySelectorAll('.menu');
const translations = {
  en: {
    dir: 'ltr',
    file: 'File',
    edit: 'Edit',
    view: 'View',
    profiles: 'Profiles',
    label: 'Editor menubar',
    tab: 'New tab',
    window: 'New window',
    privateWindow: 'New incognito window',
    share: 'Share',
    print: 'Print…',
    mail: 'Email',
    messages: 'Messages',
    undo: 'Undo',
    redo: 'Redo',
    find: 'Find',
    next: 'Find next',
    previous: 'Find previous',
    cut: 'Cut',
    copy: 'Copy',
    paste: 'Paste',
    bookmarks: 'Bookmarks bar',
    urls: 'Full URLs',
    reload: 'Reload',
    force: 'Force reload',
    screen: 'Toggle fullscreen',
    sidebar: 'Hide sidebar',
    andy: 'Andy',
    ben: 'Benoit',
    luis: 'Luis',
    change: 'Edit…',
    add: 'Add profile…'
  },
  ar: {
    dir: 'rtl',
    file: 'ملف',
    edit: 'تحرير',
    view: 'عرض',
    profiles: 'الأشخاص',
    label: 'قائمة المحرر',
    tab: 'تبويب جديد',
    window: 'نافذة جديدة',
    privateWindow: 'نافذة التصفح المتخفي الجديدة',
    share: 'مشاركة',
    print: 'طباعة…',
    mail: 'بريد إلكتروني',
    messages: 'رسائل',
    undo: 'تراجع',
    redo: 'إعادة',
    find: 'بحث',
    next: 'البحث عن التالي',
    previous: 'البحث عن السابق',
    cut: 'قص',
    copy: 'نسخ',
    paste: 'لصق',
    bookmarks: 'شريط الإشارات المرجعية',
    urls: 'عناوين URL الكاملة',
    reload: 'إعادة تحميل',
    force: 'فرض إعادة تحميل الصفحة',
    screen: 'تبديل وضع ملء الشاشة',
    sidebar: 'إخفاء الشريط الجانبي',
    andy: 'آندي',
    ben: 'بينوا',
    luis: 'لويس',
    change: 'تحرير…',
    add: 'إضافة ملف شخصي جديد...'
  },
  he: {
    dir: 'rtl',
    file: 'קובץ',
    edit: 'עריכה',
    view: 'תצוגה',
    profiles: 'פרופילים',
    label: 'תפריט העורך',
    tab: 'כרטיסייה חדשה',
    window: 'חלון חדש',
    privateWindow: 'חלון גלישה בסתר',
    share: 'שיתוף',
    print: 'הדפסה…',
    mail: 'דואר אלקטרוני',
    messages: 'הודעות',
    undo: 'ביטול',
    redo: 'ביצוע חוזר',
    find: 'חיפוש',
    next: 'חפש את הבא',
    previous: 'חפש את הקודם',
    cut: 'גזירה',
    copy: 'העתקה',
    paste: 'הדבקה',
    bookmarks: 'סרגל סימניות',
    urls: 'כתובות מלאות',
    reload: 'טעינה מחדש',
    force: 'רענון מלא',
    screen: 'מסך מלא',
    sidebar: 'הסתרת סרגל הצד',
    andy: 'אנדי',
    ben: 'בנואה',
    luis: 'לואיס',
    change: 'עריכה…',
    add: 'הוספת פרופיל…'
  }
};
language.addEventListener('change', () => {
  const text = translations[language.value];
  menubar.dir = text.dir;
  menubar.lang = language.value;
  menus.forEach((menu) => {
    menu.dir = text.dir;
    menu.lang = language.value;
  });
  root.querySelectorAll('[data-rtl-text]').forEach((element) => {
    element.textContent = text[element.dataset.rtlText];
  });
  root.querySelectorAll('[data-rtl-aria]').forEach((element) => {
    element.setAttribute('aria-label', text[element.dataset.rtlAria]);
  });
});
language.disabled = false;
