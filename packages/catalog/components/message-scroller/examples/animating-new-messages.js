const root = document.getElementById('thread-animating-new-messages');
const host = root.querySelector('[data-bs-message-scroller]');
const scroller = strapcn.MessageScroller.getOrCreateInstance(host);
const choice = root.querySelector('select');
const output = root.querySelector('output');

const content = host.querySelector('[data-message-scroller-content]');
let count = 0;
root.querySelector('[data-action]').addEventListener('click', () => {
  const row = document.createElement('div');
  row.className = 'chat-message';
  row.dataset.messageId = 'update-' + ++count;
  row.textContent = 'Draft revision ' + count;
  content.append(row);
  const preset = choice.value;
  if (preset !== 'none' && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const first = {
      fade: {},
      slide: { transform: 'translateX(1rem)' },
      rise: { transform: 'translateY(.75rem)' },
      scale: { transform: 'scale(.94)' },
      blur: { filter: 'blur(4px)' },
      spring: { transform: 'translateY(1rem) scale(.96)' }
    };
    row.animate(
      [
        { opacity: 0, ...first[preset] },
        { opacity: 1, transform: 'none', filter: 'none' }
      ],
      { duration: 250, easing: preset === 'spring' ? 'cubic-bezier(.25,1.6,.5,1)' : 'ease-out' }
    );
  }
  output.textContent = 'Reply ' + count;
});
