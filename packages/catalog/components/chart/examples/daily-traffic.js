const card = document.getElementById('traffic');
const stage = card.querySelector('select');
const series = [...card.querySelectorAll('.chart-series button')];
const rows = [...card.querySelectorAll('tbody tr')];
const bars = card.querySelector('.chart-bars');
const legend = card.querySelector('[data-legend]');
const scale =
  Math.ceil(
    Math.max(...rows.flatMap((row) => [Number(row.cells[1].textContent), Number(row.cells[2].textContent)])) / 100
  ) * 100;
let column = 1;
function draw() {
  card.dataset.stage = stage.value;
  const source = card.querySelector('thead tr').cells[column].textContent;
  const tips = ['tips', 'legend'].includes(stage.value);
  series.forEach((button, index) => button.setAttribute('aria-pressed', String(index + 1 === column)));
  legend.textContent = source + ' visits';
  legend.hidden = stage.value !== 'legend';
  bars.setAttribute('aria-label', legend.textContent);
  for (const old of bars.children) strapcn.Tooltip.getInstance(old)?.dispose();
  bars.replaceChildren();
  rows.forEach((row, index) => {
    const value = Number(row.cells[column].textContent);
    const label = row.cells[0].textContent + ' · ' + source + ' · ' + value;
    const point = document.createElement('button');
    point.type = 'button';
    point.className = 'chart-point';
    point.disabled = !tips;
    point.setAttribute('aria-label', label);
    point.style.setProperty('--chart-value', (value / scale) * 100 + '%');
    point.innerHTML = '<span class="chart-bar"></span><span class="chart-bar-label"></span>';
    point.lastElementChild.textContent = row.cells[0].textContent.split(' ')[1];
    bars.append(point);
    if (!tips) return;
    point.dataset.bsToggle = 'tooltip';
    point.dataset.bsTitle = label;
    strapcn.init(point);
    point.addEventListener('keydown', (event) => {
      if (!['ArrowRight', 'ArrowLeft'].includes(event.key)) return;
      event.preventDefault();
      const step = point.matches(':dir(rtl)') ? -1 : 1;
      bars.children[index + (event.key === 'ArrowRight' ? step : -step)]?.focus();
    });
  });
}
series.forEach((button, index) => {
  button.querySelector('strong').textContent = rows.reduce(
    (sum, row) => sum + Number(row.cells[index + 1].textContent),
    0
  );
  button.addEventListener('click', () => {
    column = index + 1;
    draw();
  });
});
stage.addEventListener('change', draw);
draw();
card.querySelector('details').open = false;
card.querySelector('.chart-series').hidden = false;
card.querySelector('[data-plot]').hidden = false;
