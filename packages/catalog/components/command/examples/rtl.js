const root = document.querySelector('#command-rtl-example');
const language = root.querySelector('#command-rtl-language');
const command = root.querySelector('#command-rtl');
const status = root.querySelector('#command-rtl-status');
const translations = {
  en: {
    dir: 'ltr',
    suggestions: 'Suggestions',
    settings: 'Settings',
    calendar: 'Calendar',
    emoji: 'Search Emoji',
    calculator: 'Calculator',
    profile: 'Profile',
    billing: 'Billing',
    settingsItem: 'Settings',
    placeholder: 'Type a command or search...',
    label: 'Search commands',
    empty: 'No results found.',
    status: 'No command selected.'
  },
  ar: {
    dir: 'rtl',
    suggestions: 'اقتراحات',
    settings: 'الإعدادات',
    calendar: 'التقويم',
    emoji: 'البحث عن الرموز التعبيرية',
    calculator: 'الآلة الحاسبة',
    profile: 'الملف الشخصي',
    billing: 'الفوترة',
    settingsItem: 'الإعدادات',
    placeholder: 'اكتب أمرًا أو ابحث...',
    label: 'ابحث في الأوامر',
    empty: 'لم يتم العثور على نتائج.',
    status: 'لم يتم اختيار أمر.'
  },
  he: {
    dir: 'rtl',
    suggestions: 'הצעות',
    settings: 'הגדרות',
    calendar: 'לוח שנה',
    emoji: "חפש אמוג'י",
    calculator: 'מחשבון',
    profile: 'פרופיל',
    billing: 'חיוב',
    settingsItem: 'הגדרות',
    placeholder: 'הקלד פקודה או חפש...',
    label: 'חיפוש פקודות',
    empty: 'לא נמצאו תוצאות.',
    status: 'לא נבחרה פקודה.'
  }
};
language.addEventListener('change', () => {
  const text = translations[language.value];
  command.dir = text.dir;
  command.lang = language.value;
  command.querySelectorAll('[data-command-text]').forEach((element) => {
    element.textContent = text[element.dataset.commandText];
  });
  const input = command.querySelector('[data-command-input]');
  input.placeholder = text.placeholder;
  input.setAttribute('aria-label', text.label);
  command.querySelector('[data-command-empty]').textContent = text.empty;
  status.textContent = text.status;
  strapcn.Command.getOrCreateInstance(command).filter();
});
language.disabled = false;
