const chart = document.querySelector('#quarter-visits');
const series = chart.querySelectorAll('[data-series]');
const period = chart.querySelector('select');
const bars = chart.querySelector('[data-bars]');
const body = chart.querySelector('tbody');
const output = chart.querySelector('output');
// Render the same records that are readable without JavaScript.
const days = Array.from(body.rows, (row) => ({
  row,
  label: row.cells[0].textContent.trim(),
  desktop: Number(row.cells[1].textContent),
  mobile: Number(row.cells[2].textContent)
}));
let device = 'desktop';
function draw() {
  const visible = days.slice(-Number(period.value));
  for (const button of series) {
    const key = button.dataset.series;
    button.setAttribute('aria-pressed', String(device === key));
    button.querySelector('strong').textContent = visible
      .reduce((sum, day) => sum + day[key], 0)
      .toLocaleString('en-US');
  }
  const scale = Math.max(...visible.flatMap((day) => [day.desktop, day.mobile]));
  body.replaceChildren(...visible.map((day) => day.row));
  bars.replaceChildren();
  visible.forEach((day, index) => {
    const bar = document.createElement('button');
    bar.type = 'button';
    bar.dataset.day = day.label;
    bar.tabIndex = index === 0 ? 0 : -1;
    const label = day.label + ' · ' + device + ' · ' + day[device];
    bar.setAttribute('aria-label', label);
    bar.style.setProperty('--amount', (100 * day[device]) / scale + '%');
    const describe = () => {
      output.value = label;
    };
    if (index === 0) describe();
    bar.addEventListener('pointerenter', describe);
    bar.addEventListener('click', describe);
    bar.addEventListener('focus', () => {
      bars.querySelector('[tabindex="0"]').tabIndex = -1;
      bar.tabIndex = 0;
      describe();
    });
    bar.addEventListener('keydown', (event) => {
      const step = bars.matches(':dir(rtl)') ? -1 : 1;
      const target = { Home: 0, End: visible.length - 1, ArrowRight: index + step, ArrowLeft: index - step }[event.key];
      if (target === undefined) return;
      event.preventDefault();
      bars.children[target]?.focus();
    });
    bars.append(bar);
  });
}
for (const button of series)
  button.addEventListener('click', () => {
    device = button.dataset.series;
    draw();
  });
period.addEventListener('change', draw);
document.addEventListener(
  'reset',
  (event) => {
    if (event.target !== period.form) return;
    setTimeout(() => {
      if (event.defaultPrevented) return;
      device = 'desktop';
      draw();
    }, 0);
  },
  { capture: true }
);
draw();
chart.querySelector('header [role="group"]').hidden = period.hidden = bars.hidden = false;
