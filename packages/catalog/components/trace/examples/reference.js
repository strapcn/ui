const turn = document.getElementById('trace-reference-turn');
replayTurn(turn, async ({ wait, stream, running }) => {
  const rows = turn.querySelector('.strapcn-trace').children;
  for (const row of rows) row.hidden = true;
  const [thought, version, diff, failure, sources] = rows;
  async function run(row, label, duration, expanded = false) {
    row.hidden = false;
    row.open = false;
    const finish = running(row, label);
    await wait(duration);
    finish();
    row.open = expanded;
  }

  thought.hidden = false;
  thought.open = true;
  const finishThought = running(thought, 'Thinking');
  await stream(thought.querySelector('.strapcn-trace-content'), 40);
  finishThought();
  thought.open = false;
  await run(version, 'Running bun --version', 700);
  await run(diff, 'Running git diff --stat HEAD~1 -- package.json bun.lock', 900, true);
  await run(failure, 'Running bun install --frozen-lockfile', 1200);
  await run(sources, 'Using 2 sources', 1000);
});
