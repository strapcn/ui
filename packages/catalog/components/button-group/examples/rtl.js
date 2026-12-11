const root = document.querySelector('#button-group-rtl-example');
const language = root.querySelector('#button-group-rtl-language');
const controls = root.querySelector('[data-rtl-controls]');
controls.querySelector('[data-bs-toggle="menu"]').addEventListener('shown.bs.menu', () => {
  controls.querySelector('.menu > .menu-item').focus();
});
controls.addEventListener('pointerover', (event) => {
  const item = event.target.closest('.menu-item');
  if (item && event.pointerType !== 'touch' && !item.contains(event.relatedTarget)) item.focus({ preventScroll: true });
});
controls.addEventListener(
  'click',
  (event) => {
    const trigger = event.target.closest('.submenu > .menu-item');
    if (event.pointerType === 'mouse' && trigger?.getAttribute('aria-expanded') === 'true') {
      event.preventDefault();
      event.stopPropagation();
      return;
    }
    const item = event.target.closest('[role="menuitemradio"]');
    if (!item) return;
    item.parentElement.querySelectorAll('[role="menuitemradio"]').forEach((option) => {
      option.setAttribute('aria-checked', String(option === item));
    });
  },
  { capture: true }
);
const labels = {
  en: {
    dir: 'ltr',
    archive: 'Archive',
    report: 'Report',
    snooze: 'Snooze',
    read: 'Mark as Read',
    calendar: 'Add to Calendar',
    list: 'Add to List',
    label: 'Label As...',
    personal: 'Personal',
    work: 'Work',
    other: 'Other',
    trash: 'Trash',
    back: 'Go Back',
    more: 'More Options',
    message: 'Message actions',
    navigation: 'Navigation',
    moreActions: 'Snooze and more actions'
  },
  ar: {
    dir: 'rtl',
    archive: 'أرشفة',
    report: 'تقرير',
    snooze: 'تأجيل',
    read: 'وضع علامة كمقروء',
    calendar: 'إضافة إلى التقويم',
    list: 'إضافة إلى القائمة',
    label: 'تصنيف كـ...',
    personal: 'شخصي',
    work: 'عمل',
    other: 'آخر',
    trash: 'سلة المهملات',
    back: 'العودة',
    more: 'المزيد من الخيارات',
    message: 'إجراءات الرسالة',
    navigation: 'التنقل',
    moreActions: 'التأجيل والمزيد من الإجراءات'
  },
  he: {
    dir: 'rtl',
    archive: 'ארכיון',
    report: 'דוח',
    snooze: 'דחה',
    read: 'סמן כנקרא',
    calendar: 'הוסף ליומן',
    list: 'הוסף לרשימה',
    label: 'תייג כ...',
    personal: 'אישי',
    work: 'עבודה',
    other: 'אחר',
    trash: 'פח',
    back: 'חזרה',
    more: 'אפשרויות נוספות',
    message: 'פעולות הודעה',
    navigation: 'ניווט',
    moreActions: 'דחייה ופעולות נוספות'
  }
};
language.addEventListener('change', () => {
  const text = labels[language.value];
  controls.dir = text.dir;
  controls.lang = language.value;
  controls.querySelectorAll('[data-rtl-label]').forEach((element) => {
    element.textContent = text[element.dataset.rtlLabel];
  });
  controls.querySelectorAll('[data-rtl-group]').forEach((element) => {
    element.setAttribute('aria-label', text[element.dataset.rtlGroup]);
  });
  controls.querySelector('[data-rtl-back]').setAttribute('aria-label', text.back);
  controls.querySelector('[data-rtl-more]').setAttribute('aria-label', text.more);
  controls.querySelector('[data-rtl-menu]').setAttribute('aria-label', text.more);
  controls.querySelector('[data-rtl-label-menu]').setAttribute('aria-label', text.label);
});
language.disabled = false;
