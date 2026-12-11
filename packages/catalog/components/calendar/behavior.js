import BaseComponent from 'bootstrap/js/dist/base-component.js';
import Datepicker from 'bootstrap/js/dist/datepicker.js';

/** Adds optional compact labels and caption variants to a Datepicker. */
class CalendarPresentation extends BaseComponent {
  static get NAME() {
    return 'strapcn-calendar';
  }

  constructor(element, config) {
    super(element, config);
    if (!this._element) return;
    this._picker = Datepicker.getOrCreateInstance(this._element);
    const id = this._element.getAttribute('aria-controls');
    this._calendar = id ? document.getElementById(id) : this._element.querySelector('[data-vc="calendar"]');
    if (!this._calendar) {
      BaseComponent.prototype.dispose.call(this);
      return;
    }

    this._weekdays = new WeakMap();
    this._customWeekdays = new WeakSet();
    this._buttons = new WeakMap();
    this._staticCaption = this._element.dataset.strapcnCalendarCaption === 'static';
    this._dropdownCaption = this._element.dataset.strapcnCalendarCaption === 'dropdown';
    this._originalCaption = this._calendar.getAttribute('data-strapcn-calendar-caption');
    if (this._staticCaption) this._calendar.setAttribute('data-strapcn-calendar-caption', 'static');
    this._observer = new window.MutationObserver(() => this._render());
    this._observer.observe(this._calendar, { childList: true, subtree: true, characterData: true });
    this._hostObserver = new window.MutationObserver(() => this._render());
    this._hostObserver.observe(this._element, { attributes: true, attributeFilter: ['class', 'disabled'] });
    this._hostChildObserver = new window.MutationObserver(() => this._rebind());
    this._hostChildObserver.observe(this._element, { childList: true, subtree: true });
    for (let ancestor = this._element.parentElement; ancestor; ancestor = ancestor.parentElement) {
      if (ancestor.matches('fieldset'))
        this._hostObserver.observe(ancestor, { attributes: true, attributeFilter: ['disabled'] });
    }
    this._render();
  }

  _labelGrids() {
    this._calendar.querySelectorAll('[data-vc="grid"], [data-vc="content"][role="grid"]').forEach((grid) => {
      const columns = [...grid.querySelectorAll('[data-vc="column"]')];
      const labels = columns
        .map((column) => {
          const month = column.querySelector('[data-vc="month"]')?.textContent.trim();
          const year = column.querySelector('[data-vc="year"]')?.textContent.trim();
          return month && year ? `${month} ${year}` : '';
        })
        .filter(Boolean);
      if (!labels.length) {
        const scope = grid.closest('[data-vc="column"]') || this._calendar;
        const month = scope.querySelector('[data-vc="month"]')?.textContent.trim();
        const year = scope.querySelector('[data-vc="year"]')?.textContent.trim();
        if (month && year) labels.push(`${month} ${year}`);
      }
      if (!labels.length) return;
      grid.setAttribute('role', 'grid');
      grid.setAttribute('aria-label', labels.join(' – '));
    });
  }

  _render() {
    this._labelGrids();
    const days = [...this._calendar.querySelectorAll('[data-vc-week-day]')];
    const hasSegmenter = Boolean(window.Intl?.Segmenter);
    const texts = days.map((day) => {
      const cached = this._weekdays.get(day);
      const current = day.textContent.trim();
      // Content changed outside this adapter (for example a locale demo that
      // supplies its own label). Keep the authored text as the original.
      if (cached && current !== cached.short && current !== cached.original) {
        this._customWeekdays.add(day);
        if (!hasSegmenter) return current;
        this._weekdays.set(day, {
          original: current,
          short: current,
          label: cached.label ?? day.getAttribute('aria-label')
        });
        return current;
      }
      if (this._customWeekdays.has(day) && !hasSegmenter) return current;
      return cached?.original ?? current;
    });
    const shorts = this._shortWeekdays(texts);
    days.forEach((day, index) => {
      if (this._customWeekdays.has(day) && !hasSegmenter) return;
      const original = texts[index];
      if (!original) return;
      const short = shorts[index];
      const previous = this._weekdays.get(day);
      const label = previous ? previous.label : day.getAttribute('aria-label');
      if (!day.hasAttribute('aria-label')) day.setAttribute('aria-label', original);
      if (day.textContent !== short) day.textContent = short;
      this._weekdays.set(day, { original, short, label });
    });

    if (this._dropdownCaption) {
      this._renderDropdowns();
      return;
    }
    if (!this._staticCaption) return;
    this._calendar.querySelectorAll('[data-vc-header="content"]').forEach((header) => {
      const month = header.querySelector('.vc-month');
      const year = header.querySelector('.vc-year');
      if (!month || !year) return;
      [month, year].forEach((button) => {
        if (!this._buttons.has(button)) this._buttons.set(button, button.hasAttribute('hidden'));
        button.hidden = true;
      });
      let caption = header.querySelector('[data-strapcn-calendar-caption-text]');
      if (!caption) {
        caption = document.createElement('span');
        caption.className = 'strapcn-calendar-caption';
        caption.setAttribute('data-strapcn-calendar-caption-text', '');
        header.append(caption);
      }
      const text = `${month.textContent.trim()} ${year.textContent.trim()}`;
      if (caption.textContent !== text) caption.textContent = text;
    });
  }

