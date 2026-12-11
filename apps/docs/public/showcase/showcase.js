(() => {
  const makeQr = () => {
    const size = 25;
    const quiet = 0;
    const grid = Array.from({ length: size }, () => Array(size).fill(false));

    const finder = (x, y) => {
      for (let row = 0; row < 7; row += 1) {
        for (let col = 0; col < 7; col += 1) {
          const edge = row === 0 || row === 6 || col === 0 || col === 6;
          const center = row >= 2 && row <= 4 && col >= 2 && col <= 4;
          grid[y + row][x + col] = edge || center;
        }
      }
    };

    finder(0, 0);
    finder(size - 7, 0);
    finder(0, size - 7);

    for (let i = 8; i < size - 8; i += 1) {
      grid[6][i] = i % 2 === 0;
      grid[i][6] = i % 2 === 0;
    }

    let seed = 42;
    const random = () => {
      seed = (seed * 1664525 + 1013904223) % 4294967296;
      return seed / 4294967296;
    };

    const reserved = (row, col) => {
      const inFinder = (row < 8 && col < 8) || (row < 8 && col >= size - 8) || (row >= size - 8 && col < 8);
      return inFinder || row === 6 || col === 6;
    };

    for (let row = 0; row < size; row += 1) {
      for (let col = 0; col < size; col += 1) {
        if (!reserved(row, col) && random() > 0.52) grid[row][col] = true;
      }
    }

    const path = [];
    for (let row = 0; row < size; row += 1) {
      for (let col = 0; col < size; col += 1) {
        if (grid[row][col]) path.push(`M${col + quiet} ${row + quiet}h1v1h-1z`);
      }
    }

    return `<svg viewBox="0 0 ${size + quiet * 2} ${size + quiet * 2}" role="img" aria-label="Decorative QR code"><rect width="${size + quiet * 2}" height="${size + quiet * 2}" fill="#fff"/><path d="${path.join('')}" fill="#0a0a0a"/></svg>`;
  };

  for (const target of document.querySelectorAll('[data-showcase-qr]')) {
    target.innerHTML = makeQr();
  }

  // Keep the conversation in this preview. Files never leave the browser.
  const chat = document.querySelector('.sc-chat');
  if (chat) {
    const thread = chat.querySelector('.sc-thread');
    const greeting = chat.querySelector('.sc-chat-body');
    const draft = chat.querySelector('textarea');
    const file = chat.querySelector('input[type=file]');
    const attachment = chat.querySelector('.sc-attachment');
    const clearDraft = () => {
      draft.value = '';
      file.value = '';
      attachment.textContent = '';
      draft.focus({ preventScroll: true });
    };
    file.addEventListener('change', () => {
      attachment.textContent = file.files[0]?.name ?? '';
    });
    chat.querySelector('[aria-label="Attach a file"]').addEventListener('click', () => file.click());
    chat.querySelector('[aria-label="Start a new chat"]').addEventListener('click', () => {
      thread.replaceChildren();
      thread.hidden = true;
      greeting.hidden = false;
      clearDraft();
    });
    chat.querySelector('[aria-label="Send"]').addEventListener('click', () => {
      const content = [draft.value.trim(), attachment.textContent].filter(Boolean).join('\n');
      if (!content) return draft.focus();
      const message = document.createElement('p');
      message.textContent = content;
      greeting.hidden = true;
      thread.hidden = false;
      thread.append(message);
      thread.scrollTop = thread.scrollHeight;
      clearDraft();
    });
  }

  for (const list of document.querySelectorAll('.sc-nav-list')) {
    const items = list.querySelectorAll('.sc-nav-item');
    for (const item of items) {
      item.setAttribute('aria-pressed', String(item.classList.contains('is-active')));
      item.addEventListener('click', () => {
        for (const sibling of items) {
          sibling.classList.toggle('is-active', sibling === item);
          sibling.setAttribute('aria-pressed', String(sibling === item));
        }
      });
    }
  }

  const alert = document.getElementById('showcase-alert');
  if (alert) {
    const actions = alert.querySelectorAll('.dialog-footer button');
    const first = actions[0];
    const last = actions[actions.length - 1];

    // A native modal is only modal within its own document. Keep Tab inside it
    // when the preview sits within a page with its own focusable navigation.
    alert.addEventListener('keydown', (event) => {
      if (event.key !== 'Tab') return;
      const edge = event.shiftKey ? first : last;
      if (document.activeElement !== edge) return;
      event.preventDefault();
      (event.shiftKey ? last : first).focus({ preventScroll: true });
    });

    const frame = window.frameElement;
    if (frame) {
      const host = frame.ownerDocument.defaultView;
      const pane = frame.closest('.main-frame');
      const viewport = host.visualViewport;
      const place = () => {
        const frameBox = frame.getBoundingClientRect();
        const paneBox = pane?.getBoundingClientRect();
        const viewportTop = viewport?.offsetTop ?? 0;
        const viewportBottom = viewportTop + (viewport?.height ?? host.innerHeight);
        const top = Math.max(frameBox.top, paneBox?.top ?? viewportTop, viewportTop);
        const bottom = Math.min(frameBox.bottom, paneBox?.bottom ?? viewportBottom, viewportBottom);
        if (bottom <= top) return;

        alert.dataset.inShowcaseFrame = '';
        alert.style.setProperty('--sc-alert-center', (top + bottom) / 2 - frameBox.top + 'px');
        alert.style.setProperty('--sc-alert-height', Math.max(0, bottom - top - 24) + 'px');
      };

      let listeners;
      alert.addEventListener('show.bs.dialog', place);
      alert.addEventListener('shown.bs.dialog', () => {
        listeners?.abort();
        listeners = new AbortController();
        const { signal } = listeners;
        if (pane) {
          frame.setAttribute('data-showcase-modal', '');
          signal.addEventListener('abort', () => frame.removeAttribute('data-showcase-modal'));
          window.addEventListener('pagehide', () => listeners.abort(), { signal });
        }
        place();
        host.addEventListener('scroll', place, { capture: true, passive: true, signal });
        host.addEventListener('resize', place, { signal });
        viewport?.addEventListener('resize', place, { signal });
        viewport?.addEventListener('scroll', place, { passive: true, signal });
      });
      alert.addEventListener('hidden.bs.dialog', () => listeners?.abort());
      alert.addEventListener('close', () => {
        if (!alert.open) listeners?.abort();
      });
    }
  }

  if (window.frameElement?.dataset.previewId !== 'home-showcase') return;
  // Bootstrap positions against the iframe. Prefer the other side if the
  // original placement would fall outside the visible part of the homepage.
  const fitPopups = () => {
    const frame = window.frameElement;
    const pane = frame.closest('.main-frame');
    if (!pane || !window.StrapCN?.Menu) return;
    for (const trigger of document.querySelectorAll('[data-bs-toggle="menu"]')) {
      const menu = trigger.nextElementSibling;
      if (!menu?.matches('.menu')) continue;
      window.StrapCN.Menu.getInstance(trigger)?.dispose();
      window.StrapCN.Menu.getOrCreateInstance(trigger, {
        floatingConfig(config) {
          const parent = pane.getBoundingClientRect();
          const offset = frame.getBoundingClientRect().top;
          const button = trigger.getBoundingClientRect();
          const above = offset + button.top - Math.max(0, parent.top);
          const below = Math.min(parent.bottom, window.parent.innerHeight) - offset - button.bottom;
          const needed = menu.offsetHeight + 4;
          let placement = config.placement;
          if (below < needed && above > below) placement = placement.replace('bottom', 'top');
          if (above < needed && below > above) placement = placement.replace('top', 'bottom');
          return { ...config, placement };
        }
      });
    }

    // The aligned listbox normally centers its selected option on the trigger.
    // Clamp it to the part of the iframe the reader can actually see.
    const currency = document.querySelector('.sc-currency');
    currency?.addEventListener('shown.bs.strapcn-select', () => {
      const popup = currency.querySelector('.strapcn-select-popup');
      const fit = () => {
        if (!popup.matches(':popover-open')) return;
        const parent = pane.getBoundingClientRect();
        const offset = frame.getBoundingClientRect().top;
        const top = Math.max(0, parent.top) - offset + 4;
        const bottom = Math.min(parent.bottom, window.parent.innerHeight) - offset - 4;
        const y = popup.offsetTop;
        const shift = Math.max(top - y, Math.min(0, bottom - y - popup.offsetHeight));
        popup.style.translate = shift ? '0 ' + shift + 'px' : '';
      };
      requestAnimationFrame(fit);
      window.addEventListener('resize', fit);
      currency.addEventListener(
        'hidden.bs.strapcn-select',
        () => {
          window.removeEventListener('resize', fit);
          popup.style.translate = '';
        },
        { once: true }
      );
    });
  };
  document.addEventListener('DOMContentLoaded', fitPopups, { once: true });

  const postHeight = () => {
    window.parent.postMessage(
      {
        type: 'strapcn:preview-height',
        id: 'home-showcase',
        height: Math.ceil(document.body.scrollHeight)
      },
      window.location.origin
    );
  };

  window.addEventListener('load', postHeight);
  document.fonts?.ready.then(postHeight);
  window.setTimeout(postHeight, 800);
  window.setTimeout(postHeight, 1800);

  if ('ResizeObserver' in window) {
    new ResizeObserver(postHeight).observe(document.body);
  } else {
    window.setTimeout(postHeight, 500);
  }
})();
