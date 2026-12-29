import BaseComponent from 'bootstrap/js/dist/base-component.js';
import Combobox from 'bootstrap/js/dist/combobox.js';
import Menu from 'bootstrap/js/dist/menu.js';

/** Adapts filtering, committed values and keyboard navigation for editable comboboxes. */
class ComboboxEmpty extends BaseComponent {
  static get NAME() {
    return 'strapcn-combobox-empty';
  }

  constructor(element, config) {
    super(element, config);
    if (!this._element) return;
    this._menu = this._element.nextElementSibling;
    this._editor =
      this._element.querySelector('.combobox-input, .form-ghost') ||
      this._menu?.querySelector('.combobox-search-input') ||
      null;
    this._empty = this._menu?.querySelector('.combobox-no-results');
    this._listbox = this._menu?.querySelector('.combobox-list[role="listbox"], .combobox-list') || null;
    if (!(this._editor instanceof window.HTMLInputElement) || !this._menu?.matches('.menu') || !this._empty) {
      BaseComponent.prototype.dispose.call(this);
      return;
    }

    const picker = Combobox.getOrCreateInstance(this._element);
    const chips = this._element.hasAttribute('data-strapcn-combobox-chips');
    const editor = this._editor;
    this._events = new AbortController();
    const { signal } = this._events;
    // Restore the Bootstrap instance when this adapter is detached.
    const wrap = (method, decorate) => {
      const original = picker[method];
      const wrapped = decorate(original.bind(picker));
      picker[method] = wrapped;
      signal.addEventListener('abort', () => {
        if (picker[method] === wrapped) picker[method] = original;
      });
    };
    let order = [];
    // Bootstrap already provides chip navigation with arrows and Delete. Keep
    // Tab on the editor, including after additions, removals and form resets.
    if (chips) {
      // Bootstrap renders, submits and traverses the same collection. Keep
      // those orders in sync without moving options in the suggestions list.
      wrap('_getSelectedItems', (selected) => () => {
        const items = selected();
        order = [...new Set([...order.filter((item) => items.includes(item)), ...items])];
        return order;
      });
      const sync = () => {
        for (const button of this._element.querySelectorAll(':scope > .chip > .chip-dismiss')) button.tabIndex = -1;
      };
      this._chipObserver = new MutationObserver(sync);
      this._chipObserver.observe(this._element, { childList: true });
      sync();
    }
    this._groups = [...this._menu.querySelectorAll(':scope > [data-combobox-group]')].map((group) => {
      const separator = group.previousElementSibling?.matches('.menu-separator') ? group.previousElementSibling : null;
      return { group, separator, hidden: group.hidden, separatorHidden: separator?.hidden };
    });
    if (this._groups.length) {
      wrap('_filterItems', (filter) => (...args) => {
        const result = filter(...args);
        this._syncGroups();
        return result;
      });
      this._syncGroups();
    }
    let committed = picker.getValues()[0] || '';
    let label = editor.value;
    let dirty = false;
    let restoring = false;
    let clearing = false;
    let filtering = false;
    let composing = false;
    const autoHighlight = this._element.hasAttribute('data-strapcn-combobox-auto-highlight');
    const applyAutoHighlight = () => {
      if (!autoHighlight || signal.aborted || picker._isDisabled()) return;
      const items = picker._getVisibleItems();
      if (!items.length) return;
      picker._setActiveItem(items[0]);
    };
    this._clearButton = this._element.querySelector('[data-combobox-clear]');
    this._trigger = this._element.querySelector('[data-combobox-trigger]');
    this._syncTrigger = () => {
      const disabled = editor.matches(':disabled');
      if (this._trigger) {
        this._trigger.setAttribute('aria-expanded', editor.getAttribute('aria-expanded') || 'false');
        this._trigger.disabled = disabled;
      }
      if (this._clearButton) this._clearButton.disabled = disabled;
    };
    const syncClear = () => {
      if (!this._clearButton) return;
      const hasValue = picker.getValues().length > 0;
      this._clearButton.hidden = !hasValue;
      if (this._trigger) this._trigger.hidden = hasValue;
    };
    const onClearMouseDown = (event) => event.preventDefault();
    const clearSelection = (event) => {
      event.preventDefault();
      event.stopPropagation();
      clearing = true;
      picker.clear();
      clearing = false;
      editor.focus({ preventScroll: true });
      syncClear();
    };
    if (this._listbox) {
      this._syncPopupAria();
      wrap('update', (update) => () => {
        update();
        this._syncPopupAria();
      });
    }
    const onFilterStart = (event) => {
      if (event.target !== editor || (composing && event.type !== 'compositionend')) return;
      filtering = true;
      window.clearTimeout(this._filterTimer);
      this._filterTimer = window.setTimeout(() => {
        if (!filtering) return;
        filtering = false;
        this._openEmpty();
      }, 0);
    };
    const onFilterEnd = (event) => {
      if (event.target !== editor || !filtering) return;
      window.clearTimeout(this._filterTimer);
      filtering = false;
      this._openEmpty();
    };
    const onHide = (event) => {
      if (filtering && !this._empty.classList.contains('d-none')) event.preventDefault();
    };
    const onCompositionStart = () => {
      composing = true;
    };
    const onCompositionEnd = () => {
      composing = false;
    };
    const onInputCapture = () => {
      if (this._element.hasAttribute('data-bs-multiple') || !committed) return;
      dirty = editor.value !== label;
    };
    const onComboboxChange = (event) => {
      if (event.target !== this._element || restoring) return;
      // Filtering can temporarily remove a selection. Only an explicit clear
      // discards the committed value when the menu closes.
      if (!event.value && !clearing) {
        if (event.item) dirty = true;
        return;
      }
      committed = event.value || '';
      label = editor.value;
      dirty = false;
      syncClear();
    };
    const onCommittedRestore = () => {
      if (restoring) return;
      if (this._element.hasAttribute('data-bs-multiple') || !committed) {
        if (picker._query !== null) {
          picker._query = null;
          picker.update();
          picker._filterItems('');
        }
        return;
      }
      if (!dirty) return;
      if (picker.getValues().length) return;
      const active = document.activeElement;
      restoring = true;
      picker.add(committed);
      restoring = false;
      dirty = false;
      if (active instanceof window.HTMLElement && active !== editor && active !== document.body) {
        active.focus({ preventScroll: true });
      }
    };
    const onClick = (event) => {
      if (this._trigger?.contains(event.target)) {
        // The nested toggle owns this click, so Menu's outside-click handler must not close it.
        event.stopPropagation();
        if (editor.matches(':disabled')) return;
        const keyboard = event.detail === 0;
        if (!keyboard) editor.focus({ preventScroll: true });
        picker.toggle();
        if (keyboard) this._trigger.focus({ preventScroll: true });
        return;
      }
      if (this._trigger && event.target === editor) picker.show();
      window.queueMicrotask(() => this._openEmpty());
    };
    const onReset = (event) => {
      window.clearTimeout(this._resetTimer);
      this._resetTimer = window.setTimeout(() => {
        if (event.defaultPrevented) return;
        if (chips) {
          order = [];
          picker.update();
          // Bootstrap resets the chips but leaves the last selection announcement behind.
          if (picker._status) picker._status.textContent = '';
        }
        committed = picker.getValues()[0] || '';
        label = editor.value;
        dirty = false;
        clearing = false;
        syncClear();
      }, 0);
    };
    const onPopupHidden = () => {
      if (!this._listbox) return;
      if (document.activeElement === document.body) this._element.focus({ preventScroll: true });
    };
    const onKeydown = (event) => {
      const { key, target } = event;
      if (event.isComposing || event.keyCode === 229 || editor.matches(':disabled')) return;
      if (this._trigger) {
        const open = editor.getAttribute('aria-expanded') === 'true';
        if (!open && key === 'Escape' && target === editor && committed) {
          clearSelection(event);
          return;
        }
        if (target === this._trigger && ['ArrowDown', 'ArrowUp'].includes(key)) {
          event.preventDefault();
          editor.focus({ preventScroll: true });
          picker.show();
          return;
        }
        if (target === this._trigger && key === 'Escape' && open) {
          event.preventDefault();
          event.stopPropagation();
          picker.hide();
          return;
        }
        if (
          target === editor &&
          key === 'Enter' &&
          open &&
          !editor.hasAttribute('aria-activedescendant') &&
          this._element.getAttribute('data-bs-allow-custom') !== 'true'
        ) {
          event.preventDefault();
          picker.hide();
          return;
        }
      }
      if (!chips || event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) return;
      if (target !== editor) {
        const back = getComputedStyle(editor).direction === 'rtl' ? 'ArrowRight' : 'ArrowLeft';
        if (key === back && target === picker._getChipElements()[0]) {
          event.preventDefault();
          editor.focus();
        }
        return;
      }
      if (key !== 'Backspace' || editor.value) return;
      const dismiss = [...this._element.querySelectorAll('.chip-dismiss:not(:disabled)')].at(-1);
      if (!dismiss) return;
      event.preventDefault();
      event.stopPropagation();
      dismiss.click();
    };
    const listen = (name, handler, capture = false) =>
      this._element.addEventListener(name, handler, { signal, capture });
    listen('input', onFilterStart, true);
    listen('input', onFilterEnd);
    listen('input', onInputCapture, true);
    listen('input', applyAutoHighlight);
    listen('change.bs.combobox', onComboboxChange);
    if (this._listbox) {
      const sync = () => this._syncPopupAria();
      listen('show.bs.combobox', sync);
      listen('shown.bs.combobox', sync);
    }
    listen('shown.bs.combobox', applyAutoHighlight);
    const restoreWhenClosed = () =>
      window.queueMicrotask(() => {
        if (this._editor?.getAttribute('aria-expanded') === 'false') onCommittedRestore();
      });
    listen('hide.bs.combobox', restoreWhenClosed);
    listen('hidden.bs.combobox', onPopupHidden);
    listen('compositionstart', onCompositionStart, true);
    listen('compositionend', onFilterStart, true);
    listen('compositionend', onFilterEnd);
    listen('compositionend', onCompositionEnd);
    listen('hide.bs.combobox', onHide);
    listen('click', onClick);
    if (this._trigger || this._clearButton) {
      this._triggerObserver = new MutationObserver(this._syncTrigger);
      this._triggerObserver.observe(editor, { attributeFilter: ['disabled'] });
      for (let parent = editor.parentElement; parent; parent = parent.parentElement) {
        if (parent.matches('fieldset')) this._triggerObserver.observe(parent, { attributeFilter: ['disabled'] });
      }
      this._syncTrigger();
    }
    if (this._trigger) {
      this._syncTriggerState = () => window.queueMicrotask(() => this._trigger && this._syncTrigger());
      this._trigger.setAttribute('aria-controls', this._menu.id);
      listen('show.bs.combobox', this._syncTriggerState);
      listen('hide.bs.combobox', this._syncTriggerState);
    }
    if (this._clearButton) {
      const listenButton = (name, handler) => this._clearButton.addEventListener(name, handler, { signal });
      listenButton('mousedown', onClearMouseDown);
      listenButton('click', clearSelection);
      syncClear();
    }
    // Resolve the current form during capture, then run after Bootstrap's
    // form listener even when the form stops the event from bubbling.
    document.addEventListener(
      'reset',
      (event) => {
        if (event.target === editor.form) event.target.addEventListener('reset', onReset, { once: true, signal });
      },
      { capture: true, signal }
    );
    listen('keydown', onKeydown, true);
  }

