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
    this._inputHandlers = [];

    if (!this._multi) return;

    this._element.dataset.rangeThumbs = String(this._inputs.length);
    this._element.dataset.rangeOrientation = this._orientation;

    for (const input of this._inputs) {
      const inputHandler = (event) => this._updateMulti(event.target);
      const focusHandler = () => this._raise(input);
      this._inputHandlers.push({ input, inputHandler, focusHandler });
      EventHandler.on(input, 'input.bs.range', inputHandler);
      EventHandler.on(input, 'change.bs.range', inputHandler);
      EventHandler.on(input, 'pointerdown.bs.range', focusHandler);
      EventHandler.on(input, 'focus.bs.range', focusHandler);
    }

    this._values = this._readValues();
    this._updateMulti();
  }

  _addEventListeners() {
    if (this._element.querySelectorAll(SELECTOR_INPUT).length > 1) return;
    super._addEventListeners();
  }

  /** Return the current value(s), always as an array. */
  getValues() {
    if (!this._inputs?.length) return [];
    return this._inputs.map((input) => Number.parseFloat(input.value));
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
    for (const { input, inputHandler, focusHandler } of this._inputHandlers || []) {
      EventHandler.off(input, 'input.bs.range', inputHandler);
      EventHandler.off(input, 'change.bs.range', inputHandler);
      EventHandler.off(input, 'pointerdown.bs.range', focusHandler);
      EventHandler.off(input, 'focus.bs.range', focusHandler);
    }
    super.dispose();
  }

  _raise(active) {
    for (const input of this._inputs) input.style.zIndex = input === active ? '2' : '1';
  }

  _updateMulti(activeInput = null) {
    if (!this._element) return;
    const inputs = this._inputs;
    const min = inputs[0].min === '' ? 0 : Number.parseFloat(inputs[0].min);
    const max = inputs[0].max === '' ? 100 : Number.parseFloat(inputs[0].max);
    const span = max - min || 1;
    const values = this._readValues();
    const previous = this._values || values.slice();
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

    for (let index = 0; index < values.length; index++) {
      if (Number.parseFloat(inputs[index].value) !== values[index]) inputs[index].value = String(values[index]);
    }
    this._values = values.slice();

    const start = Math.min(Math.max((Math.min(...values) - min) / span, 0), 1);
    const end = Math.min(Math.max((Math.max(...values) - min) / span, 0), 1);
    this._element.style.setProperty('--bs-range-fill', `${Math.min(Math.max((values[0] - min) / span, 0), 1)}`);
    this._element.style.setProperty('--bs-range-start', `${start * 100}%`);
    this._element.style.setProperty('--bs-range-end', `${end * 100}%`);
    if (this._bubbleText) this._bubbleText.textContent = this._format(values[0]);
    EventHandler.trigger(inputs[0], 'changed.bs.range', { value: values, values });
  }

  _readValues() {
    return this._inputs.map((input) => Number.parseFloat(input.value));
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
