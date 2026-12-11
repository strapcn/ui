const root = document.querySelector('#otp-rtl-example');
const language = root.querySelector('#otp-rtl-language');
const group = root.querySelector('[data-otp-rtl]');
const input = group.querySelector('[data-otp-input]');
const status = group.querySelector('[data-otp-status]');
const translations = {
  en: { dir: 'ltr', label: 'Verification code', status: 'Enter the verification code.' },
  ar: { dir: 'rtl', label: 'رمز التحقق', status: 'أدخل رمز التحقق.' },
  he: { dir: 'rtl', label: 'קוד אימות', status: 'הזן קוד אימות.' }
};
language.addEventListener('change', () => {
  const text = translations[language.value];
  group.dir = text.dir;
  group.lang = language.value;
  input.setAttribute('aria-label', text.label);
  status.textContent = text.status;
});
language.disabled = false;
