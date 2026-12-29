// Each turn replays local sample data. It never runs the commands shown.
function replayTurn(root, play) {
  const button = root.querySelector('[data-replay-button]');
  const answer = root.querySelector('[data-answer]');
  const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
  const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  async function stream(element, delay = 20) {
    // Keep the whitespace after each word, including line breaks in code.
    const words = element.textContent.trim().match(/\S+\s*/g) || [];
    if (reduced()) {
      await wait(words.length * delay);
      return;
    }
    const original = [...element.childNodes];
    const text = document.createTextNode('');
    element.replaceChildren(text);
    try {
      for (const word of words) {
        await wait(delay);
        text.appendData(word);
      }
    } finally {
      element.replaceChildren(...original);
    }
  }
  // Keep links and screen reader hints in place when changing an activity label.
  function running(row, label, spin = true) {
    const line = row.matches('.strapcn-trace-line') ? row : row.querySelector('.strapcn-trace-line');
    const title = line.querySelector('.strapcn-trace-title');
    const text = title.firstChild;
    const completed = text.data;
    const status = line.dataset.status;
    const icon = line.querySelector('i');
    const original = icon?.className;
    text.data = label ?? title.dataset.running;
    line.dataset.status = 'running';
    if (spin && icon) icon.className = 'ri-loader-4-line strapcn-trace-icon';
    return () => {
      text.data = completed;
      if (status) line.dataset.status = status;
      else delete line.dataset.status;
      if (spin && icon) icon.className = original;
    };
  }
  async function runSteps(steps, spin) {
    for (const step of steps) {
      const finish = running(step, undefined, spin);
      step.hidden = false;
      await wait(900);
      finish();
      if (step.matches('details')) step.open = true;
    }
  }
  button.hidden = false;
  button.addEventListener('click', async () => {
    if (root.getAttribute('aria-busy') === 'true') return;
    root.setAttribute('aria-busy', 'true');
    button.setAttribute('aria-disabled', 'true');
    const hide = !button.hasAttribute('data-keep-visible');
    const restore = hide && button === document.activeElement;
    if (restore) {
      root.tabIndex = -1;
      root.focus({ preventScroll: true });
    }
    button.hidden = hide;
    if (answer) answer.hidden = true;
    try {
      await play({ wait, stream, reduced, running, runSteps });
      if (answer?.hidden) {
        answer.hidden = false;
        await stream(answer.querySelector('.chat-bubble-content') || answer);
      }
    } finally {
      root.setAttribute('aria-busy', 'false');
      button.hidden = false;
      button.removeAttribute('aria-disabled');
      if (restore && document.activeElement === root) button.focus({ preventScroll: true });
    }
  });
}
