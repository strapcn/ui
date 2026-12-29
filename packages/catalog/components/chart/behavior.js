export function initializeChart(chart) {
  const controls = chart.querySelector('.chart-series');
  if (!controls || !controls.hidden) return;
  const seriesButtons = [...controls.querySelectorAll('[data-chart-series]')];
  const plot = chart.querySelector('.chart-plot');
  const bars = plot.querySelector('.chart-bars');
  const points = [...bars.querySelectorAll('.chart-point')];
  const tooltip = plot.querySelector('[data-chart-tooltip]');
  const dayLabel = tooltip.querySelector('[data-chart-day]');
  const seriesLabel = tooltip.querySelector('[data-chart-label]');
  const amountLabel = tooltip.querySelector('[data-chart-amount]');
  const rows = [...chart.querySelectorAll('[data-chart-table] tbody tr')].map((row) => ({
    day: row.querySelector('th').textContent.trim(),
    standard: Number(row.querySelector('[data-chart-standard]').textContent),
    fragile: Number(row.querySelector('[data-chart-fragile]').textContent)
  }));
  const labels = Object.fromEntries(
    seriesButtons.map((button) => [button.dataset.chartSeries, button.querySelector('span').textContent.trim()])
  );
  const scale = Math.max(5, Math.ceil(Math.max(...rows.flatMap((row) => [row.standard, row.fragile])) / 5) * 5);
  let series = 'standard';
  let active = -1;
  let leaveTimer;

  const hideDetails = () => {
    clearTimeout(leaveTimer);
    points[active]?.removeAttribute('data-active');
    active = -1;
    tooltip.hidden = true;
  };

  const showDetails = (index) => {
    clearTimeout(leaveTimer);
    points[active]?.removeAttribute('data-active');
    active = index;
    const point = points[index];
    const datum = rows[index];
    point.setAttribute('data-active', '');
    dayLabel.textContent = datum.day;
    seriesLabel.textContent = labels[series];
    amountLabel.textContent = datum[series];
    tooltip.hidden = false;

    const origin = plot.getBoundingClientRect();
    const bar = point.querySelector('.chart-bar').getBoundingClientRect();
    const centered = bar.left - origin.left + (bar.width - tooltip.offsetWidth) / 2;
    tooltip.style.left = `${Math.max(0, Math.min(centered, plot.clientWidth - tooltip.offsetWidth))}px`;
    tooltip.style.top = `${Math.max(0, bar.top - origin.top - tooltip.offsetHeight - 6)}px`;
  };

  const hideAfterPointerExit = (index) => {
    clearTimeout(leaveTimer);
    leaveTimer = setTimeout(() => {
      const point = points[index];
      if (
        active === index &&
        document.activeElement !== point &&
        !point.matches(':hover') &&
        !tooltip.matches(':hover')
      ) {
        hideDetails();
      }
    }, 120);
  };

  const selectSeries = (value) => {
    hideDetails();
    series = value;
    chart.dataset.chartSelected = value;
    bars.setAttribute('aria-label', [controls.getAttribute('aria-label'), labels[series]].filter(Boolean).join(' · '));
    for (const button of seriesButtons) {
      button.setAttribute('aria-pressed', String(button.dataset.chartSeries === series));
    }
    points.forEach((point, index) => {
      const { day, [series]: count } = rows[index];
      point.style.setProperty('--chart-value', `${(count / scale) * 100}%`);
      point.setAttribute('aria-label', `${day}, ${labels[series]}, ${count}`);
    });
  };

  for (const button of seriesButtons) {
    const value = button.dataset.chartSeries;
    button.querySelector('strong').textContent = rows.reduce((total, row) => total + row[value], 0);
    button.addEventListener('click', () => selectSeries(value));
  }

  points.forEach((point, index) => {
    point.disabled = false;
    for (const type of ['pointerenter', 'focus', 'click']) {
      point.addEventListener(type, () => showDetails(index));
    }
    point.addEventListener('pointerleave', () => {
      if (active === index) hideAfterPointerExit(index);
    });
    point.addEventListener('blur', () => {
      if (active === index && !point.matches(':hover') && !tooltip.matches(':hover')) hideDetails();
    });
    point.addEventListener('keydown', (event) => {
      if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
      event.preventDefault();
      const direction = points[index].matches(':dir(rtl)') ? -1 : 1;
      const step = event.key === 'ArrowRight' ? direction : -direction;
      points[index + step]?.focus();
    });
  });
  tooltip.addEventListener('pointerenter', () => clearTimeout(leaveTimer));
  tooltip.addEventListener('pointerleave', () => hideAfterPointerExit(active));
  document.addEventListener('keydown', (event) => {
    if (active !== -1 && event.key === 'Escape') hideDetails();
  });

  bars.setAttribute('role', 'group');
  selectSeries(series);
  controls.hidden = false;
}
