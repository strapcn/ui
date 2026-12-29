const field = document.getElementById('relative-date');
const resolved = document.getElementById('picker-resolved');
const picker = strapcn.Datepicker.getOrCreateInstance(resolved);
const result = document.getElementById('relative-result');
resolved.addEventListener('change.bs.datepicker', () => {
  result.textContent = resolved.value ? 'Selected ' + resolved.value : '';
});
document.addEventListener(
  'reset',
  (event) => {
    if (event.target !== field.form) return;
    setTimeout(() => {
      if (event.defaultPrevented) return;
      picker.setSelectedDates([]);
      result.textContent = '';
    }, 0);
  },
  { capture: true }
);
function resolve() {
  const value = field.value.trim().toLowerCase();
  const day = new Date();
  const offsets = { today: 0, tomorrow: 1, 'next week': 7 };
  const count = /^in (\d{1,3}) days?$/.exec(value);
  const weekday = /^next (sunday|monday|tuesday|wednesday|thursday|friday|saturday)$/.exec(value);
  let days = Object.hasOwn(offsets, value) ? offsets[value] : null;
  if (count) days = Number(count[1]);
  if (weekday) {
    const index = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'].indexOf(weekday[1]);
    // A named weekday belongs to the following Monday-to-Sunday week.
    days = 7 - ((day.getDay() + 6) % 7) + ((index + 6) % 7);
  }
  if (days === null) {
    picker.setSelectedDates([]);
    result.textContent = value ? 'Try tomorrow, next Friday, next week or in 3 days.' : '';
    return;
  }
  day.setDate(day.getDate() + days);
  const iso = [
    day.getFullYear(),
    String(day.getMonth() + 1).padStart(2, '0'),
    String(day.getDate()).padStart(2, '0')
  ].join('-');
  // Drive the same selection and month navigation as a manual edit.
  resolved.value = iso;
  resolved.dispatchEvent(new Event('input', { bubbles: true }));
  result.textContent = 'Selected ' + iso;
}
field.addEventListener('input', resolve);
document.getElementById('resolve-date').addEventListener('click', resolve);