  _shortWeekdays(texts) {
    const segmenter = window.Intl?.Segmenter ? new window.Intl.Segmenter(undefined, { granularity: 'grapheme' }) : null;
    const parts = texts.map((text) => {
      const lastWord = text.split(/\s+/).filter(Boolean).pop() || text;
      const candidate = lastWord.replace(/^ال/, '') || lastWord;
      return segmenter ? [...segmenter.segment(candidate)].map((part) => part.segment) : Array.from(candidate);
    });
    for (let length = 2; length <= 6; length += 1) {
      const candidates = parts.map((list) => list.slice(0, length).join(''));
      if (new Set(candidates).size === candidates.length) return candidates;
    }
    return parts.map((list) => list.join(''));
  }

  _rebind() {
    const id = this._element.getAttribute('aria-controls');
    const calendar = id ? document.getElementById(id) : this._element.querySelector('[data-vc="calendar"]');
    if (calendar === this._calendar) return;
    this._observer?.disconnect();
    this._calendar = calendar;
    if (!calendar) return;
    this._originalCaption = calendar.getAttribute('data-strapcn-calendar-caption');
    if (this._staticCaption) calendar.setAttribute('data-strapcn-calendar-caption', 'static');
    this._observer = new window.MutationObserver(() => this._render());
    this._observer.observe(calendar, { childList: true, subtree: true, characterData: true });
    this._render();
  }

  _calendarState() {
    // Bootstrap's keyboard navigation uses this VCP instance too; its public
    // Datepicker API does not expose navigation without changing selection.
    const calendar = this._picker?._calendar;
    const context = calendar?.context;
    const min = /^(\d{4})-(\d{2})-\d{2}$/.exec(context?.displayDateMin || '');
    const max = /^(\d{4})-(\d{2})-\d{2}$/.exec(context?.displayDateMax || '');
    if (
      typeof calendar?.set !== 'function' ||
      !min ||
      !max ||
      context.displayMonthsCount !== 1 ||
      !Array.isArray(context.locale?.months?.short) ||
      context.locale.months.short.length !== 12
    )
      return null;
    const minMonth = Number(min[1]) * 12 + Number(min[2]) - 1;
    const maxMonth = Number(max[1]) * 12 + Number(max[2]) - 1;
    if (minMonth > maxMonth) return null;
    return { calendar, context, minMonth, maxMonth };
  }

  _createDropdowns() {
    const wrapper = document.createElement('span');
    wrapper.className = 'strapcn-calendar-dropdowns';
    this._selects = {};
    for (const kind of ['month', 'year']) {
      const root = document.createElement('span');
      root.className = 'strapcn-calendar-dropdown';
      const select = document.createElement('select');
      select.className = 'strapcn-calendar-dropdown-select';
      const display = document.createElement('span');
      display.className = 'strapcn-calendar-dropdown-display';
      display.setAttribute('aria-hidden', 'true');
      select.addEventListener('change', this._onDropdownChange);
      root.append(select, display);
      wrapper.append(root);
      this._selects[kind] = { select, display };
    }
    this._dropdowns = wrapper;
  }

