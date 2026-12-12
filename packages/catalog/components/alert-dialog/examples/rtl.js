const root = document.querySelector('#alert-dialog-rtl-example');
const language = root.querySelector('#alert-dialog-rtl-language');
const dialogs = root.querySelector('[data-rtl-dialogs]');
const messages = {
  en: {
    show: 'Show Dialog',
    showSmall: 'Show Dialog (sm)',
    title: 'Are you absolutely sure?',
    description: 'This action cannot be undone. This will permanently delete your account from our servers.',
    cancel: 'Cancel',
    continue: 'Continue',
    smallTitle: 'Allow accessory to connect?',
    smallDescription: 'Do you want to allow the USB accessory to connect to this device?',
    deny: "Don't allow",
    allow: 'Allow'
  },
  ar: {
    show: 'إظهار الحوار',
    showSmall: 'إظهار الحوار (صغير)',
    title: 'هل أنت متأكد تمامًا؟',
    description: 'لا يمكن التراجع عن هذا الإجراء. سيؤدي هذا إلى حذف حسابك نهائيًا من خوادمنا.',
    cancel: 'إلغاء',
    continue: 'متابعة',
    smallTitle: 'السماح للملحق بالاتصال؟',
    smallDescription: 'هل تريد السماح لملحق USB بالاتصال بهذا الجهاز؟',
    deny: 'عدم السماح',
    allow: 'السماح'
  },
  he: {
    show: 'הצג דיאלוג',
    showSmall: 'הצג דיאלוג (קטן)',
    title: 'האם אתה בטוח לחלוטין?',
    description: 'פעולה זו לא ניתנת לביטול. זה ימחק לצמיתות את החשבון שלך מהשרתים שלנו.',
    cancel: 'ביטול',
    continue: 'המשך',
    smallTitle: 'לאפשר להתקן להתחבר?',
    smallDescription: 'האם אתה רוצה לאפשר להתקן USB להתחבר למכשיר זה?',
    deny: 'אל תאפשר',
    allow: 'אפשר'
  }
};
language.addEventListener('change', () => {
  dialogs.dir = language.value === 'en' ? 'ltr' : 'rtl';
  dialogs.lang = language.value;
  dialogs.querySelectorAll('[data-rtl-text]').forEach((element) => {
    element.textContent = messages[language.value][element.dataset.rtlText];
  });
});
language.disabled = false;
