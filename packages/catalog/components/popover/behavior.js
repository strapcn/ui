import { autoUpdate, computePosition, flip, offset, shift } from '@floating-ui/dom';
import BaseComponent from 'bootstrap/js/dist/base-component.js';
import EventHandler from 'bootstrap/js/dist/dom/event-handler.js';

const NAME = 'interactive-popover';
const EVENT_SHOW = 'show.bs.interactive-popover';
const EVENT_SHOWN = 'shown.bs.interactive-popover';
const EVENT_HIDE = 'hide.bs.interactive-popover';
const EVENT_HIDDEN = 'hidden.bs.interactive-popover';
const SELECTOR_FOCUSABLE =
  'input:not([type="hidden"]):not(:disabled), select:not(:disabled), textarea:not(:disabled), button:not(:disabled), a[href], [tabindex]:not([tabindex="-1"])';
const POSITION_PROPERTIES = [
  'position',
  'left',
  'right',
  'top',
  'bottom',
  'margin-top',
  'margin-right',
  'margin-bottom',
  'margin-left',
  'visibility'
];
let identifier = 0;
let openInstance = null;

/** A non-modal, interactive surface positioned beside its trigger. */
class InteractivePopover extends BaseComponent {
  static get NAME() {
    return NAME;
  }

  static get Default() {
    return { placement: 'bottom', target: null };
  }

  static get DefaultType() {
    return { placement: 'string', target: '(null|string|element)' };
  }

  constructor(element, config) {
    super(element, config);
    if (!this._element) return;

    this._target = this._resolveTarget();
    this._shown = false;
    this._cleanup = null;
    this._positionGeneration = 0;
    this._focusOnOpen = false;
    this._shownDispatched = false;
    if (!this._target) return;

    this._originalTriggerAttributes = new Map(
      ['aria-controls', 'aria-expanded', 'aria-haspopup'].map((name) => [name, this._element.getAttribute(name)])
    );
    this._originalTargetAttributes = new Map(
      ['id', 'popover', 'role', 'tabindex'].map((name) => [name, this._target.getAttribute(name)])
    );
    if (!this._target.id) {
      let candidate = `strapcn-interactive-popover-${++identifier}`;
      while (document.getElementById(candidate)) candidate = `strapcn-interactive-popover-${++identifier}`;
      this._target.id = candidate;
    }
    this._target.setAttribute('popover', 'manual');
    if (!this._target.hasAttribute('role')) this._target.setAttribute('role', 'dialog');
    if (!this._target.hasAttribute('tabindex')) this._target.setAttribute('tabindex', '-1');
    this._element.setAttribute('aria-controls', this._target.id);
    this._element.setAttribute('aria-haspopup', 'dialog');
    this._element.setAttribute('aria-expanded', 'false');

    EventHandler.on(this._element, 'click.bs.interactive-popover', (event) => {
      event.preventDefault();
      this.toggle();
    });
    this._onOutsideInteraction = (event) => {
      if (!this._shown || (event.type === 'pointerdown' && event.button !== 0)) return;
      // A tap can focus the trigger before its click toggles the panel.
      if (this._element.contains(event.target) || this._target.contains(event.target)) return;
      this.hide({ restoreFocus: false });
    };
    this._onKeydown = (event) => {
      if (!this._shown || event.defaultPrevented || event.key !== 'Escape') return;
      event.preventDefault();
      event.stopPropagation();
      this.hide();
    };
    this._onFrameBlur = () => {
      if (window.parent !== window && this._shown) this.hide({ restoreFocus: false });
    };
    document.addEventListener('pointerdown', this._onOutsideInteraction, true);
    document.addEventListener('focusin', this._onOutsideInteraction, true);
    document.addEventListener('keydown', this._onKeydown);
    window.addEventListener('blur', this._onFrameBlur);
  }

  toggle() {
    if (this._shown) this.hide();
    else this.show();
  }

