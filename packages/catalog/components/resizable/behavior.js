import BaseComponent from 'bootstrap/js/dist/base-component.js';
import EventHandler from 'bootstrap/js/dist/dom/event-handler.js';

const NAME = 'resizable';
const DEFAULT_MIN = 20;
const DEFAULT_MAX = 80;
let identifier = 0;

const clamp = (value, min, max) => Math.min(Math.max(value, min), max);

/**
 * Keyboard- and pointer-resizable pane group. The first pane's flex basis is
 * expressed as a percentage and clamped by `data-bs-min` / `data-bs-max`.
 */
class Resizable extends BaseComponent {
  static get NAME() {
    return NAME;
  }

  constructor(element, config) {
    super(element, config);
    if (!this._element) return;

    this._pane = this._element.querySelector(':scope > .resizable-pane');
    this._handle = this._element.querySelector(':scope > [data-bs-resize-handle]');
    this._direction = this._element.dataset.bsDirection === 'horizontal' ? 'horizontal' : 'vertical';
    this._dragging = false;
    if (!this._pane || !this._handle) return;

    this._handle.setAttribute('role', 'separator');
    this._handle.setAttribute('aria-orientation', this._direction);
    if (!this._handle.hasAttribute('tabindex')) this._handle.tabIndex = 0;
    if (!this._pane.id) this._pane.id = `strapcn-resizable-pane-${++identifier}`;
    this._handle.setAttribute('aria-controls', this._pane.id);

    const min = Number.parseFloat(this._config.min ?? DEFAULT_MIN);
    const max = Number.parseFloat(this._config.max ?? DEFAULT_MAX);
    this._min = Number.isNaN(min) ? DEFAULT_MIN : min;
    this._max = Number.isNaN(max) ? DEFAULT_MAX : max;
    if (this._min > this._max) [this._min, this._max] = [this._max, this._min];
    this._handle.setAttribute('aria-valuemin', String(this._min));
    this._handle.setAttribute('aria-valuemax', String(this._max));

    const initial = Number.parseFloat(
      this._handle.getAttribute('aria-valuenow') ?? (this._pane.style.flexBasis || this._pane.style.width)
    );
    this._percent = clamp(Number.isNaN(initial) ? 50 : initial, this._min, this._max);
    this._apply(this._percent, false);

    this._onPointerMove = (event) => this._moveToPointer(event);
    this._endDrag = (event) => this._stopDrag(event);

    EventHandler.on(this._element, 'pointerdown.bs.resizable', (event) => this._startDrag(event));
    EventHandler.on(this._element, 'dblclick.bs.resizable', (event) => {
      if (event.target.closest('[data-bs-resize-handle]') === this._handle)
        this._apply(clamp(50, this._min, this._max));
    });
    EventHandler.on(this._element, 'keydown.bs.resizable', (event) => this._onKeydown(event));
  }

  get percent() {
    return this._percent;
  }

  dispose() {
    this._stopDrag();
    super.dispose();
  }

  _startDrag(event) {
    const handle = event.target.closest('[data-bs-resize-handle]');
    if (handle !== this._handle) return;
    event.preventDefault();
    this._dragging = true;
    handle.focus({ preventScroll: true });
    this._element.setAttribute('data-resizing', '');
    handle.setAttribute('data-resizing', '');
    try {
      handle.setPointerCapture(event.pointerId);
    } catch {
      // Pointer capture is an enhancement; dragging still works without it.
    }
    window.addEventListener('pointermove', this._onPointerMove);
    window.addEventListener('pointerup', this._endDrag);
    window.addEventListener('pointercancel', this._endDrag);
  }

  _moveToPointer(event) {
    if (!this._dragging) return;
    const rect = this._element.getBoundingClientRect();
    const size = this._direction === 'horizontal' ? rect.height : rect.width;
    if (!size) return;
    const rtl = this._direction !== 'horizontal' && getComputedStyle(this._element).direction === 'rtl';
    const offset =
      this._direction === 'horizontal'
        ? event.clientY - rect.top
        : rtl
          ? rect.right - event.clientX
          : event.clientX - rect.left;
    this._apply(clamp((offset / size) * 100, this._min, this._max));
  }

  _stopDrag(event) {
    if (!this._dragging) return;
    this._dragging = false;
    const handle = this._handle;
    if (handle) {
      try {
        if (event?.pointerId !== undefined && handle.hasPointerCapture?.(event.pointerId)) {
          handle.releasePointerCapture(event.pointerId);
        }
      } catch {
        // Ignore a pointer that was already released by the browser.
      }
      EventHandler.off(handle, '.bs.resizable');
      handle.removeAttribute('data-resizing');
    }
    window.removeEventListener('pointermove', this._onPointerMove);
    window.removeEventListener('pointerup', this._endDrag);
    window.removeEventListener('pointercancel', this._endDrag);
    this._element.removeAttribute('data-resizing');
  }

  _onKeydown(event) {
    if (event.target.closest('[data-bs-resize-handle]') !== this._handle) return;
    const horizontal = this._direction === 'horizontal';
    const step = 5;
    const rtl = !horizontal && getComputedStyle(this._element).direction === 'rtl';
    const decreaseKey = horizontal ? 'ArrowUp' : rtl ? 'ArrowRight' : 'ArrowLeft';
    const increaseKey = horizontal ? 'ArrowDown' : rtl ? 'ArrowLeft' : 'ArrowRight';
    let percent = this._percent;

    if (event.key === decreaseKey) {
      percent -= step;
    } else if (event.key === increaseKey) {
      percent += step;
    } else if (event.key === 'Home') {
      percent = this._min;
    } else if (event.key === 'End') {
      percent = this._max;
    } else {
      return;
    }

    event.preventDefault();
    this._apply(clamp(percent, this._min, this._max));
  }

  _apply(percent, dispatch = true) {
    this._percent = Math.round(percent * 10) / 10;
    // The 1px separator occupies its own space in the flex container.
    this._pane.style.flex = `0 0 calc(${this._percent}% - ${this._percent / 100}px)`;
    this._handle.setAttribute('aria-valuenow', String(this._percent));
    this._handle.setAttribute('aria-valuetext', `${this._percent}%`);
    if (!dispatch) return;
    const event = new CustomEvent('resize.bs.resizable', {
      bubbles: true,
      cancelable: true,
      detail: { percent: this._percent }
    });
    // Keep the Bootstrap-style direct property as well as the detail payload.
    event.percent = this._percent;
    this._element.dispatchEvent(event);
  }
}

export default Resizable;
