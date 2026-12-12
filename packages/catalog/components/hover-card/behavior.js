import { autoUpdate, computePosition, flip, offset, shift } from '@floating-ui/dom';
import BaseComponent from 'bootstrap/js/dist/base-component.js';
import EventHandler from 'bootstrap/js/dist/dom/event-handler.js';

const NAME = 'hover-card';
const EVENT_SHOW = 'show.bs.hover-card';
const EVENT_HIDE = 'hide.bs.hover-card';
const CLOSE_DELAY = 120;
let identifier = 0;
let openInstance = null;

/**
 * Rich supplementary card shown from a hover or focus trigger. Pointer leaves
 * are delayed so the pointer can travel from the trigger into the card.
 */
class HoverCard extends BaseComponent {
  static get NAME() {
    return NAME;
  }

  constructor(element, config) {
    super(element, config);
    if (!this._element) return;

    this._shown = false;
    this._timer = null;
    this._cleanup = null;
    this._pointerType = 'mouse';
    this._touchPending = false;
    this._pointerInside = new Set();
    this._ignoreFocus = false;
    this._target = this._resolveTarget();
    if (!this._target) return;

    this._originalTriggerAttributes = new Map([
      ['aria-controls', this._element.getAttribute('aria-controls')],
      ['aria-expanded', this._element.getAttribute('aria-expanded')]
    ]);
    if (!this._target.id) this._target.id = `strapcn-hover-card-${++identifier}`;
    this._element.setAttribute('aria-controls', this._target.id);
    this._element.setAttribute('aria-expanded', 'false');
    this._placement = this._config.placement || 'bottom';

    for (const target of [this._element, this._target]) {
      EventHandler.on(target, 'focusin.bs.hover-card', () => this._onFocus());
      EventHandler.on(target, 'focusout.bs.hover-card', (event) => this._onFocusOut(event));
    }

    this._onPointerEnter = (event) => this._onEnter(event);
    this._onPointerLeave = (event) => this._onLeave(event);
    this._element.addEventListener('pointerenter', this._onPointerEnter);
    this._element.addEventListener('pointerleave', this._onPointerLeave);
    this._target.addEventListener('pointerenter', this._onPointerEnter);
    this._target.addEventListener('pointerleave', this._onPointerLeave);

    EventHandler.on(this._element, 'pointerdown.bs.hover-card', (event) => {
      this._pointerType = event.pointerType;
      this._touchPending = event.pointerType === 'touch';
    });
    EventHandler.on(this._element, 'pointercancel.bs.hover-card', () => {
      this._touchPending = false;
    });
    EventHandler.on(this._element, 'click.bs.hover-card', (event) => this._onClick(event));

    this._onDocumentKeydown = (event) => {
      if (!this._shown || event.key !== 'Escape') return;
      event.preventDefault();
      event.stopPropagation();
      this.hide();
    };
    this._onDocumentPointer = (event) => {
      if (!this._shown || event.pointerType !== 'touch') return;
      if (this._element.contains(event.target) || this._target.contains(event.target)) return;
      this.hide();
    };
    document.addEventListener('keydown', this._onDocumentKeydown);
    document.addEventListener('pointerdown', this._onDocumentPointer);
  }

  show() {
    if (!this._target || this._shown) {
      this._clearTimer();
      return;
    }
    if (openInstance && openInstance !== this) openInstance.hide();

    const event = EventHandler.trigger(this._element, EVENT_SHOW, { relatedTarget: this._target });
    if (event.defaultPrevented) return;

    this._clearTimer();
    this._shown = true;
    openInstance = this;
    this._element.setAttribute('aria-expanded', 'true');
    this._target.style.position = 'fixed';
    this._target.style.visibility = 'hidden';
    this._target.classList.add('show');
    this._updatePosition();
    this._cleanup = autoUpdate(this._element, this._target, () => this._updatePosition());
  }

