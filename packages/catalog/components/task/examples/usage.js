const turn = document.getElementById('task-usage-turn');
replayTurn(turn, async ({ wait, running, runSteps }) => {
  const tasks = turn.querySelectorAll('details');
  tasks.forEach((task) => (task.hidden = true));
  for (const task of tasks) {
    const steps = task.querySelector('.strapcn-trace-content > .strapcn-trace').children;
    for (const step of steps) step.hidden = true;
    task.hidden = false;
    task.open = true;
    const finish = running(task, task.dataset.running);
    await runSteps(steps, false);
    finish();
    task.open = false;
    await wait(900);
  }
});
