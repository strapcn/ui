const root = document.querySelector('#alert-rtl-example');
const language = root.querySelector('#alert-rtl-language');
const alerts = root.querySelector('[data-rtl-alerts]');
const messages = {
  en: {
    title1: 'Payment successful',
    description1: 'Your payment of $29.99 has been processed. A receipt has been sent to your email address.',
    title2: 'New feature available',
    description2: "We've added dark mode support. You can enable it in your account settings."
  },
  ar: {
    title1: 'تم الدفع بنجاح',
    description1: 'تمت معالجة دفعتك البالغة 29.99 دولارًا. تم إرسال إيصال إلى عنوان بريدك الإلكتروني.',
    title2: 'ميزة جديدة متاحة',
    description2: 'لقد أضفنا دعم الوضع الداكن. يمكنك تفعيله في إعدادات حسابك.'
  },
  he: {
    title1: 'התשלום בוצע בהצלחה',
    description1: 'התשלום בסך 29.99 דולר עובד. קבלה נשלחה לכתובת הדוא״ל שלך.',
    title2: 'תכונה חדשה זמינה',
    description2: 'נוספה תמיכה במצב כהה. ניתן להפעיל אותו בהגדרות החשבון.'
  }
};
language.addEventListener('change', () => {
  alerts.dir = language.value === 'en' ? 'ltr' : 'rtl';
  alerts.lang = language.value;
  alerts.querySelectorAll('[data-rtl-text]').forEach((element) => {
    element.textContent = messages[language.value][element.dataset.rtlText];
  });
});
language.disabled = false;
