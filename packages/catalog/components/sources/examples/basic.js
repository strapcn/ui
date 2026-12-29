const turn = document.getElementById('sources-basic-turn');
replayTurn(turn, async ({ stream }) => {
  const sources = turn.querySelector('details');
  const answer = turn.querySelector('[data-answer]');
  sources.hidden = true;
  answer.hidden = false;
  await stream(answer);
  sources.open = true;
  sources.hidden = false;
});
