// The built-in parser accepts ISO and numeric dates. Translate a complete
// month name before the picker checks the date and its availability.
const editor = document.getElementById('date-collection');
const format = new Intl.DateTimeFormat('en-US', { month: 'long' });
const months = Array.from({ length: 12 }, (_, i) => format.format(new Date(2000, i, 1)).toLowerCase());
editor.addEventListener(
  'input',
  (event) => {
    if (event.isComposing) return;
    const match = editor.value.trim().match(/^([a-z]+)\s+(\d{1,2}),\s*(\d{4})$/i);
    if (!match) return;
    const month = months.indexOf(match[1].toLowerCase()) + 1;
    if (month) editor.value = [match[3], String(month).padStart(2, '0'), match[2].padStart(2, '0')].join('-');
  },
  { capture: true }
);
