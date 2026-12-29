const turn = document.getElementById('terminal-usage-turn');
replayTurn(turn, async ({ wait, reduced }) => {
  const rows = turn.querySelectorAll('details');
  for (const row of rows) row.hidden = true;
  for (const row of rows) {
    const line = row.querySelector('.strapcn-trace-line');
    const title = row.querySelector('.strapcn-trace-title');
    const label = title.textContent;
    title.textContent = label.replace('Ran', 'Running');
    line.dataset.status = 'running';
    row.hidden = false;
    row.open = true;
    const output = row.querySelector('code');
    const lines = output.textContent.split('\n');
    if (reduced()) {
      await wait(200 * lines.length);
    } else {
      const text = document.createTextNode('');
      const original = [...output.childNodes];
      output.replaceChildren(text);
      for (const [i, value] of lines.entries()) {
        text.appendData((i ? '\n' : '') + value);
        await wait(200);
      }
      output.replaceChildren(...original);
    }
    row.open = false;
    title.textContent = label;
    delete line.dataset.status;
  }
});
