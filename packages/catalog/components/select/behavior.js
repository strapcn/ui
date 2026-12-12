import { autoUpdate, computePosition, flip, offset, shift, size } from '@floating-ui/dom';
import BaseComponent from 'bootstrap/js/dist/base-component.js';
import EventHandler from 'bootstrap/js/dist/dom/event-handler.js';

let identifier = 0;
let openSelect = null;

/** A single-select presentation backed by a real native select element. */
class Select extends BaseComponent {
  static get NAME() {
    return 'strapcn-select';
  }

  constructor(element, config) {
    super(element, config);
    if (this._element) this._initialize();
  }

  _initialize() {
    this._select = this._element.querySelector('select');
    if (!this._select || this._select.multiple || this._select.size > 1) {
      BaseComponent.prototype.dispose.call(this);
      return;
    }

    let id;
    do {
      id = `strapcn-select-${++identifier}`;
    } while (document.getElementById(`${id}-trigger`) || document.getElementById(`${id}-listbox`));
    this._nativeAttributes = new Map(
      ['aria-hidden', 'tabindex'].map((name) => [name, this._select.getAttribute(name)])
    );
    this._hadNativeClass = this._select.classList.contains('strapcn-select-native');
    this._labels = [...this._select.labels].map((label) => ({ label, originalId: label.getAttribute('id') }));
    this._labels.forEach(({ label }, index) => {
      if (!label.id) label.id = `${id}-label-${index}`;
    });

    this._trigger = document.createElement('button');
    this._trigger.type = 'button';
    this._trigger.className = 'strapcn-select-trigger';
    this._trigger.id = `${id}-trigger`;
    this._trigger.setAttribute('role', 'combobox');
    this._trigger.setAttribute('aria-haspopup', 'listbox');
    this._trigger.setAttribute('aria-expanded', 'false');
    this._trigger.setAttribute('aria-controls', `${id}-listbox`);
    this._value = document.createElement('span');
    this._value.className = 'strapcn-select-value';
    const icon = document.createElement('span');
    icon.className = 'strapcn-select-chevron';
    icon.setAttribute('aria-hidden', 'true');
    this._trigger.append(this._value, icon);

    this._popup = document.createElement('div');
    this._popup.className = 'strapcn-select-popup';
    this._popup.setAttribute('popover', 'manual');
    this._list = document.createElement('div');
    this._list.className = 'strapcn-select-list';
    this._list.id = `${id}-listbox`;
    this._list.setAttribute('role', 'listbox');
    this._scrollUp = this._createScrollArrow('up');
    this._scrollDown = this._createScrollArrow('down');
    this._popup.append(this._scrollUp, this._list, this._scrollDown);
    this._error = document.createElement('span');
    this._error.className = 'visually-hidden';
    this._error.id = `${id}-error`;
    this._error.setAttribute('role', 'alert');

    this._select.before(this._trigger);
    this._trigger.after(this._popup, this._error);
    this._select.classList.add('strapcn-select-native');
    this._select.setAttribute('aria-hidden', 'true');
    this._select.tabIndex = -1;
    this._shown = false;
    this._positionGeneration = 0;
    this._invalid = false;

    this._onTriggerClick = () => (this._shown ? this.hide() : this.show());
    this._onKeydown = (event) => this._handleKeydown(event);
    this._onOptionClick = (event) => {
      const row = event.target.closest('.strapcn-select-option');
      if (row && this._popup.contains(row)) this._selectIndex(Number(row.dataset.index));
    };
    this._onOptionMove = (event) => {
      if (event.pointerType !== 'mouse') return;
      const row = event.target.closest('.strapcn-select-option');
      if (row && this._popup.contains(row) && row.getAttribute('aria-disabled') !== 'true') this._focusRow(row);
    };
    this._onListScroll = () => this._syncScrollArrows();
    this._onArrowEnter = (event) => {
      if (event.pointerType === 'mouse') this._startArrowScroll(event.currentTarget);
    };
    this._onArrowDown = (event) => {
      event.preventDefault();
      if (event.pointerType !== 'mouse') event.currentTarget.setPointerCapture(event.pointerId);
      this._startArrowScroll(event.currentTarget);
    };
    this._onArrowStop = () => this._stopArrowScroll();
    this._onOutsidePointer = (event) => {
      if (!this._shown || event.composedPath().includes(this._element)) return;
      this.hide({ restoreFocus: false });
    };
    this._onFocusIn = (event) => {
      if (this._shown && !this._element.contains(event.target)) this.hide({ restoreFocus: false });
    };
    this._onNativeChange = () => this.update();
    this._onInvalid = (event) => {
      event.preventDefault();
      this._invalid = true;
      this._error.textContent = this._select.validationMessage;
      this._syncAttributes();
      const elements = [...(this._select.form?.elements || [])];
      const index = elements.indexOf(this._select);
      const earlierInvalid = elements
        .slice(0, Math.max(index, 0))
        .some((control) => control.willValidate && !control.validity.valid);
      if (!earlierInvalid) this._trigger.focus();
    };
    this._onReset = (event) => {
      window.clearTimeout(this._resetTimer);
      this._resetTimer = window.setTimeout(() => {
        if (!this._element || event.defaultPrevented) return;
        this._invalid = false;
        this._error.textContent = '';
        this.hide({ restoreFocus: false });
        this.update();
      }, 0);
    };
    this._onLabelClick = (event) => {
      if (event.defaultPrevented || event.target.closest('a, button, input, select, textarea')) return;
      event.preventDefault();
      this._trigger.focus();
    };

    this._trigger.addEventListener('click', this._onTriggerClick);
    this._trigger.addEventListener('keydown', this._onKeydown);
    this._popup.addEventListener('keydown', this._onKeydown);
    this._popup.addEventListener('click', this._onOptionClick);
    this._popup.addEventListener('pointermove', this._onOptionMove);
    this._list.addEventListener('scroll', this._onListScroll);
    for (const arrow of [this._scrollUp, this._scrollDown]) {
      arrow.addEventListener('pointermove', this._onArrowEnter);
      arrow.addEventListener('pointerleave', this._onArrowStop);
      arrow.addEventListener('pointerdown', this._onArrowDown);
      arrow.addEventListener('pointerup', this._onArrowStop);
      arrow.addEventListener('pointercancel', this._onArrowStop);
    }
    this._select.addEventListener('change', this._onNativeChange);
    this._select.addEventListener('invalid', this._onInvalid);
    this._labels.forEach(({ label }) => label.addEventListener('click', this._onLabelClick));
    document.addEventListener('pointerdown', this._onOutsidePointer, true);
    document.addEventListener('focusin', this._onFocusIn, true);

    this._observer = new window.MutationObserver(() => this.update());
    this._observer.observe(this._select, {
      attributes: true,
      attributeFilter: [
        'disabled',
        'required',
        'form',
        'hidden',
        'label',
        'selected',
        'value',
        'aria-label',
        'aria-labelledby',
        'aria-describedby',
        'aria-invalid',
        'data-strapcn-select-trigger-label'
      ],
      childList: true,
      characterData: true,
      subtree: true
    });
    for (let parent = this._select.parentElement; parent; parent = parent.parentElement) {
      if (parent.matches('fieldset'))
        this._observer.observe(parent, { attributes: true, attributeFilter: ['disabled'] });
    }
    this.update();
  }

