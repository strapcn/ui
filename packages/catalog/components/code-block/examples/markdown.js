const turn = document.getElementById('code-block-markdown-turn');
replayTurn(turn, async ({ stream }) => {
  const intro = turn.querySelector('p');
  const block = turn.querySelector('section');
  const copy = block.querySelector('[data-strapcn-copy-code]');
  const end = turn.querySelector('section + p');
  intro.hidden = block.hidden = end.hidden = true;
  copy.disabled = true;
  try {
    intro.hidden = false;
    await stream(intro, 30);
    block.hidden = false;
    await stream(block.querySelector('pre code'), 30);
  } finally {
    copy.disabled = false;
  }
  end.hidden = false;
  await stream(end, 30);
});