  show() {
    if (!this._target || this._shown || this._element.matches(':disabled, [aria-disabled="true"]')) return;
    if (openInstance && openInstance !== this) {
      openInstance.hide({ restoreFocus: false });
      if (openInstance) return;
    }
    const event = EventHandler.trigger(this._element, EVENT_SHOW, { relatedTarget: this._target });
    if (event.defaultPrevented) return;

    this._originalPosition = new Map(
      POSITION_PROPERTIES.map((name) => [
        name,
        [this._target.style.getPropertyValue(name), this._target.style.getPropertyPriority(name)]
      ])
    );
    this._target.style.position = 'fixed';
    this._target.style.right = 'auto';
    this._target.style.bottom = 'auto';
    this._target.style.margin = '0';
    this._target.style.visibility = 'hidden';
    this._target.showPopover();
    this._target.classList.add('show');
    this._shown = true;
    this._focusOnOpen = true;
    this._shownDispatched = false;
    openInstance = this;
    this._element.setAttribute('aria-expanded', 'true');
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      // Do not wait for the asynchronous floating position: focus must be in
      // the field on the opening frame so immediate typing is not lost.
      const rect = this._element.getBoundingClientRect();
      this._target.style.left = `${rect.left}px`;
      this._target.style.top = `${rect.bottom + 4}px`;
      this._target.style.transition = 'none';
      this._target.style.visibility = 'visible';
      this._target.classList.add('strapcn-open-no-motion');
      this._focusOnOpen = false;
      this._focusFirst();
      window.requestAnimationFrame(() => this._target?.classList.remove('strapcn-open-no-motion'));
    }
    this._cleanup = autoUpdate(this._element, this._target, () => this._updatePosition());
  }

  hide({ restoreFocus = true } = {}) {
    if (!this._target || !this._shown) return;
    const event = EventHandler.trigger(this._element, EVENT_HIDE, { relatedTarget: this._target });
    if (event.defaultPrevented) return;
    this._close(restoreFocus);
    EventHandler.trigger(this._element, EVENT_HIDDEN, { relatedTarget: this._target });
  }

  dispose() {
    if (this._shown) this._close(false);
    document.removeEventListener('pointerdown', this._onOutsideInteraction, true);
    document.removeEventListener('focusin', this._onOutsideInteraction, true);
    document.removeEventListener('keydown', this._onKeydown);
    window.removeEventListener('blur', this._onFrameBlur);
    if (this._target) this._restoreAttributes(this._target, this._originalTargetAttributes);
    this._restoreAttributes(this._element, this._originalTriggerAttributes);
    super.dispose();
  }

  _close(restoreFocus) {
    this._shown = false;
    this._positionGeneration++;
    this._focusOnOpen = false;
    this._shownDispatched = false;
    if (openInstance === this) openInstance = null;
    this._cleanup?.();
    this._cleanup = null;
    this._target.classList.remove('show');
    if (this._target.matches(':popover-open')) this._target.hidePopover();
    for (const [name, [value, priority]] of this._originalPosition || []) {
      if (value) this._target.style.setProperty(name, value, priority);
      else this._target.style.removeProperty(name);
    }
    this._element.setAttribute('aria-expanded', 'false');
    if (restoreFocus) this._element.focus({ preventScroll: true });
  }

  _resolveTarget() {
    const target = this._config.target;
    if (target instanceof window.Element) return target;
    if (!target) return null;
    try {
      return document.querySelector(target);
    } catch {
      return null;
    }
  }

  async _updatePosition() {
    if (!this._shown) return;
    const generation = ++this._positionGeneration;
    const { x, y } = await computePosition(this._element, this._target, {
      placement: this._config.placement,
      strategy: 'fixed',
      middleware: [offset(4), flip({ padding: 8, fallbackAxisSideDirection: 'end' }), shift({ padding: 8 })]
    });
    if (!this._shown || generation !== this._positionGeneration) return;
    this._target.style.left = `${x}px`;
    this._target.style.top = `${y}px`;
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reducedMotion) {
      // A global `transition-duration: .01ms` reset makes visibility a discrete
      // transition, so the panel is not focusable on the opening frame.
      this._target.style.transition = 'none';
      this._target.style.visibility = 'visible';
    } else {
      this._target.style.visibility = '';
    }
    if (this._focusOnOpen) this._focusFirst();
    if (reducedMotion) {
      window.requestAnimationFrame(() => {
        if (this._target) this._target.style.removeProperty('transition');
      });
    }
    if (!this._shownDispatched) {
      this._shownDispatched = true;
      EventHandler.trigger(this._element, EVENT_SHOWN, { relatedTarget: this._target });
    }
  }

  _focusFirst() {
    if (!this._shown) return;
    this._focusOnOpen = false;
    const preferred = this._target.querySelector('[autofocus]:not(:disabled)');
    const first = [...this._target.querySelectorAll(SELECTOR_FOCUSABLE)].find(
      (item) => item.getClientRects().length && item.getAttribute('aria-disabled') !== 'true'
    );
    const focusTarget = preferred?.getClientRects().length ? preferred : first || this._target;
    // Flush the visible state before focusing. Reduced-motion transitions can
    // otherwise leave the panel non-focusable for the current frame.
    void this._target.offsetWidth;
    let attempts = 0;
    const applyFocus = () => {
      if (!this._shown) return;
      // A hidden (visibility: hidden) element cannot take focus; force a style
      // flush and retry across frames until the open transition exposes it.
      void focusTarget.offsetWidth;
      focusTarget.focus({ preventScroll: true });
      if (document.activeElement !== focusTarget && attempts < 12) {
        attempts += 1;
        window.requestAnimationFrame(applyFocus);
      }
    };
    applyFocus();
  }

  _restoreAttributes(element, attributes) {
    if (!element || !attributes) return;
    for (const [name, value] of attributes) {
      if (value === null) element.removeAttribute(name);
      else element.setAttribute(name, value);
    }
  }
}

export default InteractivePopover;
