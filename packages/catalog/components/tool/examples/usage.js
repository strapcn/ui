const turn = document.getElementById('tool-usage-turn');
replayTurn(turn, async ({ wait }) => {
  const tools = turn.querySelectorAll('details');
  tools.forEach((tool) => (tool.hidden = true));
  for (const tool of tools) {
    const line = tool.querySelector('.strapcn-trace-line');
    const title = tool.querySelector('.strapcn-trace-title');
    const label = title.textContent;
    const status = line.dataset.status;
    tool.hidden = false;
    tool.open = false;
    title.textContent = 'Checking ' + tool.dataset.manager;
    line.dataset.status = 'running';
    await wait(900);
    title.textContent = label;
    if (status) line.dataset.status = status;
    else delete line.dataset.status;
  }
});