  show() {
    if (!this._element || this._shown || this._trigger.disabled) return;
    if (openSelect && openSelect !== this) {
      openSelect.hide({ restoreFocus: false });
      if (openSelect) return;
    }
    const event = EventHandler.trigger(this._element, 'show.bs.strapcn-select');
    if (event.defaultPrevented || !this._element) return;
    this._shown = true;
    openSelect = this;
    this._trigger.setAttribute('aria-expanded', 'true');
    this._popup.style.visibility = 'hidden';
    this._popup.removeAttribute('aria-hidden');
    this._popup.dataset.motion = this._element.dataset.strapcnSelectPlacement === 'edge' ? 'edge' : 'aligned';
    this._popup.dataset.side = 'bottom';
    this._alignOnNextPosition = true;
    this._popup.showPopover();
    this._cleanup = autoUpdate(this._trigger, this._popup, () => this._position());
    const selected = this._popup.querySelector('[aria-selected="true"]:not([aria-disabled="true"])');
    this._focusRow(selected || this._enabledRows()[0]);
    EventHandler.trigger(this._element, 'shown.bs.strapcn-select');
  }

  hide({ restoreFocus = true } = {}) {
    if (!this._shown) return;
    const event = EventHandler.trigger(this._element, 'hide.bs.strapcn-select');
    if (event.defaultPrevented || !this._element) return;
    this._shown = false;
    this._positionGeneration++;
    this._cleanup?.();
    this._cleanup = null;
    this._stopArrowScroll();
    if (openSelect === this) openSelect = null;
    if (this._popup.matches(':popover-open')) this._popup.hidePopover();
    this._trigger.setAttribute('aria-expanded', 'false');
    if (restoreFocus && !this._trigger.disabled) this._trigger.focus({ preventScroll: true });
    this._popup.setAttribute('aria-hidden', 'true');
    EventHandler.trigger(this._element, 'hidden.bs.strapcn-select');
  }