  _renderDropdowns() {
    const state = this._calendarState();
    const headers = this._calendar.querySelectorAll('[data-vc-header="content"]');
    const header = headers.length === 1 ? headers[0] : null;
    const monthButton = header?.querySelector('.vc-month');
    const yearButton = header?.querySelector('.vc-year');
    if (!state || !monthButton || !yearButton) {
      this._restoreDropdowns();
      return;
    }
    const { context, minMonth, maxMonth } = state;
    if (!this._dropdowns) {
      this._onDropdownChange = (event) => this._changeDropdown(event);
      this._createDropdowns();
    }
    this._calendar.setAttribute('data-strapcn-calendar-caption', 'dropdown');
    [monthButton, yearButton].forEach((button) => {
      if (!this._buttons.has(button)) this._buttons.set(button, button.hasAttribute('hidden'));
      button.hidden = true;
    });
    if (this._dropdowns.parentElement !== header) header.append(this._dropdowns);

    const month = this._selects.month;
    const year = this._selects.year;
    const disabled =
      this._element.matches(':disabled, .disabled') ||
      (this._element.hasAttribute('disabled') && this._element.getAttribute('disabled') !== 'false');
    month.select.disabled = disabled;
    year.select.disabled = disabled;
    month.select.setAttribute(
      'aria-label',
      this._element.dataset.strapcnCalendarMonthLabel || monthButton.getAttribute('aria-label') || 'Choose month'
    );
    year.select.setAttribute(
      'aria-label',
      this._element.dataset.strapcnCalendarYearLabel || yearButton.getAttribute('aria-label') || 'Choose year'
    );
    const labels = context.locale.months.short;
    const key = JSON.stringify([minMonth, maxMonth, labels]);
    if (this._optionsKey !== key) {
      const monthOptions = document.createDocumentFragment();
      labels.forEach((label, index) => monthOptions.append(new window.Option(label, String(index))));
      const yearOptions = document.createDocumentFragment();
      for (let value = Math.floor(minMonth / 12); value <= Math.floor(maxMonth / 12); value++) {
        yearOptions.append(new window.Option(String(value), String(value)));
      }
      month.select.replaceChildren(monthOptions);
      year.select.replaceChildren(yearOptions);
      this._optionsKey = key;
    }
    [...month.select.options].forEach((option, index) => {
      const candidate = context.selectedYear * 12 + index;
      option.disabled = candidate < minMonth || candidate > maxMonth;
    });
    month.select.value = String(context.selectedMonth);
    year.select.value = String(context.selectedYear);
    if (month.display.textContent !== labels[context.selectedMonth])
      month.display.textContent = labels[context.selectedMonth];
    if (year.display.textContent !== String(context.selectedYear))
      year.display.textContent = String(context.selectedYear);
  }

  _changeDropdown(event) {
    const state = this._calendarState();
    if (
      !state ||
      event.currentTarget.matches(':disabled') ||
      event.currentTarget.selectedOptions[0]?.disabled !== false
    )
      return;
    const { calendar, context, minMonth, maxMonth } = state;
    const month =
      event.currentTarget === this._selects.month.select ? Number(event.currentTarget.value) : context.selectedMonth;
    const year =
      event.currentTarget === this._selects.year.select ? Number(event.currentTarget.value) : context.selectedYear;
    if (!Number.isInteger(month) || !Number.isInteger(year) || month < 0 || month > 11) return;
    const selected = Math.min(maxMonth, Math.max(minMonth, year * 12 + month));
    const hadFocus = document.activeElement === event.currentTarget;
    calendar.set({
      selectedYear: Math.floor(selected / 12),
      selectedMonth: selected % 12,
      selectedDates: [...context.selectedDates]
    });
    this._render();
    if (hadFocus && event.currentTarget.isConnected) event.currentTarget.focus({ preventScroll: true });
  }

  _restoreDropdowns() {
    this._dropdowns?.remove();
    this._calendar.querySelectorAll('.vc-month, .vc-year').forEach((button) => {
      if (this._buttons.has(button)) button.hidden = this._buttons.get(button);
    });
    if (this._originalCaption === null) this._calendar.removeAttribute('data-strapcn-calendar-caption');
    else this._calendar.setAttribute('data-strapcn-calendar-caption', this._originalCaption);
  }

  dispose() {
    this._observer.disconnect();
    this._hostObserver.disconnect();
    this._hostChildObserver.disconnect();
    if (this._dropdowns) {
      Object.values(this._selects).forEach(({ select }) =>
        select.removeEventListener('change', this._onDropdownChange)
      );
      this._dropdowns.remove();
    }
    this._calendar.querySelectorAll('[data-vc-week-day]').forEach((day) => {
      const original = this._weekdays.get(day);
      if (!original) return;
      if (day.textContent === original.short) day.textContent = original.original;
      if (original.label === null) day.removeAttribute('aria-label');
      else day.setAttribute('aria-label', original.label);
    });
    this._calendar.querySelectorAll('.vc-month, .vc-year').forEach((button) => {
      if (this._buttons.has(button)) button.hidden = this._buttons.get(button);
    });
    this._calendar.querySelectorAll('[data-strapcn-calendar-caption-text]').forEach((caption) => caption.remove());
    if (this._originalCaption === null) this._calendar.removeAttribute('data-strapcn-calendar-caption');
    else this._calendar.setAttribute('data-strapcn-calendar-caption', this._originalCaption);
    super.dispose();
  }
}

export default CalendarPresentation;
