import { contrastRatio } from './theme.mjs';

export function livePreview(root, setMode, syncTemplate) {
  const frame = root.querySelector('[data-theme-frame]');
  const probe = document.createElement('span');
  probe.hidden = true;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 1;
  const pixel = canvas.getContext('2d', { willReadFrequently: true });
  let doc;
  let style;
  let state = { css: '', mode: 'light', source: '' };

  function color(name) {
    if (!doc?.defaultView) return;
    probe.style.color = 'var(' + name + ')';
    const resolved = doc.defaultView.getComputedStyle(probe).color;
    pixel.clearRect(0, 0, 1, 1);
    pixel.fillStyle = resolved;
    pixel.fillRect(0, 0, 1, 1);
    const [r, g, b, a] = pixel.getImageData(0, 0, 1, 1).data;
    return {
      css: resolved,
      hex: '#' + [r, g, b].map((x) => x.toString(16).padStart(2, '0')).join(''),
      opaque: a === 255
    };
  }
  function readings() {
    if (!doc) return;
    for (const swatch of root.querySelectorAll('[data-swatch]')) {
      const key = swatch.dataset.swatch;
      const current = color(key);
      swatch.style.setProperty('--swatch', current.css);
      swatch.title = swatch.getAttribute('aria-label') + ' · ' + current.hex;
      root.style.setProperty('--td-' + key.slice(5), current.css);
    }
    for (const role of ['primary', 'secondary', 'body']) {
      const bg = color(role === 'body' ? '--bs-bg-body' : '--bs-' + role + '-bg');
      const fg = color(role === 'body' ? '--bs-fg-body' : '--bs-' + role + '-contrast');
      const sample = root.querySelector('[data-sample="' + role + '"]');
      sample.style.backgroundColor = bg.css;
      sample.style.color = fg.css;
      root.querySelector('[data-reading="' + role + '"]').textContent =
        bg.opaque && fg.opaque ? contrastRatio(bg.hex, fg.hex) : '—';
    }
  }
  function paint() {
    if (!doc || doc !== frame.contentDocument) return;
    if (doc.documentElement.dataset.bsTheme !== state.mode) {
      doc.documentElement.dataset.bsTheme = state.mode;
      doc.dispatchEvent(new Event('designer-mode'));
    }
    if (style.textContent !== state.css) style.textContent = state.css;
    readings();
  }
  function connect(event) {
    const incoming = frame.contentDocument;
    if (
      !incoming ||
      (event?.type !== 'template-ready' && incoming.readyState !== 'complete') ||
      !state.source ||
      incoming === doc
    )
      return;
    const choice = syncTemplate(incoming.location.pathname);
    if (!choice) return;
    state.source = choice.value;
    frame.title = 'Live theme on the ' + choice.dataset.label;
    doc = incoming;
    doc.addEventListener('template-mode', () => {
      if (doc === incoming) setMode(doc.documentElement.dataset.bsTheme);
    });
    style = doc.getElementById('designer-theme') ?? doc.createElement('style');
    style.id = 'designer-theme';
    doc.head.append(style);
    doc.body.append(probe);
    paint();
  }
  // Reapply the draft on each template page, before its images finish loading.
  frame.addEventListener('template-ready', connect);
  frame.addEventListener('load', connect);
  return {
    color,
    update(next) {
      const changed = state.source !== next.source;
      state = { ...state, ...next };
      if (changed) {
        doc = undefined;
        frame.setAttribute('src', state.source);
      } else {
        paint();
      }
    }
  };
}
