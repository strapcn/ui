for (const group of document.querySelectorAll('[data-toggle-group]:not([data-ready])')) {
  group.dataset.ready = '';
  const buttons = [...group.querySelectorAll('button:not(:disabled)')];
  function setCurrent(button) {
    for (const item of buttons) item.tabIndex = item === button ? 0 : -1;
  }
  group.addEventListener('focusin', (event) => {
    if (buttons.includes(event.target)) setCurrent(event.target);
  });
  group.addEventListener('keydown', (event) => {
    const current = buttons.indexOf(event.target);
    if (current === -1 || event.altKey || event.metaKey || event.ctrlKey) return;
    const vertical = group.hasAttribute('data-vertical');
    const rtl = getComputedStyle(group).direction === 'rtl';
    const next = vertical ? 'ArrowDown' : rtl ? 'ArrowLeft' : 'ArrowRight';
    const previous = vertical ? 'ArrowUp' : rtl ? 'ArrowRight' : 'ArrowLeft';
    let index;
    if (event.key === 'Home') index = 0;
    else if (event.key === 'End') index = buttons.length - 1;
    else if (event.key === next) index = (current + 1) % buttons.length;
    else if (event.key === previous) index = (current + buttons.length - 1) % buttons.length;
    else return;
    event.preventDefault();
    buttons[index].focus();
  });
  if (group.dataset.toggleGroup === 'single') {
    group.addEventListener('click', (event) => {
      const chosen = event.target.closest('button');
      if (!buttons.includes(chosen)) return;
      setCurrent(chosen);
      for (const other of buttons) {
        if (other !== chosen && other.ariaPressed === 'true') strapcn.Button.getOrCreateInstance(other).toggle();
      }
    });
  }
}
const root = document.getElementById('view-languages');
const language = root.querySelector('select');
const content = root.querySelector('[data-content]');
const labels = { ar: ['قائمة', 'شبكة', 'بطاقات'], he: ['רשימה', 'רשת', 'כרטיסים'], en: ['List', 'Grid', 'Cards'] };
function translate() {
  const lang = language.value;
  content.dir = lang === 'en' ? 'ltr' : 'rtl';
  content.lang = lang;
  content
    .querySelector('[role="group"]')
    .setAttribute('aria-label', { ar: 'طريقة العرض', he: 'תצוגה', en: 'View' }[lang]);
  for (const node of content.querySelectorAll('[data-label]')) {
    node.textContent = labels[lang][node.dataset.label];
  }
}
language.addEventListener('change', translate);
translate();
language.disabled = false;