  update() {
    if (!this._element) return;
    this._bindForm();
    if (this._select.validity.valid) {
      this._invalid = false;
      this._error.textContent = '';
    }
    this._syncAttributes();
    this._renderOptions();
    if (this._trigger.disabled && this._shown) this.hide({ restoreFocus: false });
  }

  getValue() {
    return this._select?.value ?? '';
  }

  setValue(value) {
    if (!this._select) return false;
    const index = [...this._select.options].findIndex((option) => option.value === String(value));
    return this._selectIndex(index, false);
  }

  dispose() {
    if (this._shown) {
      this._shown = false;
      this._cleanup?.();
      if (this._popup.matches(':popover-open')) this._popup.hidePopover();
    }
    this._positionGeneration++;
    this._stopArrowScroll();
    if (openSelect === this) openSelect = null;
    window.clearTimeout(this._resetTimer);
    this._observer?.disconnect();
    this._form?.removeEventListener('reset', this._onReset);
    this._trigger?.removeEventListener('click', this._onTriggerClick);
    this._trigger?.removeEventListener('keydown', this._onKeydown);
    this._popup?.removeEventListener('keydown', this._onKeydown);
    this._popup?.removeEventListener('click', this._onOptionClick);
    this._popup?.removeEventListener('pointermove', this._onOptionMove);
    this._list?.removeEventListener('scroll', this._onListScroll);
    for (const arrow of [this._scrollUp, this._scrollDown]) {
      arrow?.removeEventListener('pointermove', this._onArrowEnter);
      arrow?.removeEventListener('pointerleave', this._onArrowStop);
      arrow?.removeEventListener('pointerdown', this._onArrowDown);
      arrow?.removeEventListener('pointerup', this._onArrowStop);
      arrow?.removeEventListener('pointercancel', this._onArrowStop);
    }
    this._select?.removeEventListener('change', this._onNativeChange);
    this._select?.removeEventListener('invalid', this._onInvalid);
    document.removeEventListener('pointerdown', this._onOutsidePointer, true);
    document.removeEventListener('focusin', this._onFocusIn, true);
    this._labels?.forEach(({ label, originalId }) => {
      label.removeEventListener('click', this._onLabelClick);
      if (originalId === null) label.removeAttribute('id');
      else label.id = originalId;
    });
    if (this._select) {
      if (!this._hadNativeClass) this._select.classList.remove('strapcn-select-native');
      for (const [name, value] of this._nativeAttributes) {
        if (value === null) this._select.removeAttribute(name);
        else this._select.setAttribute(name, value);
      }
    }
    this._trigger?.remove();
    this._popup?.remove();
    this._error?.remove();
    super.dispose();
  }

  _bindForm() {
    const form = this._select.form;
    if (form === this._form) return;
    this._form?.removeEventListener('reset', this._onReset);
    this._form = form;
    this._form?.addEventListener('reset', this._onReset);
  }

