// This function runs in the page. Keep its dependencies in its own scope.
function measure(element, anchor) {
  if (window !== window.top) throw new Error('Use a locator in the main frame for viewport crops');
  if (!element.isConnected || (anchor && !anchor.isConnected)) throw new Error('Part or anchor has detached');
  const rect = element.getBoundingClientRect();
  const origin = anchor?.getBoundingClientRect();
  const context = document.createElement('canvas').getContext('2d', { willReadFrequently: true });
  const colors = [
    'color',
    'background-color',
    'border-top-color',
    'border-right-color',
    'border-bottom-color',
    'border-left-color',
    'outline-color',
    'text-decoration-color',
    'fill',
    'stroke'
  ];
  const properties = [
    ...colors,
    'content',
    'background-image',
    'background-clip',
    'background-size',
    'background-position',
    'box-sizing',
    'width',
    'height',
    'min-width',
    'max-width',
    'min-height',
    'max-height',
    'padding',
    'margin',
    'display',
    'position',
    'gap',
    'align-items',
    'justify-content',
    'flex-direction',
    'flex-shrink',
    'flex-wrap',
    'font-family',
    'font-size',
    'font-weight',
    'font-style',
    'font-variation-settings',
    'font-feature-settings',
    'letter-spacing',
    'line-height',
    'text-align',
    'text-transform',
    'text-decoration',
    'text-decoration-line',
    'text-decoration-style',
    'text-decoration-thickness',
    'text-decoration-skip-ink',
    'text-underline-offset',
    'white-space',
    'word-break',
    'overflow-wrap',
    'text-overflow',
    'direction',
    'writing-mode',
    'vertical-align',
    'border-width',
    'border-style',
    'border-radius',
    'outline-width',
    'outline-style',
    'outline-offset',
    'box-shadow',
    'text-shadow',
    'opacity',
    'filter',
    'backdrop-filter',
    'mix-blend-mode',
    'transform',
    'translate',
    'scale',
    'rotate',
    'overflow-x',
    'overflow-y',
    'clip-path',
    'z-index',
    'visibility',
    'stroke-width',
    'stroke-linecap',
    'stroke-linejoin',
    'cursor',
    'pointer-events',
    'transition',
    'animation'
  ];
  const read = (css, names) => Object.fromEntries(names.map((k) => [k, css.getPropertyValue(k)]));
  const describe = (css) => {
    const raw = read(css, properties);
    const srgb8 = {};
    for (const name of colors) {
      if (!window.CSS.supports('color', raw[name])) continue;
      context.clearRect(0, 0, 1, 1);
      context.fillStyle = raw[name];
      context.fillRect(0, 0, 1, 1);
      srgb8[name] = Array.from(context.getImageData(0, 0, 1, 1).data);
    }
    return { raw, srgb8 };
  };
  const flatTextContrast = (textParent) => {
    const backgrounds = [];
    for (let node = textParent; node; node = node.parentElement) {
      const css = getComputedStyle(node);
      if (
        css.backgroundImage !== 'none' ||
        css.opacity !== '1' ||
        css.mixBlendMode !== 'normal' ||
        css.filter !== 'none' ||
        css.backdropFilter !== 'none' ||
        css.backgroundClip === 'text'
      )
        return null;
      backgrounds.unshift(css.backgroundColor);
    }

    const paint = (color) => {
      context.fillStyle = color;
      context.fillRect(0, 0, 1, 1);
    };
    const sample = () => Array.from(context.getImageData(0, 0, 1, 1).data);
    const luminance = (rgb) =>
      rgb.reduce((value, channel, index) => {
        const level = channel / 255;
        const linear = level <= 0.04045 ? level / 12.92 : ((level + 0.055) / 1.055) ** 2.4;
        return value + [0.2126, 0.7152, 0.0722][index] * linear;
      }, 0);

    context.clearRect(0, 0, 1, 1);
    backgrounds.forEach(paint);
    const background = sample();
    if (background.pop() !== 255) return null;
    paint(getComputedStyle(textParent).color);
    const foreground = sample().slice(0, 3);
    const levels = [luminance(foreground), luminance(background)].sort((a, b) => b - a);
    return { foreground, background, ratio: +((levels[0] + 0.05) / (levels[1] + 0.05)).toFixed(2) };
  };
  const selection = {};
  const isField = element.matches('input, textarea');
  const fieldRange = isField && typeof element.selectionStart === 'number';
  const docRange = document.getSelection();
  const selectedText = !isField && !docRange?.isCollapsed && docRange?.containsNode(element, true);
  if (
    selectedText ||
    (isField && (element.matches(':focus') || (fieldRange && element.selectionStart !== element.selectionEnd)))
  ) {
    // Compare extent across different example strings without recording field contents.
    selection.extent = selectedText ? 'document' : 'unavailable';
    if (fieldRange) {
      const count = element.selectionEnd - element.selectionStart;
      selection.extent = !count ? 'caret' : count === element.value.length ? 'full' : 'partial';
    }
    selection.documentFocused = document.hasFocus();
    const { srgb8 } = describe(getComputedStyle(element, '::selection'));
    selection.background = srgb8['background-color'];
    selection.foreground = srgb8.color;
  }

  const pseudos = {};
  for (const part of ['::before', '::after']) {
    const css = getComputedStyle(element, part);
    if (css.content && !['normal', 'none'].includes(css.content) && css.display !== 'none') {
      pseudos[part] = describe(css);
    }
  }

  const ancestors = [];
  const isMoving = (animation) => animation.pending || animation.playState === 'running';
  let moving = element.getAnimations({ subtree: true }).some(isMoving);
  let transparent = getComputedStyle(element).opacity === '0';
  for (let node = element.parentElement; node; node = node.parentElement) {
    const css = getComputedStyle(node);
    moving ||= node.getAnimations().some(isMoving);
    transparent ||= css.opacity === '0';
    ancestors.push({
      tag: node.localName,
      rect: node.getBoundingClientRect().toJSON(),
      ...read(css, [
        'background-color',
        'background-image',
        'border',
        'box-shadow',
        'opacity',
        'transform',
        'translate',
        'overflow-x',
        'overflow-y',
        'clip-path',
        'filter',
        'backdrop-filter',
        'z-index',
        'font-family',
        'text-decoration-line',
        'text-decoration-style',
        'text-decoration-color',
        'text-decoration-thickness',
        'text-decoration-skip-ink',
        'text-underline-offset'
      ])
    });
  }
  const textFragments = [];
  const walker = document.createTreeWalker(element, window.NodeFilter.SHOW_TEXT);
  while (walker.nextNode()) {
    if (!walker.currentNode.textContent.trim()) continue;
    const range = document.createRange();
    range.selectNodeContents(walker.currentNode);
    const textParent = walker.currentNode.parentElement;
    const contrast = flatTextContrast(textParent);
    for (const box of range.getClientRects()) {
      if (box.width && box.height) {
        const css = getComputedStyle(textParent);
        textFragments.push({
          x: box.x - rect.x,
          y: box.y - rect.y,
          width: box.width,
          height: box.height,
          flatContrast: contrast,
          ...read(css, [
            'color',
            'font-family',
            'font-size',
            'font-weight',
            'letter-spacing',
            'line-height',
            'text-decoration-line',
            'text-decoration-style',
            'text-decoration-color',
            'text-decoration-thickness',
            'text-decoration-skip-ink',
            'text-underline-offset'
          ])
        });
      }
    }
  }
  const state = {};
  for (const pseudo of [
    'hover',
    'active',
    'focus',
    'focus-visible',
    'focus-within',
    'disabled',
    'checked',
    'invalid'
  ]) {
    // A bare :hover or :active has special matching rules in quirks mode.
    state[pseudo] = element.matches(window.CSS.escape(element.localName) + ':' + pseudo);
  }
  for (const key of [
    'aria-checked',
    'aria-selected',
    'aria-expanded',
    'aria-pressed',
    'aria-disabled',
    'aria-invalid',
    'open'
  ]) {
    state[key] = element.getAttribute(key);
  }
  const html = document.documentElement;
  return {
    target: { tag: element.localName, role: element.getAttribute('role'), label: element.getAttribute('aria-label') },
    environment: {
      compatMode: document.compatMode,
      width: window.innerWidth,
      height: window.innerHeight,
      dpr: window.devicePixelRatio,
      scale: window.visualViewport?.scale ?? 1,
      language: element.closest('[lang]')?.getAttribute('lang') || '',
      theme:
        element.closest('[data-bs-theme]')?.getAttribute('data-bs-theme') ??
        (html.classList.contains('dark') ? 'dark' : html.classList.contains('light') ? 'light' : null),
      prefersDark: matchMedia('(prefers-color-scheme: dark)').matches,
      reducedMotion: matchMedia('(prefers-reduced-motion: reduce)').matches,
      forcedColors: matchMedia('(forced-colors: active)').matches,
      hoverCapable: matchMedia('(hover: hover)').matches,
      fontStatus: document.fonts.status
    },
    rect: rect.toJSON(),
    anchorRect: origin?.toJSON() ?? null,
    placement: origin
      ? {
          leftFromLeft: rect.left - origin.left,
          rightFromRight: rect.right - origin.right,
          topFromTop: rect.top - origin.top,
          topFromBottom: rect.top - origin.bottom,
          bottomFromTop: rect.bottom - origin.top
        }
      : {},
    dimensions: {
      width: rect.width,
      height: rect.height,
      clientWidth: element.clientWidth,
      clientHeight: element.clientHeight,
      scrollWidth: element.scrollWidth,
      scrollHeight: element.scrollHeight
    },
    state,
    selection,
    moving,
    transparent,
    textFragments,
    style: describe(getComputedStyle(element)),
    pseudos,
    ancestors
  };
}

