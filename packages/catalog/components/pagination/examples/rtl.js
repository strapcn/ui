const root = document.getElementById('pages-languages');
const language = root.querySelector('select');
const content = root.querySelector('[data-content]');
const labels = {
  ar: ['السابق', 'التالي', 'المزيد من الصفحات', 'الصفحة'],
  he: ['הקודם', 'הבא', 'עמודים נוספים', 'עמוד'],
  en: ['Previous', 'Next', 'More pages', 'Page']
};
function translate() {
  const lang = language.value;
  content.dir = lang === 'en' ? 'ltr' : 'rtl';
  content.lang = lang;
  const number = new Intl.NumberFormat(lang === 'ar' ? 'ar-EG' : lang);
  for (const button of content.querySelectorAll('[data-page]')) button.textContent = number.format(button.dataset.page);
  for (const [i, key] of ['previous', 'next'].entries())
    content.querySelector('[data-' + key + ']').setAttribute('aria-label', labels[lang][i]);
  showPage(current);
  for (const node of content.querySelectorAll('[data-label]')) {
    node.textContent = labels[lang][node.dataset.label];
  }
}
language.addEventListener('change', translate);
language.disabled = false;
const pager = document.getElementById('localized-pagination');
const previous = pager.querySelector('[data-previous]');
const next = pager.querySelector('[data-next]');
const numbers = pager.querySelectorAll('[data-page]');
const [before, after] = pager.querySelectorAll('[data-more]');
let current = 2;

function showPage(page) {
  current = page;
  const first = current <= 3 ? 1 : 3;
  const last = first + 2;
  numbers.forEach((button) => {
    const number = Number(button.dataset.page);
    button.parentElement.hidden = number < first || number > last;
    if (number === current) button.setAttribute('aria-current', 'page');
    else button.removeAttribute('aria-current');
  });
  before.hidden = first === 1;
  after.hidden = last === numbers.length;
  const active = document.activeElement;
  previous.disabled = current === 1;
  next.disabled = current === numbers.length;
  if ((active === previous && previous.disabled) || (active === next && next.disabled))
    numbers[current - 1].focus({ preventScroll: true });
  document.getElementById('localized-page').textContent =
    labels[language.value][3] + ' ' + numbers[current - 1].textContent;
}
previous.addEventListener('click', () => showPage(current - 1));
next.addEventListener('click', () => showPage(current + 1));
numbers.forEach((button) => button.addEventListener('click', () => showPage(Number(button.dataset.page))));

translate();