  _createScrollArrow(direction) {
    const arrow = document.createElement('div');
    arrow.className = `strapcn-select-scroll-arrow strapcn-select-scroll-${direction}`;
    arrow.dataset.direction = direction;
    arrow.setAttribute('aria-hidden', 'true');
    arrow.hidden = true;
    return arrow;
  }

  _syncScrollArrows() {
    if (!this._list) return;
    const max = Math.max(0, this._list.scrollHeight - this._list.clientHeight);
    this._scrollUp.hidden = this._list.scrollTop <= 1;
    this._scrollDown.hidden = this._list.scrollTop >= max - 1;
  }

  _startArrowScroll(arrow) {
    if (!this._shown || arrow.hidden) return;
    this._stopArrowScroll();
    const direction = arrow.dataset.direction === 'up' ? -1 : 1;
    const step = () => {
      if (!this._shown || arrow.hidden) {
        this._stopArrowScroll();
        return;
      }
      this._list.scrollTop += direction * 8;
      this._syncScrollArrows();
    };
    step();
    this._scrollTimer = window.setInterval(step, 25);
  }

  _stopArrowScroll() {
    window.clearInterval(this._scrollTimer);
    this._scrollTimer = null;
  }

  _syncAttributes() {
    this._trigger.disabled = this._select.matches(':disabled');
    this._trigger.setAttribute('aria-required', String(this._select.required));
    const labelledBy =
      this._select.getAttribute('aria-labelledby') || this._labels.map(({ label }) => label.id).join(' ');
    if (labelledBy) {
      this._trigger.setAttribute('aria-labelledby', labelledBy);
      this._list.setAttribute('aria-labelledby', labelledBy);
      this._trigger.removeAttribute('aria-label');
      this._list.removeAttribute('aria-label');
    } else {
      const label = this._select.getAttribute('aria-label') || 'Select an option';
      this._trigger.setAttribute('aria-label', label);
      this._list.setAttribute('aria-label', label);
      this._trigger.removeAttribute('aria-labelledby');
      this._list.removeAttribute('aria-labelledby');
    }
    const describedBy = [this._select.getAttribute('aria-describedby'), this._invalid ? this._error.id : '']
      .filter(Boolean)
      .join(' ');
    if (describedBy) this._trigger.setAttribute('aria-describedby', describedBy);
    else this._trigger.removeAttribute('aria-describedby');
    if (this._invalid || this._select.getAttribute('aria-invalid') === 'true')
      this._trigger.setAttribute('aria-invalid', 'true');
    else this._trigger.removeAttribute('aria-invalid');
    const selected = this._select.selectedOptions[0];
    const triggerLabel = selected?.getAttribute('data-strapcn-select-trigger-label');
    this._value.textContent =
      triggerLabel ?? (selected?.label || this._element.dataset.strapcnPlaceholder || 'Select an option');
    this._trigger.toggleAttribute('data-placeholder', !selected || selected.value === '');
  }

  _renderOptions() {
    const previous = this._popup.querySelector(':focus')?.dataset.index;
    this._list.replaceChildren();
    const addOption = (option, parent) => {
      if (option.hidden) return;
      const row = document.createElement('div');
      row.className = 'strapcn-select-option';
      row.dataset.index = String(option.index);
      row.id = `${this._list.id}-option-${option.index}`;
      row.tabIndex = -1;
      row.setAttribute('role', 'option');
      row.setAttribute('aria-selected', String(option.selected));
      if (option.disabled || option.parentElement?.disabled) row.setAttribute('aria-disabled', 'true');
      row.textContent = option.label;
      parent.append(row);
    };
    for (const child of this._select.children) {
      if (child.tagName === 'OPTION') addOption(child, this._list);
      if (child.tagName !== 'OPTGROUP' || child.hidden) continue;
      const group = document.createElement('div');
      group.setAttribute('role', 'group');
      group.setAttribute('aria-label', child.label);
      const label = document.createElement('div');
      label.className = 'strapcn-select-label';
      label.textContent = child.label;
      group.append(label);
      for (const option of child.children) if (option.tagName === 'OPTION') addOption(option, group);
      this._list.append(group);
    }
    if (this._shown) {
      const active = [...this._popup.querySelectorAll('.strapcn-select-option')].find(
        (row) => row.dataset.index === previous
      );
      this._focusRow(active || this._popup.querySelector('[aria-selected="true"]') || this._enabledRows()[0]);
    }
  }

