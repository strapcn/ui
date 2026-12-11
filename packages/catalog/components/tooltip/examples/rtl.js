const root = document.querySelector('#tooltip-rtl-example');
const language = root.querySelector('#tooltip-rtl-language');
const trigger = root.querySelector('#tooltip-rtl-trigger');
const translations = {
  en: { dir: 'ltr', trigger: 'Hover me', title: 'Additional information' },
  ar: { dir: 'rtl', trigger: 'مرّر المؤشر', title: 'معلومات إضافية' },
  he: { dir: 'rtl', trigger: 'רחף כאן', title: 'מידע נוסף' }
};
trigger.addEventListener('shown.bs.tooltip', () => {
  const tooltip = document.querySelector('.tooltip.show');
  if (!tooltip) return;
  tooltip.dir = trigger.dir;
  tooltip.lang = trigger.lang;
});
language.addEventListener('change', () => {
  const text = translations[language.value];
  trigger.textContent = text.trigger;
  trigger.dir = text.dir;
  trigger.lang = language.value;
  trigger.setAttribute('data-bs-title', text.title);
  StrapCN.Tooltip.getInstance(trigger)?.dispose();
  StrapCN.init(trigger);
});
language.disabled = false;
