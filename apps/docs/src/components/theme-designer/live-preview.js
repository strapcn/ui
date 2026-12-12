import { contrastRatio } from './theme.mjs';

export function livePreview(root, setMode) {
  const frame = root.querySelector('[data-theme-frame]');
  const probe = document.createElement('span');
  probe.hidden = true;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 1;
  const pixel = canvas.getContext('2d', { willReadFrequently: true });
  let doc;
  let style;
  let state = { css: '', mode: 'light', target: 'bootstrap' };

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
      (event?.type !== 'website-ready' && incoming.readyState !== 'complete') ||
      incoming.documentElement.dataset.framework !== state.target ||
      incoming === doc
    )
      return;
    doc = incoming;
    doc.addEventListener(state.target === 'lite' ? 'website-mode' : 'admin-mode', () => {
      if (doc === incoming) setMode(doc.documentElement.dataset.bsTheme);
    });
    style = doc.createElement('style');
    style.id = 'designer-theme';
    doc.head.append(style);
    doc.body.append(probe);
    paint();
  }
  // Forma navigates between real pages. Reapply the draft before the photos finish loading.
  frame.addEventListener('website-ready', connect);
  frame.addEventListener('load', connect);
  connect();
  return {
    color,
    update(next) {
      state = { ...state, ...next };
      const src = state.target === 'lite' ? '/website/forma/' : '/theme-designer/preview/' + state.target + '/';
      if (frame.getAttribute('src') !== src) {
        doc = undefined;
        frame.title =
          state.target === 'lite'
            ? 'Live theme on the Forma website (strapcn Lite)'
            : 'Live theme on the admin template';
        frame.setAttribute('src', src);
      } else {
        paint();
      }
    }
  };
}
