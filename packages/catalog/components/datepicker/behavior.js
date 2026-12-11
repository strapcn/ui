import BaseComponent from 'bootstrap/js/dist/base-component.js';
import Datepicker from 'bootstrap/js/dist/datepicker.js';
import EventHandler from 'bootstrap/js/dist/dom/event-handler.js';

/** Connects a Datepicker's completed range to two native form fields. */
class DateRange extends BaseComponent {
  static get NAME() {
    return 'strapcn-date-range';
  }

  constructor(element, config) {
    super(element, config);
    if (!this._element) return;
    this._trigger = this._element.querySelector('[data-bs-toggle="datepicker"]');
    this._start = this._element.querySelector('[data-strapcn-range-start]');
    this._end = this._element.querySelector('[data-strapcn-range-end]');
    if (
      !this._trigger ||
      !(this._start instanceof window.HTMLInputElement) ||
      !(this._end instanceof window.HTMLInputElement)
    ) {
      BaseComponent.prototype.dispose.call(this);
      return;
    }
    this._picker = Datepicker.getOrCreateInstance(this._trigger);
    this._initialDates = this._picker.getSelectedDates();
    this._initialDisabled = [this._start.disabled, this._end.disabled];
    this._form = this._start.form && this._start.form === this._end.form ? this._start.form : null;
    const popupId = this._trigger.getAttribute('aria-controls');
    this._popup = popupId ? document.getElementById(popupId) : null;
    this._rangeCells = new WeakMap();
    if (this._popup) {
      this._rangeObserver = new window.MutationObserver(() => this._syncRangeAccessibility());
      this._rangeObserver.observe(this._popup, {
        attributes: true,
        attributeFilter: ['data-vc-date-selected'],
        childList: true,
        subtree: true
      });
      this._syncRangeAccessibility();
    }
    if (
      this._element.hasAttribute('data-strapcn-range-stack') &&
      this._popup &&
      typeof this._picker._getDisplayMonths === 'function'
    ) {
      this._originalStack = this._popup.getAttribute('data-strapcn-range-stack');
      this._hadOwnDisplayMonths = Object.hasOwn(this._picker, '_getDisplayMonths');
      this._originalDisplayMonths = this._picker._getDisplayMonths;
      this._stackDisplayMonths = () => this._picker._config.displayMonthsCount;
      this._picker._getDisplayMonths = this._stackDisplayMonths;
      this._popup.setAttribute('data-strapcn-range-stack', '');
      this._picker._syncDisplayMonths?.();
    }
    this._onChange = () => {
      this.update({ notify: true });
      if (!this._element?.hasAttribute('data-strapcn-range-stay-open')) return;
      this._keepOpen = true;
      window.clearTimeout(this._keepOpenTimer);
      this._keepOpenTimer = window.setTimeout(() => {
        this._keepOpen = false;
      }, 0);
    };
    this._onHide = (event) => {
      if (this._keepOpen) {
        event.preventDefault();
        this._keepOpen = false;
        window.clearTimeout(this._keepOpenTimer);
        return;
      }
      window.clearTimeout(this._hideTimer);
      this._hideTimer = window.setTimeout(() => {
        if (this._element && !event.defaultPrevented) this.update();
      }, 0);
    };
    this._onPopupClick = (event) => {
      const button = event.target.closest('[data-vc-date-btn]');
      const date = button?.closest('[data-vc-date]')?.getAttribute('data-vc-date');
      const pending = this._picker?._calendar?.context?.selectedDates;
      if (
        !button ||
        button.matches(':disabled') ||
        !/^\d{4}-\d{2}-\d{2}$/.test(date || '') ||
        !this._picker?._pendingRange ||
        pending?.[0] !== date
      )
        return;
      event.preventDefault();
      event.stopPropagation();
      const hadFocus = this._popup.contains(document.activeElement);
      this._picker.setSelectedDates([date, date]);
      EventHandler.trigger(this._trigger, 'change.bs.datepicker', { dates: [date, date], event });
      if (!this._element) return;
      if (!this._element.hasAttribute('data-strapcn-range-stay-open')) this._picker.hide();
      else if (hadFocus) {
        const selector = `[data-vc-date="${date}"][data-vc-date-month="current"] [data-vc-date-btn]`;
        (this._popup.querySelector(selector) || this._popup).focus({ preventScroll: true });
      }
    };
    this._onReset = (event) => {
      window.clearTimeout(this._resetTimer);
      this._resetTimer = window.setTimeout(() => {
        if (!this._element || event.defaultPrevented) return;
        this._picker.hide();
        this._picker.setSelectedDates(this._initialDates);
        this.update();
      }, 0);
    };
    this._trigger.addEventListener('change.bs.datepicker', this._onChange);
    this._trigger.addEventListener('hide.bs.datepicker', this._onHide);
    this._popup?.addEventListener('click', this._onPopupClick, true);
    this._form?.addEventListener('reset', this._onReset);
    this._observer = new window.MutationObserver(() => this._syncDisabled());
    this._observer.observe(this._trigger, { attributes: true, attributeFilter: ['class', 'disabled'] });
    this.update();
  }

