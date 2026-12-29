const turn = document.getElementById('chain-of-thought-usage-turn');
replayTurn(turn, async ({ running, runSteps }) => {
  const entry = turn.querySelector('details');
  const finish = running(entry, 'Researching');
  entry.open = true;
  const steps = entry.querySelectorAll(':scope > .strapcn-trace-content > .strapcn-trace > *');
  steps.forEach((step) => (step.hidden = true));
  steps[0].open = false;
  await runSteps(steps, true);

  entry.open = false;
  finish();
});
