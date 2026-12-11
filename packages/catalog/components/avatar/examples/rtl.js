const root = document.querySelector('#avatar-rtl-example');
const language = root.querySelector('select');
const avatars = root.querySelector('[data-avatar-rtl]');
const translations = {
  en: {
    dir: 'ltr',
    group: 'Team members',
    count: '3 more members',
    value: '+3',
    chris: '@shadcn',
    lee: '@maxleiter',
    emma: '@evilrabbit',
    online: '@evilrabbit, online'
  },
  ar: {
    dir: 'rtl',
    group: 'أعضاء الفريق',
    count: 'ثلاثة أعضاء آخرين',
    value: '+٣',
    chris: '@shadcn',
    lee: '@maxleiter',
    emma: '@evilrabbit',
    online: '@evilrabbit، متاح'
  },
  he: {
    dir: 'rtl',
    group: 'חברי הצוות',
    count: 'שלושה חברים נוספים',
    value: '+3',
    chris: '@shadcn',
    lee: '@maxleiter',
    emma: '@evilrabbit',
    online: '@evilrabbit, מחובר'
  }
};
language.addEventListener('change', () => {
  const text = translations[language.value];
  avatars.dir = text.dir;
  avatars.lang = language.value;
  avatars
    .querySelectorAll('[data-avatar-label]')
    .forEach((avatar) => avatar.setAttribute('aria-label', text[avatar.dataset.avatarLabel]));
  avatars.querySelector('.avatar-group').setAttribute('aria-label', text.group);
  const more = avatars.querySelector('.avatar-group-count');
  more.setAttribute('aria-label', text.count);
  more.textContent = text.value;
});
language.disabled = false;
