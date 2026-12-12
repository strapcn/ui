(() => {
  const panel = document.getElementById('goal-drawer');
  const output = panel.querySelector('output');
  const decrease = panel.querySelector('[data-step="-10"]');
  const increase = panel.querySelector('[data-step="10"]');
  let savedGoal = Number(output.value);

  function setGoal(value) {
    output.value = String(value);
    decrease.disabled = value <= 200;
    increase.disabled = value >= 400;
  }

  decrease.addEventListener('click', () => setGoal(Number(output.value) - 10));
  increase.addEventListener('click', () => setGoal(Number(output.value) + 10));
  panel.addEventListener('show.bs.drawer', () => setGoal(savedGoal));
  panel.querySelector('[data-goal-text="save"]').addEventListener('click', () => {
    savedGoal = Number(output.value);
  });
})();
