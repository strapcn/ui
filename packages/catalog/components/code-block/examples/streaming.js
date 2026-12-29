const turn = document.getElementById('code-block-streaming-turn');
replayTurn(turn, async ({ wait, reduced }) => {
  const sections = turn.querySelectorAll('section');
  sections.forEach((section) => (section.hidden = true));
  // A tick can finish one block and start the next.
  let remaining = 0;
  for (const section of sections) {
    const code = section.querySelector('pre code');
    const source = code.textContent;
    const original = [...code.childNodes];
    const copy = section.querySelector('[data-strapcn-copy-code]');
    if (copy) copy.disabled = true;
    try {
      if (reduced()) {
        const ticks = Math.ceil((source.length - remaining) / 3);
        await wait(ticks * 16);
        remaining += ticks * 3;
      } else {
        const text = document.createTextNode('');
        code.replaceChildren(text);
        while (remaining < source.length) {
          if (remaining) {
            section.hidden = false;
            text.appendData(source.slice(text.length, remaining));
          }
          await wait(16);
          remaining += 3;
        }
      }
      remaining -= source.length;
    } finally {
      code.replaceChildren(...original);
      section.hidden = false;
      if (copy) copy.disabled = false;
    }
  }
});
