import BaseComponent from 'bootstrap/js/dist/base-component.js';
import EventHandler from 'bootstrap/js/dist/dom/event-handler.js';

const NAME = 'command';
const EVENT_SELECT = 'select.bs.command';
const SELECTOR_ITEM = '[data-command-item]';
let identifier = 0;

/**
 * Filterable command palette with a single input and a listbox of actions.
 * Filtering matches every whitespace-separated word against the visible label
 * and an optional `data-keywords` value.
 */
class Command extends BaseComponent {
  static get NAME() {
    return NAME;
  }

  constructor(element, config) {
    super(element, config);
    if (!this._element) return;

    this._input = this._element.querySelector('[data-command-input]');
    this._list = this._element.querySelector('.command-list');
    this._empty = this._element.querySelector('[data-command-empty]');
    this._activeItem = null;
    this._dialog = this._element.closest('dialog');
    this._onDialogShow = null;
    this._onDialogKeydown = null;
    this._disabledObserver = null;
    if (!this._input || !this._list) return;

    if (!this._list.id) this._list.id = `strapcn-command-list-${++identifier}`;
    if (!this._input.id) this._input.id = `strapcn-command-input-${++identifier}`;

    this._input.setAttribute('role', 'combobox');
    this._input.setAttribute('aria-autocomplete', 'list');
    this._input.setAttribute('aria-controls', this._list.id);
    this._input.setAttribute('aria-expanded', 'true');
    this._input.setAttribute('autocomplete', 'off');
    this._input.setAttribute('spellcheck', 'false');
    this._list.setAttribute('role', 'listbox');
    this._list.setAttribute('aria-labelledby', this._input.id);
    if (!this._list.hasAttribute('tabindex')) this._list.setAttribute('tabindex', '-1');

    for (const item of this.items) {
      if (!item.id) item.id = `strapcn-command-item-${++identifier}`;
      item.setAttribute('role', 'option');
      item.setAttribute('aria-selected', 'false');
      item.tabIndex = -1;
      this._syncDisabled(item);
    }

    if (globalThis.MutationObserver) {
      this._disabledObserver = new globalThis.MutationObserver((records) => {
        for (const record of records) {
          const item = record.target.closest?.(SELECTOR_ITEM);
          if (!item) continue;
          this._syncDisabled(item);
          if (item === this._activeItem && this._isDisabled(item)) this.filter();
        }
      });
      this._disabledObserver.observe(this._element, {
        subtree: true,
        attributes: true,
        attributeFilter: ['class', 'disabled', 'data-disabled', 'aria-disabled']
      });
    }

    EventHandler.on(this._element, 'input.bs.command', () => this.filter());
    EventHandler.on(this._element, 'keydown.bs.command', (event) => this._onKeydown(event));
    EventHandler.on(this._element, 'click.bs.command', (event) => this._onClick(event));
    EventHandler.on(this._element, 'mousedown.bs.command', (event) => {
      const item = event.target.closest(SELECTOR_ITEM) || this._itemAtPoint(event);
      if ((item && this._element.contains(item)) || event.target.closest('.command-list')) {
        event.preventDefault();
      }
    });
    EventHandler.on(this._element, 'pointermove.bs.command', (event) => {
      const item = event.target.closest(SELECTOR_ITEM);
      if (item && this._element.contains(item) && !item.hidden && !this._isDisabled(item)) this._setActive(item);
    });

    if (this._dialog) {
      this._onDialogShow = () => {
        this.reset();
      };
      this._onDialogKeydown = (event) => this._trapDialogFocus(event);
      EventHandler.on(this._dialog, 'show.bs.dialog', this._onDialogShow);
      EventHandler.on(this._dialog, 'keydown.bs.command', this._onDialogKeydown);
    }

    this.filter();
  }

  dispose() {
    if (this._disabledObserver) this._disabledObserver.disconnect();
    if (this._dialog && this._onDialogShow) {
      EventHandler.off(this._dialog, 'show.bs.dialog', this._onDialogShow);
    }
    if (this._dialog && this._onDialogKeydown) {
      EventHandler.off(this._dialog, 'keydown.bs.command', this._onDialogKeydown);
    }
    super.dispose();
  }

  get items() {
    return [...this._element.querySelectorAll(SELECTOR_ITEM)];
  }

  /** Clear the query and return to the first enabled action. */
  reset(value = '') {
    this._input.value = value;
    this._setActive(null);
    return this.filter(value);
  }

