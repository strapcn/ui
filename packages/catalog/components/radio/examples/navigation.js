// WebKit can stop at the edge of a group. Leave all other keys to the browser.
for (const options of document.querySelectorAll('[data-radio-wrap]')) {
  options.removeAttribute('data-radio-wrap');
  options.addEventListener('keydown', (event) => {
    if (event.defaultPrevented || event.ctrlKey || event.altKey || event.metaKey || event.shiftKey) return;
    const enabled = [...options.querySelectorAll('input[type=radio]:enabled')];
    const first = enabled[0],
      last = enabled.at(-1);
    if (!first || first === last) return;
    const rtl = options.matches(':dir(rtl)');
    const forward = event.key === 'ArrowDown' || event.key === (rtl ? 'ArrowLeft' : 'ArrowRight');
    const back = event.key === 'ArrowUp' || event.key === (rtl ? 'ArrowRight' : 'ArrowLeft');
    const target = forward && event.target === last ? first : back && event.target === first ? last : null;
    if (!target) return;
    event.preventDefault();
    target.focus();
    target.click();
  });
}