  _enabledRows() {
    return [...this._popup.querySelectorAll('.strapcn-select-option:not([aria-disabled="true"])')];
  }

  _focusRow(row) {
    if (!row || row.getAttribute('aria-disabled') === 'true') return;
    this._popup.querySelectorAll('.strapcn-select-option').forEach((item) => (item.tabIndex = item === row ? 0 : -1));
    if (this._popup.style.visibility === 'hidden') {
      this._pendingRowIndex = row.dataset.index;
      return;
    }
    let attempts = 0;
    const applyFocus = () => {
      if (!this._shown) return;
      void row.offsetWidth;
      row.focus({ preventScroll: true });
      if (document.activeElement !== row && attempts < 8) {
        attempts += 1;
        window.requestAnimationFrame(applyFocus);
      }
    };
    applyFocus();
    for (let pass = 0; pass < 2; pass++) {
      this._syncScrollArrows();
      const list = this._list.getBoundingClientRect();
      const option = row.getBoundingClientRect();
      const top = list.top + (this._scrollUp.hidden ? 0 : 24);
      const bottom = list.bottom - (this._scrollDown.hidden ? 0 : 24);
      if (option.top < top) this._list.scrollTop -= top - option.top;
      else if (option.bottom > bottom) this._list.scrollTop += option.bottom - bottom;
      else break;
    }
    this._syncScrollArrows();
  }

  _selectIndex(index, close = true) {
    const option = this._select.options[index];
    if (!option || option.disabled || option.parentElement?.disabled || this._trigger.disabled) return false;
    const native = this._select;
    const changed = native.selectedIndex !== index;
    native.selectedIndex = index;
    this.update();
    if (close && this._element) this.hide();
    if (changed) {
      native.dispatchEvent(new Event('input', { bubbles: true }));
      native.dispatchEvent(new Event('change', { bubbles: true }));
    }
    return true;
  }

