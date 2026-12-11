import BaseComponent from 'bootstrap/js/dist/base-component.js';
import Combobox from 'bootstrap/js/dist/combobox.js';
import Menu from 'bootstrap/js/dist/menu.js';

/** Keeps the bundled editable Combobox's empty state available while filtering. */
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

    Combobox.getOrCreateInstance(this._element);
    this._picker = Combobox.getInstance(this._element);
    this._groups = [...this._menu.querySelectorAll(':scope > [data-combobox-group]')].map((group) => {
      const separator = group.previousElementSibling?.matches('.menu-separator') ? group.previousElementSibling : null;
      return { group, separator, hidden: group.hidden, separatorHidden: separator?.hidden };
    });
    if (this._groups.length) {
      this._originalFilterItems = this._picker._filterItems;
      this._filterItems = (...args) => {
        const result = this._originalFilterItems.apply(this._picker, args);
        this._syncGroups();
        return result;
      };
      this._picker._filterItems = this._filterItems;
      this._syncGroups();
    }
    this._committed = this._picker?.getValues()[0] || '';
    this._label = this._editor.value;
    this._dirty = false;
    this._restoring = false;
    this._clearing = false;
    this._filtering = false;
    this._composing = false;
    this._autoHighlight = this._element.hasAttribute('data-strapcn-combobox-auto-highlight');
    this._applyAutoHighlight = () => {
      if (!this._autoHighlight || !this._editor || this._picker?._isDisabled?.()) return;
      const items = this._picker._getVisibleItems();
      if (!items.length) return;
      this._picker._setActiveItem(items[0]);
    };
    this._clearButton = this._element.querySelector('[data-combobox-clear]');
    this._trigger = this._element.querySelector('[data-combobox-trigger]');
    this._syncTrigger = () => {
      const disabled = this._editor.matches(':disabled');
      if (this._trigger) {
        this._trigger.setAttribute('aria-expanded', this._editor.getAttribute('aria-expanded') || 'false');
        this._trigger.disabled = disabled;
      }
      if (this._clearButton) this._clearButton.disabled = disabled;
    };
    this._syncClear = () => {
      if (!this._clearButton) return;
      const hasValue = this._picker.getValues().length > 0;
      this._clearButton.hidden = !hasValue;
      if (this._trigger) this._trigger.hidden = hasValue;
    };
    this._onClearMouseDown = (event) => event.preventDefault();
    this._onClearClick = (event) => {
      event.preventDefault();
      event.stopPropagation();
      this._picker.clear();
      this._editor.focus({ preventScroll: true });
      this._syncClear();
    };
    if (this._listbox) {
      this._syncPopupAria();
      this._syncPopupAriaBound = () => this._syncPopupAria();
      const update = this._picker.update.bind(this._picker);
      this._picker.update = () => {
        update();
        this._syncPopupAria();
      };
    } else {
      this._syncPopupAriaBound = () => {};
    }
    this._onFilterStart = (event) => {
      if (event.target !== this._editor || (this._composing && event.type !== 'compositionend')) return;
      this._filtering = true;
      window.clearTimeout(this._filterTimer);
      this._filterTimer = window.setTimeout(() => {
        if (!this._filtering) return;
        this._filtering = false;
        this._openEmpty();
      }, 0);
    };
    this._onFilterEnd = (event) => {
      if (event.target !== this._editor || !this._filtering) return;
      window.clearTimeout(this._filterTimer);
      this._filtering = false;
      this._openEmpty();
    };
    this._onHide = (event) => {
      if (this._filtering && !this._empty.classList.contains('d-none')) event.preventDefault();
    };
    this._onCompositionStart = () => {
      this._composing = true;
    };
    this._onCompositionEnd = () => {
      this._composing = false;
    };
    this._onInputCapture = () => {
      if (this._element.hasAttribute('data-bs-multiple') || !this._committed) return;
      this._dirty = this._editor.value !== this._label;
    };
    this._onComboboxChange = (event) => {
      if (event.target !== this._element || this._restoring) return;
      if (event.item && event.value) {
        this._committed = event.value;
        this._label = this._editor.value;
        this._dirty = false;
        this._clearing = false;
        this._syncClear();
        return;
      }
      if (event.item && !event.value) {
        // Removing the committed item happens both when the user clears the
        // control and when the plugin clears it while filtering. Only the
        // explicit clear path should discard the committed value.
        if (this._clearing) {
          this._committed = '';
          this._label = '';
          this._dirty = false;
          this._clearing = false;
        } else {
          this._dirty = true;
        }
        return;
      }
      if (!this._clearing) return;
      this._committed = '';
      this._label = '';
      this._dirty = false;
      this._clearing = false;
      this._syncClear();
    };
    this._onCommittedRestore = () => {
      if (this._restoring) return;
      if (this._element.hasAttribute('data-bs-multiple') || !this._committed) {
        if (this._picker._query !== null) {
          this._picker._query = null;
          this._picker.update();
          this._picker._filterItems('');
        }
        return;
      }
      if (!this._dirty) return;
      if (this._picker.getValues().length) return;
      const active = document.activeElement;
      this._restoring = true;
      this._picker.add(this._committed);
      this._restoring = false;
      this._dirty = false;
      if (active instanceof window.HTMLElement && active !== this._editor && active !== document.body) {
        active.focus({ preventScroll: true });
      }
    };
    this._onClick = (event) => {
      if (this._trigger?.contains(event.target)) {
        // The nested toggle owns this click, so Menu's outside-click handler must not close it.
        event.stopPropagation();
        if (this._editor.matches(':disabled')) return;
        const keyboard = event.detail === 0;
        if (!keyboard) this._editor.focus({ preventScroll: true });
        this._picker.toggle();
        if (keyboard) this._trigger.focus({ preventScroll: true });
        return;
      }
      if (this._trigger && event.target === this._editor) this._picker.show();
      window.queueMicrotask(() => this._openEmpty());
    };
    this._onClearCapture = (event) => {
      if (event.target.closest?.('[data-combobox-clear]')) this._clearing = true;
    };
    this._onReset = (event) => {
      window.clearTimeout(this._resetTimer);
      this._resetTimer = window.setTimeout(() => {
        if (event.defaultPrevented) return;
        this._committed = this._picker.getValues()[0] || '';
        this._label = this._editor.value;
        this._dirty = false;
        this._clearing = false;
        this._syncClear();
      }, 0);
    };
    this._onPopupHidden = () => {
      if (!this._listbox) return;
      if (document.activeElement === document.body) this._element.focus({ preventScroll: true });
    };
    this._onKeydown = (event) => {
      if (this._trigger && !event.isComposing && !this._editor.matches(':disabled')) {
        const open = this._editor.getAttribute('aria-expanded') === 'true';
        if (event.target === this._trigger && ['ArrowDown', 'ArrowUp'].includes(event.key)) {
          event.preventDefault();
          this._editor.focus({ preventScroll: true });
          this._picker.show();
          return;
        }
        if (event.target === this._trigger && event.key === 'Escape' && open) {
          event.preventDefault();
          event.stopPropagation();
          this._picker.hide();
          return;
        }
        if (
          event.target === this._editor &&
          event.key === 'Enter' &&
          open &&
          !this._editor.hasAttribute('aria-activedescendant') &&
          this._element.getAttribute('data-bs-allow-custom') !== 'true'
        ) {
          event.preventDefault();
          this._picker.hide();
          return;
        }
      }
      if (
        !this._element.hasAttribute('data-strapcn-combobox-chips') ||
        event.target !== this._editor ||
        event.key !== 'Backspace' ||
        event.isComposing ||
        event.keyCode === 229 ||
        event.ctrlKey ||
        event.metaKey ||
        event.altKey ||
        event.shiftKey ||
        this._editor.value
      )
        return;
      const dismiss = [...this._element.querySelectorAll('.chip-dismiss:not(:disabled)')].at(-1);
      if (!dismiss) return;
      event.preventDefault();
      event.stopPropagation();
      dismiss.click();
    };
    this._element.addEventListener('input', this._onFilterStart, true);
    this._element.addEventListener('input', this._onFilterEnd);
    this._element.addEventListener('input', this._onInputCapture, true);
    this._element.addEventListener('input', this._applyAutoHighlight);
    this._element.addEventListener('change.bs.combobox', this._onComboboxChange);
    this._element.addEventListener('show.bs.combobox', this._syncPopupAriaBound);
    this._element.addEventListener('shown.bs.combobox', this._syncPopupAriaBound);
    this._element.addEventListener('shown.bs.combobox', this._applyAutoHighlight);
    this._restoreWhenClosed = () =>
      window.queueMicrotask(() => {
        if (this._editor?.getAttribute('aria-expanded') === 'false') this._onCommittedRestore();
      });
    this._element.addEventListener('hide.bs.combobox', this._restoreWhenClosed);
    this._element.addEventListener('hidden.bs.combobox', this._onPopupHidden);
    this._element.addEventListener('compositionstart', this._onCompositionStart, true);
    this._element.addEventListener('compositionend', this._onFilterStart, true);
    this._element.addEventListener('compositionend', this._onFilterEnd);
    this._element.addEventListener('compositionend', this._onCompositionEnd);
    this._element.addEventListener('hide.bs.combobox', this._onHide);
    this._element.addEventListener('click', this._onClick);
    this._element.addEventListener('click', this._onClearCapture, true);
    if (this._trigger || this._clearButton) {
      this._triggerObserver = new MutationObserver(this._syncTrigger);
      this._triggerObserver.observe(this._editor, { attributeFilter: ['disabled'] });
      for (let parent = this._editor.parentElement; parent; parent = parent.parentElement) {
        if (parent.matches('fieldset')) this._triggerObserver.observe(parent, { attributeFilter: ['disabled'] });
      }
      this._syncTrigger();
    }
    if (this._trigger) {
      this._syncTriggerState = () => window.queueMicrotask(() => this._trigger && this._syncTrigger());
      this._trigger.setAttribute('aria-controls', this._menu.id);
      this._element.addEventListener('show.bs.combobox', this._syncTriggerState);
      this._element.addEventListener('hide.bs.combobox', this._syncTriggerState);
    }
    if (this._clearButton) {
      this._clearButton.addEventListener('mousedown', this._onClearMouseDown);
      this._clearButton.addEventListener('click', this._onClearClick);
      this._syncClear();
    }
    this._element.closest('form')?.addEventListener('reset', this._onReset);
    this._element.addEventListener('keydown', this._onKeydown, true);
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
    if (this._picker?._filterItems === this._filterItems) this._picker._filterItems = this._originalFilterItems;
    for (const { group, separator, hidden, separatorHidden } of this._groups || []) {
      group.hidden = hidden;
      if (separator) separator.hidden = separatorHidden;
    }
    if (this._trigger) {
      this._element.removeEventListener('show.bs.combobox', this._syncTriggerState);
      this._element.removeEventListener('hide.bs.combobox', this._syncTriggerState);
    }
    this._element.removeEventListener('input', this._onFilterStart, true);
    this._element.removeEventListener('input', this._onFilterEnd);
    this._element.removeEventListener('input', this._onInputCapture, true);
    this._element.removeEventListener('input', this._applyAutoHighlight);
    this._element.removeEventListener('change.bs.combobox', this._onComboboxChange);
    this._element.removeEventListener('show.bs.combobox', this._syncPopupAriaBound);
    this._element.removeEventListener('shown.bs.combobox', this._syncPopupAriaBound);
    this._element.removeEventListener('shown.bs.combobox', this._applyAutoHighlight);
    this._element.removeEventListener('hide.bs.combobox', this._restoreWhenClosed);
    this._element.removeEventListener('hidden.bs.combobox', this._onPopupHidden);
    this._element.removeEventListener('compositionstart', this._onCompositionStart, true);
    this._element.removeEventListener('compositionend', this._onFilterStart, true);
    this._element.removeEventListener('compositionend', this._onFilterEnd);
    this._element.removeEventListener('compositionend', this._onCompositionEnd);
    this._element.removeEventListener('hide.bs.combobox', this._onHide);
    this._element.removeEventListener('click', this._onClick);
    this._element.removeEventListener('click', this._onClearCapture, true);
    this._clearButton?.removeEventListener('mousedown', this._onClearMouseDown);
    this._clearButton?.removeEventListener('click', this._onClearClick);
    this._element.closest('form')?.removeEventListener('reset', this._onReset);
    this._element.removeEventListener('keydown', this._onKeydown, true);
    super.dispose();
  }
}

export default ComboboxEmpty;