  /** Filter items and return the number of visible results. */
  filter(value = this._input.value) {
    const words = value.trim().toLowerCase().split(/\s+/).filter(Boolean);
    let visible = 0;

    for (const item of this.items) {
      const haystack = `${item.textContent} ${item.dataset.keywords || ''}`.toLowerCase();
      const matches = words.every((word) => haystack.includes(word));
      item.hidden = !matches;
      if (matches) visible++;
    }

    for (const group of this._element.querySelectorAll('[data-command-group]')) {
      group.hidden = ![...group.querySelectorAll(SELECTOR_ITEM)].some((item) => !item.hidden);
    }

    for (const separator of this._element.querySelectorAll('.command-separator')) {
      const hasVisibleItems = (node) => {
        if (!node) return false;
        if (node.matches(SELECTOR_ITEM)) return !node.hidden;
        return [...node.querySelectorAll(SELECTOR_ITEM)].some((item) => !item.hidden);
      };
      separator.hidden = !(
        hasVisibleItems(separator.previousElementSibling) && hasVisibleItems(separator.nextElementSibling)
      );
    }

    if (!this._activeItem || this._activeItem.hidden || this._isDisabled(this._activeItem)) {
      this._setActive(this.items.find((item) => !item.hidden && !this._isDisabled(item)) || null);
    }
    const emptyInList = this._empty ? this._list.contains(this._empty) : false;
    this._list.hidden = visible === 0 && !emptyInList;
    if (this._empty) this._empty.hidden = visible > 0;
    this._input.setAttribute('aria-expanded', String(!this._list.hidden));
    return visible;
  }

  _itemAtPoint(event) {
    if (event.clientX === undefined || event.clientY === undefined) return null;
    return (
      this.items.find((item) => {
        const rect = item.getBoundingClientRect();
        return (
          event.clientX >= rect.left &&
          event.clientX <= rect.right &&
          event.clientY >= rect.top &&
          event.clientY <= rect.bottom
        );
      }) || null
    );
  }

  _trapDialogFocus(event) {
    if (event.key !== 'Tab') return;
    const focusable = [
      ...this._dialog.querySelectorAll('a[href], button, input, select, textarea, [tabindex]:not([tabindex="-1"])')
    ].filter(
      (element) => !element.disabled && element.tabIndex >= 0 && !element.hidden && element.getClientRects().length > 0
    );
    if (!focusable.length) return;
    const first = focusable[0];
    const last = focusable.at(-1);
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  }

  _onClick(event) {
    const item = event.target.closest(SELECTOR_ITEM);
    if (!item || !this._element.contains(item)) return;
    if (item.hidden || this._isDisabled(item)) {
      event.preventDefault();
      return;
    }
    this._setActive(item);
    this._dispatchSelect(item);
  }

  _dispatchSelect(item) {
    const event = new CustomEvent(EVENT_SELECT, {
      bubbles: true,
      cancelable: true,
      detail: { item }
    });
    // Keep the Bootstrap-style direct property as well as the detail payload.
    event.item = item;
    this._element.dispatchEvent(event);
  }

  _onKeydown(event) {
    if (event.target !== this._input) return;

    switch (event.key) {
      case 'ArrowDown':
        event.preventDefault();
        this._move(1);
        break;
      case 'ArrowUp':
        event.preventDefault();
        this._move(-1);
        break;
      case 'Home':
        event.preventDefault();
        this._moveTo(0);
        break;
      case 'End':
        event.preventDefault();
        this._moveTo(-1);
        break;
      case 'Enter':
        if (this._activeItem) {
          event.preventDefault();
          this._activeItem.click();
        }
        break;
      case 'Escape':
        // Leave Escape uncancelled so an enclosing dialog still receives it.
        if (this._input.value) {
          this.reset();
        } else {
          this._input.blur();
        }
        break;
      default:
        break;
    }
  }

  _move(delta) {
    const visible = this.items.filter((item) => !item.hidden && !this._isDisabled(item));
    if (!visible.length) return;
    const index = visible.indexOf(this._activeItem);
    const next =
      index === -1 ? (delta > 0 ? 0 : visible.length - 1) : (index + delta + visible.length) % visible.length;
    this._setActive(visible[next], true);
  }

  _moveTo(index) {
    const visible = this.items.filter((item) => !item.hidden && !this._isDisabled(item));
    if (!visible.length) return;
    this._setActive(visible.at(index), true);
  }

  _syncDisabled(item) {
    const authored =
      item.matches(':disabled, .disabled, [data-disabled="true"]') ||
      (item.hasAttribute('aria-disabled') && item.dataset.strapcnAriaDisabled !== 'true');
    if (authored) {
      if (!item.hasAttribute('aria-disabled')) {
        item.setAttribute('aria-disabled', 'true');
        item.dataset.strapcnAriaDisabled = 'true';
      }
    } else if (item.dataset.strapcnAriaDisabled === 'true') {
      item.removeAttribute('aria-disabled');
      delete item.dataset.strapcnAriaDisabled;
    }
  }

  _isDisabled(item) {
    return item.matches(':disabled, .disabled, [aria-disabled="true"], [data-disabled="true"]');
  }

  _setActive(item, scroll = false) {
    if (this._activeItem === item) return;
    if (this._activeItem) {
      this._activeItem.classList.remove('active');
      this._activeItem.setAttribute('aria-selected', 'false');
    }
    this._activeItem = item || null;
    if (!this._activeItem) {
      this._input.removeAttribute('aria-activedescendant');
      return;
    }
    this._activeItem.classList.add('active');
    this._activeItem.setAttribute('aria-selected', 'true');
    this._input.setAttribute('aria-activedescendant', this._activeItem.id);
    if (scroll) this._activeItem.scrollIntoView({ block: 'nearest' });
  }
}

export default Command;
