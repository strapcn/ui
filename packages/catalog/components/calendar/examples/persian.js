const form = document.getElementById('persian-calendar');
const field = form.elements.day;
const calendar = form.querySelector('[data-calendar]');
const days = form.querySelector('#persian-days');
const title = form.querySelector('#persian-title');
const [previous, next] = calendar.querySelectorAll('button');

// Work with whole UTC days so daylight saving cannot shift a submitted date.
const unit = 86400000;
const dateFormat = (options) => new Intl.DateTimeFormat('fa-IR', { calendar: 'persian', timeZone: 'UTC', ...options });
const month = dateFormat({ month: 'long' });
const year = dateFormat({ year: 'numeric' });
const label = dateFormat({ dateStyle: 'full' });
const digits = dateFormat({ day: 'numeric' });
const number = dateFormat({ day: 'numeric', numberingSystem: 'latn' });
const index = (date) => Number(number.format(date)) - 1;
const first = (date) => date - index(date) * unit;
const weekday = (date) => (new Date(date).getUTCDay() + 1) % 7;
let cursor = Date.parse(field.value);

function shift(direction) {
  const start = first(cursor);
  const target = first(start + (direction > 0 ? 32 : -1) * unit);
  const end = first(target + 32 * unit) - unit;
  return Math.min(target + index(cursor) * unit, end);
}

function render(focus = false) {
  const start = first(cursor);
  const heading = month.format(cursor) + ' ' + year.format(cursor);
  if (title.textContent !== heading) title.textContent = heading;
  const buttons = [];
  for (let i = -weekday(start); i < 42 - weekday(start); i++) {
    const date = start + i * unit;
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'btn-text';
    if (first(date) !== start) button.classList.add('fg-2');
    button.textContent = digits.format(date);
    button.setAttribute('aria-label', label.format(date));
    button.setAttribute('aria-pressed', String(date === Date.parse(field.value)));
    button.tabIndex = date === cursor ? 0 : -1;
    button.addEventListener('click', () => {
      cursor = date;
      field.value = new Date(date).toISOString().slice(0, 10);
      render(true);
      field.dispatchEvent(new Event('change', { bubbles: true }));
    });
    buttons.push(button);
  }
  const weeks = [];
  for (let i = 0; i < buttons.length; i += 7) {
    const row = document.createElement('div');
    row.setAttribute('role', 'row');
    for (const day of buttons.slice(i, i + 7)) {
      const cell = document.createElement('div');
      cell.setAttribute('role', 'gridcell');
      cell.setAttribute('aria-selected', day.getAttribute('aria-pressed'));
      cell.append(day);
      row.append(cell);
    }
    weeks.push(row);
  }
  days.replaceChildren(...weeks);
  if (focus) days.querySelector('[tabindex="0"]').focus();
}

if (month.resolvedOptions().calendar === 'persian') {
  previous.addEventListener('click', () => {
    cursor = shift(-1);
    render();
  });
  next.addEventListener('click', () => {
    cursor = shift(1);
    render();
  });
  days.addEventListener('keydown', (event) => {
    const offset = {
      ArrowLeft: 1,
      ArrowRight: -1,
      ArrowUp: -7,
      ArrowDown: 7,
      Home: -weekday(cursor),
      End: 6 - weekday(cursor)
    };
    if (event.key === 'PageUp') cursor = shift(-1);
    else if (event.key === 'PageDown') cursor = shift(1);
    else if (Object.hasOwn(offset, event.key)) cursor += offset[event.key] * unit;
    else return;
    event.preventDefault();
    render(true);
  });
  form.addEventListener('reset', (event) =>
    setTimeout(() => {
      if (event.defaultPrevented) return;
      cursor = Date.parse(field.value);
      render();
    }, 0)
  );
  render();
  field.hidden = true;
  calendar.hidden = false;
}
