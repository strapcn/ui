import BootstrapRange from 'bootstrap/js/dist/range.js';
import EventHandler from 'bootstrap/js/dist/dom/event-handler.js';

const SELECTOR_INPUT = '.form-range-input';

/**
 * Extends Bootstrap's native range presentation with multiple thumbs and a
 * vertical orientation. A single input keeps the original Bootstrap behavior.
 */
class Range extends BootstrapRange {
  static getOrCreateInstance(element, config = {}) {
    const instance = this.getInstance(element);
    if (instance && !(instance instanceof Range)) {
      const options = { ...instance._initialConfig, ...(config && typeof config === 'object' ? config : {}) };
      instance.dispose();
      return super.getOrCreateInstance(element, options);
    }
    return super.getOrCreateInstance(element, config);
  }

  constructor(element, config) {
    super(element, config);
    if (!this._element) return;

    this._inputs = [...this._element.querySelectorAll(SELECTOR_INPUT)];
    this._multi = this._inputs.length > 1;
    this._orientation = this._element.dataset.rangeOrientation === 'vertical' ? 'vertical' : 'horizontal';

    if (!this._multi) return;

    this._element.dataset.rangeThumbs = String(this._inputs.length);
    this._element.dataset.rangeOrientation = this._orientation;

    this._events = new AbortController();
    const options = { signal: this._events.signal };
    const update = (event) => this._updateMulti(event.target);
    const raise = (event) => this._raise(event.target);
    for (const input of this._inputs) {
      input.addEventListener('input', update, options);
      input.addEventListener('change', update, options);
      input.addEventListener('focus', raise, options);
      // Tapping a range does not always fire click. WebKit can also blur it
      // after mousedown, so keep the activated thumb focused for arrow keys.
      const focus = () => input.focus({ preventScroll: true });
      input.addEventListener('pointerdown', focus, options);
      input.addEventListener('click', focus, options);
    }

    this._values = this.getValues();
    this._updateMulti();
  }

  _addEventListeners() {
    if (this._element.querySelectorAll(SELECTOR_INPUT).length > 1) return;
    super._addEventListeners();
  }

  /** Return the current value(s), always as an array. */
  getValues() {
    return this._inputs?.map((input) => input.valueAsNumber) ?? [];
  }

  update() {
    if (!this._element) return;
    if (!this._multi) {
      super.update();
      return;
    }
    this._updateMulti();
  }

  dispose() {
    this._events?.abort();
    super.dispose();
  }

  _raise(active) {
    for (const input of this._inputs) input.style.zIndex = input === active ? '2' : '1';
  }

  _updateMulti(activeInput = null) {
    if (!this._element) return;
    const inputs = this._inputs;
    const min = Number(inputs[0].min);
    const max = Number(inputs[0].max || 100);
    const span = max - min || 1;
    const values = this.getValues();
    const previous = this._values;
    let changed = activeInput ? inputs.indexOf(activeInput) : -1;

    if (changed < 0) {
      const changedValues = values
        .map((value, index) => (value !== previous[index] ? index : -1))
        .filter((index) => index >= 0);
      if (changedValues.length === 1) changed = changedValues[0];
    }

    if (changed >= 0) {
      // Clamp only the thumb that moved. Clamping neighbours would collapse the
      // whole range when the upper thumb is dragged below the lower thumb.
      const lower = changed === 0 ? min : values[changed - 1];
      const upper = changed === values.length - 1 ? max : values[changed + 1];
      values[changed] = Math.min(Math.max(values[changed], lower), upper);
    } else {
      // Programmatic updates without a target keep the first thumb and clamp
      // later thumbs to their predecessor, preserving DOM order.
      for (let index = 1; index < values.length; index++) {
        values[index] = Math.max(values[index], values[index - 1]);
      }
    }

    // Give each native input the part of the track nearest its thumb.
    // Native hit testing then handles click, touch and drag, including steps.
    const positions = values.map((value) => (value - min) / span);
    inputs.forEach((input, index) => {
      if (input.valueAsNumber !== values[index]) input.value = values[index];
      if (index) {
        const boundary = (positions[index - 1] + positions[index]) / 2;
        inputs[index - 1].style.setProperty('--bs-range-after', 1 - boundary);
        input.style.setProperty('--bs-range-before', boundary);
      }
    });
    this._values = values.slice();
    const style = this._element.style;
    style.setProperty('--bs-range-fill', positions[0]);
    style.setProperty('--bs-range-start', positions[0] * 100 + '%');
    style.setProperty('--bs-range-end', positions[positions.length - 1] * 100 + '%');
    if (this._bubbleText) this._bubbleText.textContent = this._format(values[0]);
    EventHandler.trigger(inputs[0], 'changed.bs.range', { value: values, values });
  }

  _update() {
    if (this._multi) {
      this._updateMulti();
      return;
    }
    super._update();
  }
}

export default Range;