  _handleKeydown(event) {
    if (event.isComposing || event.ctrlKey || event.metaKey || this._trigger.disabled) return;
    const key = event.key;
    if (!this._shown && ['ArrowDown', 'ArrowUp', 'Enter', ' '].includes(key)) {
      event.preventDefault();
      this.show();
      return;
    }
    if (this._shown && key === 'Escape') {
      event.preventDefault();
      event.stopPropagation();
      this.hide();
      return;
    }
    if (this._shown && key === 'Tab') {
      window.setTimeout(() => this._element && this.hide({ restoreFocus: false }), 0);
      return;
    }
    const rows = this._enabledRows();
    if (this._shown && ['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(key)) {
      event.preventDefault();
      const current = rows.indexOf(document.activeElement);
      const index =
        key === 'Home'
          ? 0
          : key === 'End'
            ? rows.length - 1
            : (current + (key === 'ArrowDown' ? 1 : -1) + rows.length) % rows.length;
      this._focusRow(rows[index]);
      return;
    }
    if (this._shown && ['Enter', ' '].includes(key)) {
      event.preventDefault();
      const row = document.activeElement.closest('.strapcn-select-option');
      if (row && this._popup.contains(row)) this._selectIndex(Number(row.dataset.index));
      return;
    }
    if (key.length === 1 && !event.altKey && key !== ' ') {
      event.preventDefault();
      const now = Date.now();
      this._query = now - (this._queryTime || 0) > 700 ? key : (this._query || '') + key;
      this._queryTime = now;
      const query = [...this._query].every((char) => char.toLocaleLowerCase() === key.toLocaleLowerCase())
        ? key
        : this._query;
      if (!this._shown) this.show();
      const options = this._enabledRows();
      const start = Math.max(0, options.indexOf(document.activeElement) + 1);
      const ordered = [...options.slice(start), ...options.slice(0, start)];
      const match = ordered.find((row) =>
        row.textContent.trim().toLocaleLowerCase().startsWith(query.toLocaleLowerCase())
      );
      this._focusRow(match);
    }
  }

  async _position() {
    const generation = ++this._positionGeneration;
    let x;
    let y;
    let placement;
    if (this._element.dataset.strapcnSelectPlacement === 'edge') {
      ({ x, y, placement } = await computePosition(this._trigger, this._popup, {
        strategy: 'fixed',
        placement: 'bottom-start',
        middleware: [
          offset(4),
          flip({ padding: 8 }),
          shift({ padding: 8 }),
          size({
            padding: 8,
            apply: ({ availableHeight, availableWidth, rects, elements }) => {
              elements.floating.style.maxHeight = `${Math.max(0, availableHeight)}px`;
              elements.floating.style.width = `${Math.max(0, Math.min(rects.reference.width, availableWidth))}px`;
            }
          })
        ]
      }));
    } else {
      const padding = 8;
      const viewportHeight = window.innerHeight;
      const trigger = this._trigger.getBoundingClientRect();
      this._popup.style.width = `${Math.max(0, Math.min(trigger.width, window.innerWidth - padding * 2))}px`;
      if (this._alignOnNextPosition) {
        this._popup.style.maxHeight = `${Math.max(0, viewportHeight - padding * 2)}px`;
        this._list.scrollTop = 0;
        const row = this._popup.querySelector('[aria-selected="true"]') || this._enabledRows()[0];
        const popup = this._popup.getBoundingClientRect();
        const selected = row?.getBoundingClientRect();
        const rowOffset = selected ? selected.top - popup.top : 0;
        const target = trigger.top + (trigger.height - (selected?.height || 0)) / 2;
        const desiredTop = target - rowOffset;
        if (selected && desiredTop < padding) {
          const neededScroll = padding - desiredTop;
          const arrowSpace =
            (rowOffset > 4 ? 24 : 0) + (rowOffset + selected.height < this._list.scrollHeight - 4 ? 24 : 0);
          const height = Math.max(selected.height + padding + arrowSpace, this._list.scrollHeight - neededScroll);
          this._popup.style.maxHeight = `${Math.min(viewportHeight - padding * 2, height)}px`;
        } else if (selected && desiredTop + popup.height > viewportHeight - padding) {
          const arrowSpace =
            (rowOffset > 4 ? 24 : 0) + (rowOffset + selected.height < this._list.scrollHeight - 4 ? 24 : 0);
          const height = Math.max(selected.height + padding + arrowSpace, viewportHeight - padding - desiredTop);
          this._popup.style.maxHeight = `${Math.min(viewportHeight - padding * 2, height)}px`;
        }
        const maxTop = Math.max(padding, viewportHeight - padding - this._popup.getBoundingClientRect().height);
        y = Math.max(padding, Math.min(desiredTop, maxTop));
        this._list.scrollTop = Math.max(0, y + rowOffset - target);
        this._alignmentOffset = y - trigger.top;
      } else {
        const maxTop = Math.max(padding, viewportHeight - padding - this._popup.getBoundingClientRect().height);
        y = Math.max(padding, Math.min(trigger.top + this._alignmentOffset, maxTop));
      }
      ({ x } = await computePosition(this._trigger, this._popup, {
        strategy: 'fixed',
        placement: 'bottom-start',
        middleware: [shift({ padding })]
      }));
    }
    if (!this._shown || generation !== this._positionGeneration) return;
    this._alignOnNextPosition = false;
    this._popup.dataset.side = placement?.startsWith('top') ? 'top' : 'bottom';
    Object.assign(this._popup.style, { left: `${x}px`, top: `${y}px`, visibility: 'visible' });
    this._syncScrollArrows();
    if (this._pendingRowIndex !== undefined && this._pendingRowIndex !== null) {
      const row = [...this._popup.querySelectorAll('.strapcn-select-option')].find(
        (item) => item.dataset.index === this._pendingRowIndex
      );
      this._pendingRowIndex = null;
      this._focusRow(row);
    }
  }
}

export default Select;
