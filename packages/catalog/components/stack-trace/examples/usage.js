const turn = document.getElementById('stack-trace-usage-turn');
turn.querySelectorAll('a[href^="#seed-line-"]').forEach((link) => {
  link.addEventListener('click', (event) => {
    event.preventDefault();
    const line = turn.querySelector(link.hash);
    line.hidden = false;
    line.focus();
  });
});
replayTurn(turn, async ({ wait }) => {
  const [command, entry, framework] = turn.querySelectorAll('details');
  command.open = framework.open = false;
  for (const line of turn.querySelectorAll('pre[id]')) line.hidden = 'until-found';
  command.hidden = false;
  entry.hidden = true;
  const title = entry.querySelector('.strapcn-trace-title');
  const line = entry.querySelector('.strapcn-trace-line');
  const completed = title.textContent;
  const commandTitle = command.querySelector('.strapcn-trace-title');
  const commandLine = command.querySelector('.strapcn-trace-line');
  const label = commandTitle.textContent;
  commandTitle.textContent = label.replace('Ran', 'Running');
  commandLine.dataset.status = 'running';
  entry.open = false;
  await wait(900);
  commandTitle.textContent = label;
  delete commandLine.dataset.status;
  entry.hidden = false;
  line.dataset.status = 'running';
  title.textContent = 'Reading the error';
  await wait(1200);
  title.textContent = completed;
  line.dataset.status = 'error';
  entry.open = true;
});