  hide() {
    this._clearTimer();
    if (!this._target || !this._shown) return;

    const event = EventHandler.trigger(this._element, EVENT_HIDE, { relatedTarget: this._target });
    if (event.defaultPrevented) return;

    const hadFocus = this._target.contains(document.activeElement);
    this._shown = false;
    if (openInstance === this) openInstance = null;
    this._cleanup?.();
    this._cleanup = null;
    this._target.classList.remove('show');
    this._target.style.visibility = '';
    this._element.setAttribute('aria-expanded', 'false');
    EventHandler.trigger(this._element, 'hidden.bs.hover-card', { relatedTarget: this._target });
    if (hadFocus) {
      // Focus on the trigger would otherwise reopen the card instantly.
      this._ignoreFocus = true;
      this._element.focus({ preventScroll: true });
      window.setTimeout(() => {
        this._ignoreFocus = false;
      }, 0);
    }
  }

  dispose() {
    this._clearTimer();
    this._cleanup?.();
    this._cleanup = null;
    if (openInstance === this) openInstance = null;
    this._shown = false;
    this._pointerInside.clear();
    if (this._target) this._target.classList.remove('show');
    this._element.setAttribute('aria-expanded', 'false');
    document.removeEventListener('keydown', this._onDocumentKeydown);
    document.removeEventListener('pointerdown', this._onDocumentPointer);
    if (this._target) {
      EventHandler.off(this._target, '.bs.hover-card');
      this._target.removeEventListener('pointerenter', this._onPointerEnter);
      this._target.removeEventListener('pointerleave', this._onPointerLeave);
    }
    this._element.removeEventListener('pointerenter', this._onPointerEnter);
    this._element.removeEventListener('pointerleave', this._onPointerLeave);
    if (this._originalTriggerAttributes) {
      for (const [name, value] of this._originalTriggerAttributes) {
        if (value === null) this._element.removeAttribute(name);
        else this._element.setAttribute(name, value);
      }
    }
    super.dispose();
  }

  _resolveTarget() {
    const target =
      this._config.target || this._element.getAttribute('data-bs-target') || this._element.getAttribute('href');
    if (target instanceof window.Element) return target;
    return target && target !== '#' ? document.querySelector(target) : null;
  }

  async _updatePosition() {
    if (!this._shown) return;
    const { x, y } = await computePosition(this._element, this._target, {
      placement: this._placement,
      strategy: 'fixed',
      middleware: [offset(4), flip({ padding: 8, fallbackAxisSideDirection: 'end' }), shift({ padding: 8 })]
    });
    if (!this._shown) return;
    this._target.style.left = `${x}px`;
    this._target.style.top = `${y}px`;
    this._target.style.visibility = '';
  }

  _onEnter(event) {
    if (event.pointerType === 'touch') return;
    this._pointerInside.add(event.currentTarget);
    this.show();
  }

  _onLeave(event) {
    if (event.pointerType === 'touch') return;
    this._pointerInside.delete(event.currentTarget);
    this._scheduleHide();
  }

  _onFocus() {
    // Touch usually focuses the trigger before dispatching click. Let click
    // open it once instead of immediately toggling the just-opened card shut.
    if (this._ignoreFocus || this._touchPending) return;
    this.show();
  }

  _onFocusOut(event) {
    if (this._element.contains(event.relatedTarget) || this._target.contains(event.relatedTarget)) return;
    this._scheduleHide();
  }

  _onClick(event) {
    this._touchPending = false;
    if (event.detail === 0) {
      // Keyboard activation is handled by focus; only reopen after an Escape.
      if (!this._shown) this.show();
      return;
    }
    if (this._pointerType !== 'touch' && window.matchMedia('(hover: hover)').matches) return;
    event.preventDefault();
    if (this._shown) this.hide();
    else this.show();
  }

  _scheduleHide() {
    this._clearTimer();
    this._timer = window.setTimeout(() => {
      this._timer = null;
      // Hover and focus are independent reasons to keep the card visible.
      // Losing either alone must not hide content the other still exposes.
      if (
        this._pointerInside.size ||
        this._element.contains(document.activeElement) ||
        this._target.contains(document.activeElement)
      )
        return;
      this.hide();
    }, CLOSE_DELAY);
  }

  _clearTimer() {
    if (this._timer) window.clearTimeout(this._timer);
    this._timer = null;
  }
}

export default HoverCard;
