(() => {
  const syncScrollbar = () => {
    const frame = document.querySelector('.main-frame');
    const scrollbar = frame
      ? frame.offsetWidth - frame.clientWidth
      : window.innerWidth - document.documentElement.clientWidth;
    document.documentElement.style.setProperty('--scrollbar-width', `${Math.max(0, scrollbar)}px`);
  };

  syncScrollbar();
  window.addEventListener('resize', syncScrollbar);

  const loadCodeSource = async (code) => {
    if (!code || code.hasAttribute('data-raw-code') || code.dataset.loading) return;
    code.dataset.loading = 'true';
    code.textContent = 'Loading CSS…';
    try {
      const response = await fetch(code.dataset.codeSource);
      if (!response.ok) throw new Error('Code source could not be loaded');
      const source = new DOMParser().parseFromString(await response.text(), 'text/html');
      const highlighted = source.querySelector('pre > code[data-raw-code]');
      if (!highlighted) throw new Error('Missing stylesheet source');
      code.replaceWith(highlighted);
    } catch {
      code.textContent = 'Could not load the stylesheet. Use Download CSS to get the file.';
    } finally {
      delete code.dataset.loading;
    }
  };

  const initExamples = () => {
    for (const example of document.querySelectorAll('[data-example]')) {
      if (example.dataset.ready === 'true') continue;
      example.dataset.ready = 'true';

      const preview = example.querySelector('[data-example-preview]');
      const iframe = preview?.querySelector('[data-preview-iframe]');
      if (!preview || !iframe) continue;

      const sizeButtons = [...preview.querySelectorAll('[data-preview-size]')];
      const fullButton = preview.querySelector('[data-preview-full]');
      const closeButton = preview.querySelector('[data-preview-close]');
      const refreshButton = preview.querySelector('[data-preview-refresh]');

      const setSize = (size) => {
        preview.dataset.previewSize = size;
        for (const button of sizeButtons) {
          button.setAttribute('aria-pressed', String(button.dataset.previewSize === size));
        }
      };

      const isFull = () => preview.classList.contains('is-full-preview');
      let previewPlaceholder = null;
      const syncFullButton = () => {
        const expanded = isFull();
        fullButton?.setAttribute('aria-expanded', String(expanded));
        fullButton?.setAttribute('aria-label', expanded ? 'Close full-width preview' : 'Open full-width preview');
        if (fullButton) fullButton.title = expanded ? 'Collapse preview' : 'Full-width preview';
      };

      const closeFull = () => {
        preview.classList.remove('is-full-preview');
        document.body.classList.remove('docs-preview-open');
        if (closeButton) closeButton.hidden = true;
        if (previewPlaceholder) {
          previewPlaceholder.replaceWith(preview);
          previewPlaceholder = null;
        }
        syncFullButton();
        requestAnimationFrame(() => fullButton?.focus({ preventScroll: true }));
        document.removeEventListener('keydown', onKeydown);
      };

      const openFull = () => {
        if (!previewPlaceholder) {
          previewPlaceholder = document.createComment('example-preview');
          preview.before(previewPlaceholder);
          document.body.append(preview);
        }
        preview.classList.add('is-full-preview');
        document.body.classList.add('docs-preview-open');
        if (closeButton) closeButton.hidden = false;
        setSize('desktop');
        syncFullButton();
        closeButton?.focus({ preventScroll: true });
        document.addEventListener('keydown', onKeydown);
      };

      const onKeydown = (event) => {
        if (event.key === 'Escape' && isFull()) closeFull();
      };

      for (const button of sizeButtons) {
        button.addEventListener('click', () => setSize(button.dataset.previewSize || 'desktop'));
      }
      fullButton?.addEventListener('click', () => (isFull() ? closeFull() : openFull()));
      closeButton?.addEventListener('click', closeFull);
      refreshButton?.addEventListener('click', () => {
        iframe.src = iframe.src;
      });

      const tabs = [...example.querySelectorAll('[data-code-tab]')];
      const panels = [...example.querySelectorAll('[data-code-panel]')];
      const copyButton = example.querySelector('[data-copy-example]');
      const activeCode = () => example.querySelector('[data-code-panel]:not([hidden]) [data-raw-code]');
      const syncCopyButton = () => {
        if (copyButton) copyButton.disabled = !activeCode();
      };
      for (const tab of tabs) {
        tab.addEventListener('keydown', (event) => {
          const step = getComputedStyle(tab).direction === 'rtl' ? -1 : 1;
          const index = tabs.indexOf(tab);
          const next = {
            Home: 0,
            End: tabs.length - 1,
            ArrowLeft: index - step,
            ArrowRight: index + step
          }[event.key];
          if (next === undefined) return;
          event.preventDefault();
          const target = tabs[(next + tabs.length) % tabs.length];
          target.focus();
          target.click();
        });
        tab.addEventListener('click', async () => {
          for (const other of tabs) {
            other.tabIndex = other === tab ? 0 : -1;
            other.setAttribute('aria-selected', String(other === tab));
          }
          for (const panel of panels) {
            panel.hidden = panel.dataset.codePanel !== tab.dataset.codeTab;
          }
          syncCopyButton();
          const source = example.querySelector('[data-code-panel]:not([hidden]) [data-code-source]');
          await loadCodeSource(source);
          syncCopyButton();
        });
      }

      const peek = example.querySelector('[data-code-peek]');
      const full = example.querySelector('[data-code-full]');
      const openCode = example.querySelector('[data-code-toggle]');
      const closeCode = example.querySelector('[data-code-close]');

      const setCodeOpen = (open) => {
        if (peek) peek.hidden = open;
        if (full) full.hidden = !open;
        openCode?.setAttribute('aria-expanded', String(open));
        const focusTarget = open ? tabs.find((tab) => tab.tabIndex === 0) : openCode;
        focusTarget?.focus();
      };

      openCode?.addEventListener('click', () => setCodeOpen(true));
      closeCode?.addEventListener('click', () => setCodeOpen(false));

      setSize('desktop');
    }

    if (!window.__strapcnPreviewHeightListener) {
      window.__strapcnPreviewHeightListener = true;
      // Hover does not move keyboard focus into a preview frame.
      document.addEventListener('keydown', (event) => {
        if (event.key !== 'Escape' || event.defaultPrevented) return;
        const doc = document.querySelector('iframe[data-preview-iframe]:hover')?.contentDocument;
        const api = doc?.defaultView?.strapcn;
        if (!api) return;
        for (const trigger of doc.querySelectorAll('[data-bs-toggle="tooltip"][aria-describedby]')) {
          api.Tooltip?.getInstance(trigger)?.hide();
        }
        for (const trigger of doc.querySelectorAll('[data-bs-toggle="hover-card"][aria-expanded="true"]')) {
          api.HoverCard?.getInstance(trigger)?.hide();
        }
      });
      // A click in the guide never reaches the menu's document inside the iframe.
      document.addEventListener(
        'pointerdown',
        () => {
          const frame = document.activeElement;
          if (!frame?.matches('iframe[data-preview-iframe]')) return;
          const doc = frame.contentDocument;
          const api = doc?.defaultView?.strapcn;
          if (!api) return;
          for (const trigger of doc.querySelectorAll('[data-bs-toggle="menu"][aria-expanded="true"]')) {
            api.Menu?.getInstance(trigger)?.hide();
          }
          for (const trigger of doc.querySelectorAll('[data-bs-toggle="context-menu"][aria-expanded="true"]')) {
            api.ContextMenu?.getInstance(trigger)?.hide();
          }
          for (const select of doc.querySelectorAll('[data-strapcn-select]')) {
            api.Select?.getInstance(select)?.hide({ restoreFocus: false });
          }
        },
        true
      );
      window.addEventListener('message', (event) => {
        if (event.data?.type !== 'strapcn:preview-height') return;
        const preview = document.querySelector(`[data-preview-id="${CSS.escape(event.data.id)}"]`);
        if (!preview || preview.dataset.previewFixed === 'true') return;
        const iframe = preview.matches('iframe') ? preview : preview.querySelector('[data-preview-iframe]');
        if (!iframe) return;
        const height = Math.max(80, Math.min(4000, Number(event.data.height) || 0));
        iframe.style.height = `${height}px`;
      });
    }

    for (const preview of document.querySelectorAll('[data-preview-id]')) {
      if (preview.dataset.previewFixed === 'true') continue;
      const iframe = preview.matches('iframe') ? preview : preview.querySelector('[data-preview-iframe]');
      if (!iframe || iframe.dataset.previewHeightSync === 'true') continue;
      iframe.dataset.previewHeightSync = 'true';
      const apply = () => {
        try {
          const height = iframe.contentDocument?.body?.scrollHeight;
          if (!height) return;
          iframe.style.height = `${Math.max(80, Math.min(4000, height))}px`;
        } catch {}
      };
      iframe.addEventListener('load', apply);
      apply();
    }
  };

  const syncPreviewTheme = () => {
    for (const iframe of document.querySelectorAll('[data-preview-iframe]')) {
      iframe.src = iframe.src;
    }
  };

  const init = () => {
    initExamples();

    new MutationObserver(syncPreviewTheme).observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['data-theme']
    });
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init, { once: true });
  } else {
    init();
  }
})();
