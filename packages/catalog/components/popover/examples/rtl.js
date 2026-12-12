const root = document.getElementById('popover-rtl-example');
const language = root.querySelector('select');
const labels = {
  en: ['Left', 'Top', 'Bottom', 'Right', 'Inline start', 'Inline end'],
  ar: ['يسار', 'أعلى', 'أسفل', 'يمين', 'بداية السطر', 'نهاية السطر'],
  he: ['שמאל', 'למעלה', 'למטה', 'ימין', 'תחילת השורה', 'סוף השורה']
};
const title = { en: 'Additional information', ar: 'معلومات إضافية', he: 'מידע נוסף' };
const buttons = [...root.querySelectorAll('[data-side]')];

language.addEventListener('change', () => {
  const lang = language.value;
  const rtl = lang !== 'en';
  root.lang = lang;
  root.dir = rtl ? 'rtl' : 'ltr';
  buttons.forEach((button, index) => {
    strapcn.InteractivePopover.getInstance(button)?.dispose();
    button.textContent = labels[lang][index];
    if (button.dataset.side === 'inline-start') button.dataset.bsPlacement = rtl ? 'right' : 'left';
    if (button.dataset.side === 'inline-end') button.dataset.bsPlacement = rtl ? 'left' : 'right';
    const panel = root.querySelector(button.dataset.bsTarget);
    strapcn.init(button);
    panel.lang = lang;
    panel.dir = root.dir;
    panel.querySelector('h3').textContent = title[lang];
    panel.querySelector('.popover-body').textContent = labels[lang][index];
  });
});
language.disabled = false;
