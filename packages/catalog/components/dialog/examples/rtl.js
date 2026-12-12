(() => {
  const root = document.querySelector('#dialog-rtl-example');
  const language = root.querySelector('#dialog-rtl-language');
  const dialog = root.querySelector('#rtl-dialog');
  const translations = {
    en: {
      close: 'Close profile editor',
      dir: 'ltr',
      trigger: 'Edit profile',
      title: 'Profile details',
      description: 'Update the details shown to other members of your workspace.',
      nameLabel: 'Display name',
      accountLabel: 'Account name',
      cancel: 'Cancel',
      save: 'Save changes'
    },
    ar: {
      close: 'إغلاق محرر الملف الشخصي',
      dir: 'rtl',
      trigger: 'تعديل الملف الشخصي',
      title: 'تفاصيل الملف الشخصي',
      description: 'حدّث التفاصيل التي تظهر لأعضاء مساحة العمل.',
      nameLabel: 'الاسم المعروض',
      accountLabel: 'اسم الحساب',
      cancel: 'إلغاء',
      save: 'حفظ التغييرات'
    },
    he: {
      close: 'סגירת עורך הפרופיל',
      dir: 'rtl',
      trigger: 'עריכת פרופיל',
      title: 'פרטי הפרופיל',
      description: 'עדכן את הפרטים שמוצגים לחברי סביבת העבודה.',
      nameLabel: 'שם תצוגה',
      accountLabel: 'שם חשבון',
      cancel: 'ביטול',
      save: 'שמור שינויים'
    }
  };
  language.addEventListener('change', () => {
    const text = translations[language.value];
    dialog.querySelector('.btn-close').setAttribute('aria-label', text.close);
    dialog.dir = text.dir;
    root.dir = dialog.dir;
    root.lang = language.value;
    dialog.lang = language.value;
    root.querySelectorAll('[data-rtl-text]').forEach((element) => {
      element.textContent = text[element.dataset.rtlText];
    });
  });
  dialog.addEventListener('show.bs.dialog', () => {
    const name = dialog.querySelector('input[autofocus]');
    name.setSelectionRange(name.value.length, name.value.length);
  });
  language.disabled = false;
})();