  _syncGroups() {
    let hasPreviousGroup = false;
    for (const { group, separator, hidden, separatorHidden } of this._groups) {
      const visible =
        !hidden &&
        [...group.querySelectorAll('.menu-item')].some(
          (item) => !item.hidden && !item.classList.contains('d-none') && getComputedStyle(item).display !== 'none'
        );
      group.hidden = !visible;
      if (separator) separator.hidden = separatorHidden || !visible || !hasPreviousGroup;
      if (visible) hasPreviousGroup = true;
    }
  }

  _syncPopupAria() {
    if (!this._listbox || !this._menu) return;
    if (!this._listbox.id) {
      this._listbox.id = `${this._menu.id || 'strapcn-combobox'}-listbox`;
    }
    this._menu.setAttribute('role', 'dialog');
    this._element.setAttribute('aria-controls', this._listbox.id);
    this._element.setAttribute('aria-haspopup', 'dialog');
  }

  _openEmpty() {
    if (
      this._element &&
      this._element.isConnected &&
      !this._editor.matches(':disabled') &&
      document.activeElement === this._editor &&
      !this._empty.classList.contains('d-none')
    ) {
      Menu.getInstance(this._editor)?.show();
    }
  }

  dispose() {
    window.clearTimeout(this._filterTimer);
    window.clearTimeout(this._resetTimer);
    this._triggerObserver?.disconnect();
    if (this._chipObserver) {
      this._chipObserver.disconnect();
      for (const button of this._element.querySelectorAll(':scope > .chip > .chip-dismiss'))
        button.removeAttribute('tabindex');
    }
    for (const { group, separator, hidden, separatorHidden } of this._groups || []) {
      group.hidden = hidden;
      if (separator) separator.hidden = separatorHidden;
    }
    this._events?.abort();
    super.dispose();
  }
}

export default ComboboxEmpty;