  _syncDisabled() {
    const disabled =
      this._trigger.matches(':disabled, .disabled') ||
      (this._trigger.hasAttribute('disabled') && this._trigger.getAttribute('disabled') !== 'false');
    this._start.disabled = this._initialDisabled[0] || disabled;
    this._end.disabled = this._initialDisabled[1] || disabled;
  }

  _syncRangeAccessibility() {
    const suffix = this._element.dataset.strapcnRangeSelectedLabel || 'selected';
    this._popup.querySelectorAll('[data-vc-date]').forEach((cell) => {
      const saved = this._rangeCells.get(cell);
      if (!cell.hasAttribute('data-vc-date-selected')) {
        if (saved) this._restoreRangeCell(cell, saved);
        return;
      }
      const button = cell.querySelector('[data-vc-date-btn]');
      if (!saved) {
        this._rangeCells.set(cell, {
          selected: cell.getAttribute('aria-selected'),
          button,
          label: button?.getAttribute('aria-label')
        });
      }
      if (cell.getAttribute('aria-selected') !== 'true') cell.setAttribute('aria-selected', 'true');
      const state = this._rangeCells.get(cell);
      if (state.button && state.label && !state.label.toLocaleLowerCase().endsWith(suffix.toLocaleLowerCase())) {
        const label = `${state.label}, ${suffix}`;
        if (state.button.getAttribute('aria-label') !== label) state.button.setAttribute('aria-label', label);
      }
    });
  }

  _restoreRangeCell(cell, saved) {
    if (saved.selected === null) cell.removeAttribute('aria-selected');
    else cell.setAttribute('aria-selected', saved.selected);
    if (saved.button && saved.label !== undefined) {
      if (saved.label === null) saved.button.removeAttribute('aria-label');
      else saved.button.setAttribute('aria-label', saved.label);
    }
    this._rangeCells.delete(cell);
  }

  update({ notify = false } = {}) {
    const dates = this._picker.getSelectedDates();
    const values = [dates[0] || '', dates.length > 1 ? dates.at(-1) : ''];
    const changed = [this._start, this._end].filter((input, index) => {
      const different = input.value !== values[index];
      input.value = values[index];
      return different;
    });
    const separator = this._element.getAttribute('data-strapcn-range-separator');
    const display = this._trigger.querySelector('[data-bs-datepicker-display]');
    if (separator !== null && display && dates.length > 1)
      display.textContent = display.textContent.replace(' – ', separator);
    this._syncDisabled();
    if (notify) {
      for (const input of changed) {
        input.dispatchEvent(new window.Event('input', { bubbles: true }));
        input.dispatchEvent(new window.Event('change', { bubbles: true }));
      }
    }
  }

  dispose() {
    window.clearTimeout(this._resetTimer);
    window.clearTimeout(this._keepOpenTimer);
    window.clearTimeout(this._hideTimer);
    this._observer.disconnect();
    this._rangeObserver?.disconnect();
    this._popup?.querySelectorAll('[data-vc-date]').forEach((cell) => {
      const saved = this._rangeCells.get(cell);
      if (saved) this._restoreRangeCell(cell, saved);
    });
    this._trigger.removeEventListener('change.bs.datepicker', this._onChange);
    this._trigger.removeEventListener('hide.bs.datepicker', this._onHide);
    this._popup?.removeEventListener('click', this._onPopupClick, true);
    this._form?.removeEventListener('reset', this._onReset);
    if (this._picker?._getDisplayMonths === this._stackDisplayMonths) {
      if (this._hadOwnDisplayMonths) this._picker._getDisplayMonths = this._originalDisplayMonths;
      else delete this._picker._getDisplayMonths;
      if (this._originalStack === null) this._popup?.removeAttribute('data-strapcn-range-stack');
      else this._popup?.setAttribute('data-strapcn-range-stack', this._originalStack);
      this._picker._syncDisplayMonths?.();
    }
    this._start.disabled = this._initialDisabled[0];
    this._end.disabled = this._initialDisabled[1];
    super.dispose();
  }
}

export default DateRange;
