const turn = document.getElementById('reasoning-usage-turn');
replayTurn(turn, async ({ wait, stream }) => {
  const entry = turn.querySelector('details');
  const title = entry.querySelector('.strapcn-trace-title');
  const line = entry.querySelector('.strapcn-trace-line');
  const completed = title.textContent;
  line.dataset.status = 'running';
  entry.open = true;

  title.textContent = 'Thinking';
  await stream(entry.querySelector('.strapcn-trace-text'), 40);
  title.textContent = completed;
  delete line.dataset.status;
  entry.open = false;
  await wait(400);
});
