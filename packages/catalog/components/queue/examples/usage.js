const turn = document.getElementById('queue-usage-turn');
replayTurn(turn, async ({ wait }) => {
  const [pending, done] = turn.querySelectorAll('details');
  const [todo, completed] = turn.querySelectorAll('.strapcn-trace-content > .strapcn-trace');
  const tasks = Array.from(completed.children);
  pending.open = done.open = true;
  const update = () => {
    pending.hidden = !todo.childElementCount;
    done.hidden = !completed.childElementCount;
    pending.querySelector('.strapcn-trace-title').textContent = todo.childElementCount + ' to do';
    done.querySelector('.strapcn-trace-title').textContent = completed.childElementCount + ' completed';
  };
  todo.append(...tasks);
  for (const task of tasks) task.querySelector('i').className = 'ri-circle-line strapcn-trace-icon';
  update();
  for (const task of tasks) {
    task.dataset.status = 'running';
    task.querySelector('i').className = 'ri-radio-button-line strapcn-trace-icon';
    await wait(1400);
    delete task.dataset.status;
    task.querySelector('i').className = 'ri-check-line strapcn-trace-icon';
    completed.append(task);
    update();
  }
});
