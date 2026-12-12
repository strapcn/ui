const root = document.getElementById('tooltip-rtl-example');
const language = root.querySelector('select');
const labels = {
  en: ['Left', 'Top', 'Bottom', 'Right', 'Inline start', 'Inline end'],
  ar: ['يسار', 'أعلى', 'أسفل', 'يمين', 'بداية السطر', 'نهاية السطر'],
  he: ['שמאל', 'למעלה', 'למטה', 'ימין', 'תחילת השורה', 'סוף השורה']
};
const title = { en: 'Additional information', ar: 'معلومات إضافية', he: 'מידע נוסף' };
const buttons = [...root.querySelectorAll('[data-side]')];
root.addEventListener('shown.bs.tooltip', (event) => {
  const tip = document.getElementById(event.target.getAttribute('aria-describedby'));
  if (tip) {
    tip.lang = root.lang;
    tip.dir = root.dir;
  }
});
language.addEventListener('change', () => {
  const lang = language.value;
  const rtl = lang !== 'en';
  root.lang = lang;
  root.dir = rtl ? 'rtl' : 'ltr';
  buttons.forEach((button, index) => {
    StrapCN.Tooltip.getInstance(button)?.dispose();
    button.textContent = labels[lang][index];
    if (button.dataset.side === 'inline-start') button.dataset.bsPlacement = rtl ? 'right' : 'left';
    if (button.dataset.side === 'inline-end') button.dataset.bsPlacement = rtl ? 'left' : 'right';
    button.dataset.bsTitle = title[lang];
    StrapCN.init(button);
  });
});
language.disabled = false;
