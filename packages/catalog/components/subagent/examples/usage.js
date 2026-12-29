const turn = document.getElementById('subagent-usage-turn');
replayTurn(turn, async ({ wait, running }) => {
  const entry = turn.querySelector('details');
  const finish = running(entry, 'Running the research subagent');
  entry.open = false;
  const steps = entry.querySelectorAll(':scope > .strapcn-trace-content > .strapcn-trace > *');
  steps.forEach((step) => {
    step.hidden = true;
    step.open = false;
  });
  const finding = entry.querySelector('p');
  finding.hidden = true;
  await wait(600);
  entry.open = true;
  for (const step of steps) {
    const command = step.querySelector('.strapcn-trace-title');
    step.hidden = false;
    const complete = running(step, command.textContent.replace('Ran', 'Running'));
    await wait(1000);
    complete();
  }
  finding.hidden = false;
  finish();
  await wait(400);
});
