// A vertical slider uses Right to increase regardless of the CSS writing mode.
// A horizontal RTL slider reverses Left and Right, including in WebKit.
function alignRangeKeys(track) {
  track.addEventListener('keydown', (event) => {
    const input = event.target;
    const vertical = track.dataset.rangeOrientation === 'vertical';
    if (
      event.defaultPrevented ||
      event.altKey ||
      event.ctrlKey ||
      event.metaKey ||
      event.shiftKey ||
      !input.matches('input[type=range]:enabled') ||
      (!vertical && !input.matches(':dir(rtl)'))
    )
      return;
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
    event.preventDefault();
    const before = input.value;
    if (event.key === (vertical ? 'ArrowRight' : 'ArrowLeft')) input.stepUp();
    else input.stepDown();
    if (input.value === before) return;
    input.dispatchEvent(new Event('input', { bubbles: true }));
    if (input.value !== before) input.dispatchEvent(new Event('change', { bubbles: true }));
  });
}
