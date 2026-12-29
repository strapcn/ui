for (const request of document.querySelectorAll('[data-confirmation]:not([data-ready])')) {
  request.dataset.ready = '';
  const actions = request.querySelector('.strapcn-item-actions');
  const [deny, approve] = actions.querySelectorAll('button');
  const decision = document.createElement('span');
  decision.setAttribute('role', 'status');
  request.querySelector('.strapcn-item-content').append(decision);
  const change = document.createElement('button');
  change.type = 'button';
  change.className = deny.className;
  change.textContent = 'Change decision';
  change.hidden = true;
  actions.append(change);
  function choose(answer) {
    decision.textContent = answer;
    deny.hidden = approve.hidden = Boolean(answer);
    change.hidden = !answer;
    (answer ? change : deny).focus();
  }
  deny.addEventListener('click', () => choose('Denied'));
  approve.addEventListener('click', () => choose('Approved'));
  change.addEventListener('click', () => choose(''));
}
