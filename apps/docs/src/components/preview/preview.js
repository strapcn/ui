import { previewPath } from './paths.mjs';

const frame = document.querySelector('iframe');
const address = document.querySelector('#url');
const standalone = document.querySelector('#open');
const copy = document.querySelector('#copy');
const status = document.querySelector('output');
const source = new URL(frame.dataset.source, location.origin);
source.search = location.search;
source.hash = location.hash;

const stage = frame.parentElement;
const sizes = document.querySelector('.sizes');
const sizeKey = 'strapcn-preview-width';

function resizePreview() {
  const width = Number(sizes.querySelector(':checked').value);
  // Keep media queries at the requested width, even on a smaller screen.
  const scale = width && stage.clientWidth ? Math.min(1, stage.clientWidth / width) : 1;
  frame.style.width = width ? width + 'px' : '100%';
  frame.style.setProperty('--scale', scale);
}

try {
  const saved = sessionStorage.getItem(sizeKey);
  for (const option of sizes.querySelectorAll('input')) {
    if (option.value === saved) option.checked = true;
  }
} catch {}
sizes.addEventListener('change', (event) => {
  resizePreview();
  try {
    sessionStorage.setItem(sizeKey, event.target.value);
  } catch {}
});
resizePreview();
new ResizeObserver(resizePreview).observe(stage);

function showAddress(url) {
  standalone.href = address.title = url.href;
  fitAddress();
}

// Omit the origin when space is tight. Focus and Copy always use the full URL.
function fitAddress() {
  address.value = standalone.href;
  if (document.activeElement !== address && address.scrollWidth > address.clientWidth) {
    address.value = standalone.pathname + standalone.search + standalone.hash;
    address.scrollLeft = address.scrollWidth;
  }
  address.classList.toggle('cropped', address.scrollLeft > 0);
}
new ResizeObserver(fitAddress).observe(address);

function sync() {
  if (!frame.contentDocument) return;
  const url = new URL(frame.contentWindow.location.href);
  if (url.origin !== location.origin) return;
  showAddress(url);
  // The iframe already adds a browser history entry. Mirror it without adding another.
  const path = previewPath(url.pathname) + url.search + url.hash;
  if (path !== location.pathname + location.search + location.hash) {
    history.replaceState(history.state, '', path);
  }
}

function connect() {
  if (!frame.contentDocument) return;
  sync();
  // Also mirror in-page anchors and history changes within the current document.
  frame.contentWindow.addEventListener('hashchange', sync);
  frame.contentWindow.addEventListener('popstate', sync);
}
frame.addEventListener('load', connect);
frame.addEventListener('template-navigate', sync);
showAddress(source);
if (frame.src !== source.href) frame.src = source.href;
else if (frame.contentDocument?.readyState === 'complete') connect();

window.addEventListener('hashchange', () => {
  if (frame.contentDocument && location.hash !== frame.contentWindow.location.hash) {
    const url = new URL(standalone.href);
    url.hash = location.hash;
    frame.contentWindow.location.replace(url.href);
  }
});
document.querySelector('#refresh').addEventListener('click', () => frame.contentWindow.location.reload());
address.addEventListener('click', () => address.select());
address.addEventListener('focus', () => {
  address.value = standalone.href;
  address.select();
});
address.addEventListener('blur', fitAddress);

let reset;
copy.addEventListener('click', async () => {
  clearTimeout(reset);
  try {
    await navigator.clipboard.writeText(standalone.href);
    status.textContent = 'Address copied';
    copy.classList.add('copied');
  } catch {
    address.focus();
    address.select();
    status.textContent = 'Select Copy to copy the address';
  }
  reset = setTimeout(() => {
    status.textContent = '';
    copy.classList.remove('copied');
  }, 1800);
});

const chooser = document.querySelector('#examples');
const trigger = document.querySelector('#switch');
const search = chooser.querySelector('input');
const links = [...chooser.querySelectorAll('a')];
function filter() {
  const query = search.value.trim().toLowerCase();
  for (const link of links) link.hidden = !link.textContent.toLowerCase().includes(query);
  for (const section of chooser.querySelectorAll('section')) section.hidden = !section.querySelector('a:not([hidden])');
  chooser.querySelector('p').hidden = links.some((link) => !link.hidden);
}

function position() {
  const box = trigger.getBoundingClientRect();
  chooser.style.left = Math.max(8, Math.min(box.left, innerWidth - chooser.offsetWidth - 8)) + 'px';
  chooser.style.top = box.bottom + 6 + 'px';
}

// Reset before autofocus. A queued toggle can arrive after the first keystroke.
chooser.addEventListener('beforetoggle', (event) => {
  if (event.newState !== 'open') return;
  search.value = '';
  filter();
});
chooser.addEventListener('toggle', () => {
  if (!chooser.matches(':popover-open')) return;
  position();
  chooser.querySelector('.results').scrollTop = 0;
});
window.addEventListener('resize', () => {
  if (chooser.matches(':popover-open')) position();
});
search.addEventListener('input', filter);
chooser.addEventListener('keydown', (event) => {
  if (event.isComposing) return;
  if (event.key === 'Escape') {
    // Search fields can consume the first Escape to clear their value.
    event.preventDefault();
    chooser.hidePopover();
    trigger.focus();
    return;
  }
  const results = links.filter((link) => !link.hidden);
  if (event.key === 'Enter' && event.target === search) results[0]?.click();
  if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return;
  event.preventDefault();
  const index = results.indexOf(event.target);
  const next = event.key === 'ArrowDown' ? index + 1 : index < 0 ? results.length - 1 : index - 1;
  (results[next] || search).focus();
});