export async function capturePart(locator, padding, anchor) {
  const page = locator.page();
  if (anchor && anchor.page() !== page) throw new Error('Locate the anchor on the same page as its part');
  const handle = await locator.elementHandle({ timeout: 3000 }); // strict resolution, retain node identity
  let anchorHandle;
  try {
    if (!(await handle.isVisible())) throw new Error('Target is hidden');
    if (anchor) {
      anchorHandle = await anchor.elementHandle({ timeout: 3000 });
      if (!(await anchorHandle.isVisible())) throw new Error('Anchor is hidden');
    }
    const before = await handle.evaluate(measure, anchorHandle);
    const { rect, environment } = before;
    const viewport = page.viewportSize() ?? environment;
    if (environment.scale !== 1) throw new Error('Reset pinch zoom before taking a crop');
    if (rect.right <= 0 || rect.bottom <= 0 || rect.x >= viewport.width || rect.y >= viewport.height) {
      throw new Error('Target is outside the viewport. Position it before establishing its state');
    }
    const x0 = Math.floor(rect.x) - padding;
    const y0 = Math.floor(rect.y) - padding;
    // The extra pixel includes the far edge regardless of the fractional origin.
    const x1 = x0 + Math.ceil(rect.width) + 2 * padding + 1;
    const y1 = y0 + Math.ceil(rect.height) + 2 * padding + 1;
    const x = Math.max(0, x0),
      y = Math.max(0, y0);
    const clip = { x, y, width: Math.min(x1, viewport.width) - x, height: Math.min(y1, viewport.height) - y };
    const png = await page.screenshot({ clip, scale: 'device', animations: 'allow', caret: 'initial', timeout: 5000 });
    const after = await handle.evaluate(measure, anchorHandle);
    const browser = page.context().browser();
    return {
      png,
      summary: {
        url: page.url(),
        locator: locator.toString(),
        anchorLocator: anchor?.toString() ?? null,
        ...before,
        environment: { ...environment, engine: browser?.browserType().name(), version: browser?.version() },
        clip,
        croppedAtEdge: x !== x0 || y !== y0 || x1 > viewport.width || y1 > viewport.height,
        changedDuringCapture: JSON.stringify(before) !== JSON.stringify(after)
      }
    };
  } finally {
    await Promise.all([handle.dispose(), anchorHandle?.dispose()]);
  }
}
