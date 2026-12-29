const turn = document.getElementById('plan-usage-turn');
replayTurn(turn, async ({ wait }) => {
  const tasks = turn.querySelectorAll('.strapcn-trace-content .strapcn-trace-line');
  const progress = turn.querySelector('.strapcn-trace-description');
  const summary = turn.querySelector('summary .strapcn-trace-line');
  turn.querySelector('details').open = true;
  summary.dataset.status = 'running';
  for (let count = 0; count <= tasks.length; count++) {
    progress.textContent = count + ' of ' + tasks.length + ' done';
    tasks.forEach((task, index) => {
      const state = index < count ? 'done' : index === count ? 'running' : 'pending';
      task.dataset.status = state;
      task.querySelector('i').className =
        'strapcn-trace-icon ' +
        { done: 'ri-check-line', running: 'ri-radio-button-line', pending: 'ri-circle-line' }[state];
    });
    if (count < tasks.length) await wait(1200);
  }
  delete summary.dataset.status;
});
