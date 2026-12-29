import BaseComponent from 'bootstrap/js/dist/base-component.js';
import EventHandler from 'bootstrap/js/dist/dom/event-handler.js';
import { getElement } from 'bootstrap/js/dist/util/index.js';
import Menu from 'bootstrap/js/dist/menu.js';
import { configureMenuRoles } from '../menu/behavior.js';

const NAME = 'context-menu';
const EVENT_SHOW = 'show.bs.context-menu';
const EVENT_HIDE = 'hide.bs.context-menu';
const EVENT_HIDDEN = 'hidden.bs.context-menu';
const SELECTOR_ITEM = '.menu-item, a[href], button:not(:disabled), [tabindex]:not([tabindex="-1"])';
const VIEWPORT_PADDING = 5;

/**
 * Positions a Bootstrap `.menu` at the pointer for a contextmenu event, or at
 * the trigger for Shift+F10 / the Menu key. Bootstrap Menu owns show/hide when
 * available; a plain `.show` class is used as a fallback.
 */
class ContextMenu extends BaseComponent {
  static get NAME() {
    return NAME;
  }

  // Bootstrap removes .show only after every hide listener has had a chance
  // to cancel, including listeners further up the event path.
  get _shown() {
    return this._target?.classList.contains('show');
  }

  constructor(element, config) {
    super(element, config);
    if (!this._element) return;

    this._menuInstance = null;
    this._target = getElement(this._config.target || this._element.dataset.bsTarget);
    if (!this._target) return;

    // All listeners belong to this instance, including the Bootstrap Menu
    // lifecycle events whose namespace differs from ContextMenu's.
    this._events = new AbortController();
    const { signal } = this._events;
    const on = (node, type, listener, capture = false) => node.addEventListener(type, listener, { signal, capture });
    const trigger = this._element;
    const target = this._target;
    let suppressNativeMenu = false;
    configureMenuRoles(trigger, target);
    on(trigger, 'contextmenu', (event) => {
      event.preventDefault();
      this.show(event.clientX, event.clientY);
    });
    on(trigger, 'keydown', (event) => {
      const shortcut = event.key === 'ContextMenu' || event.key === 'Apps' || (event.shiftKey && event.key === 'F10');
      if (!shortcut && event.key !== 'Enter' && event.key !== ' ') return;
      event.preventDefault();
      const rect = trigger.getBoundingClientRect();
      this.show(trigger.matches(':dir(rtl)') ? rect.right : rect.left, rect.bottom);
      if (!shortcut) return;
      suppressNativeMenu = true;
      window.setTimeout(() => {
        suppressNativeMenu = false;
      }, 0);
    });

    on(trigger, 'hide.bs.menu', (event) => {
      if (event.target !== trigger || event.defaultPrevented || !this._shown) return;
      if (EventHandler.trigger(trigger, EVENT_HIDE, { relatedTarget: target }).defaultPrevented) event.preventDefault();
    });
    on(trigger, 'hidden.bs.menu', (event) => {
      if (event.target === trigger && this._menuInstance)
        EventHandler.trigger(trigger, EVENT_HIDDEN, { relatedTarget: target });
    });

    on(document, 'pointerdown', (event) => {
      if (!this._shown || target.contains(event.target)) return;
      // Bootstrap handles outside clicks, except on the trigger itself.
      // Closing on both pointerdown and click bypasses a one-time veto.
      // Other buttons (including a new right-click) may never fire click.
      if (this._menuInstance && event.button === 0 && !trigger.contains(event.target)) return;
      this.hide();
    });
    // Handle Escape before Bootstrap restores focus on a cancelled dismissal.
    on(
      window,
      'keydown',
      (event) => {
        if (!this._shown || event.defaultPrevented) return;
        // Let the browser continue tabbing from the trigger in either direction.
        if (event.key === 'Tab' && target.contains(event.target)) {
          this.hide({ restoreFocus: true });
          // If dismissal was cancelled, keep focus inside. Otherwise Bootstrap
          // sees a Tab keyup outside the menu and tries to close it again.
          if (this._shown) event.preventDefault();
          return;
        }
        if (event.key !== 'Escape') return;
        const currentMenu = event.target.closest?.('.menu');
        if (this._menuInstance && currentMenu && currentMenu !== target && target.contains(currentMenu)) {
          return;
        }
        event.preventDefault();
        event.stopPropagation();
        this.hide({ restoreFocus: true });
      },
      true
    );
    const viewportChange = (event) => {
      if (!this._shown) return;
      if (event.type === 'scroll') {
        if (event.target instanceof window.Node && target.contains(event.target)) return;
        // Scrolling an unrelated panel (for example, the docs sidebar) does
        // not move the anchor and must not dismiss the menu.
        if (event.target instanceof window.Element && !event.target.contains(trigger)) return;
      }
      this.hide();
    };

    // Touch has no right-click: a deliberate long press opens the menu.
    let point;
    const endPress = () => {
      window.clearTimeout(this._longPress);
      point = null;
    };
    const startPress = (event) => {
      if (event.pointerType !== 'touch' || this._shown) return;
      endPress();
      point = { x: event.clientX, y: event.clientY };
      this._longPress = window.setTimeout(() => {
        if (!point) return;
        this.show(point.x, point.y);
        // The finger lift that ends a long press must not activate whatever is
        // now under it (which would immediately dismiss the menu).
        suppressNativeMenu = true;
        const suppressClick = (click) => {
          click.preventDefault();
          click.stopImmediatePropagation();
        };
        document.addEventListener('click', suppressClick, { capture: true, once: true, signal });
        window.setTimeout(() => {
          suppressNativeMenu = false;
          document.removeEventListener('click', suppressClick, true);
        }, 700);
      }, 550);
    };
    const movePress = (event) => {
      if (!point) return;
      if (Math.hypot(event.clientX - point.x, event.clientY - point.y) > 10) {
        endPress();
      }
    };
    on(trigger, 'pointerdown', startPress);
    on(trigger, 'pointermove', movePress);
    for (const type of ['pointerup', 'pointercancel', 'pointerleave']) {
      on(trigger, type, endPress);
    }

    on(
      document,
      'contextmenu',
      (event) => {
        if (!suppressNativeMenu) return;
        event.preventDefault();
        suppressNativeMenu = false;
      },
      true
    );
    on(window, 'scroll', viewportChange, true);
    on(window, 'resize', viewportChange);
  }

  show(x, y) {
    if (!this._target) return;
    if (this._shown) return this._position(x, y);

    const event = EventHandler.trigger(this._element, EVENT_SHOW, { relatedTarget: this._target });
    if (event.defaultPrevented) return;

    configureMenuRoles(this._element, this._target);
    this._element.setAttribute('aria-expanded', 'true');
    this._target.dataset.strapcnContext = this._element.dataset.strapcnSide || 'end';
    const style = this._target.style;
    style.position = 'fixed';
    style.margin = '0';
    style.zIndex = 'var(--bs-z-popover)';
    style.visibility = 'hidden';

    try {
      this._menuInstance = Menu.getOrCreateInstance(this._element, { menu: this._target, display: 'static' });
    } catch {
      // A custom build may omit Floating UI.
      this._menuInstance = null;
    }
    if (this._menuInstance) {
      this._menuInstance.show();
      // Bootstrap's show event is independently cancelable.
      if (!this._shown) {
        this._element.setAttribute('aria-expanded', 'false');
        style.visibility = '';
        return;
      }
      // Keep the area itself free of Bootstrap's toggle styling.
      this._element.classList.remove('show');
    } else {
      this._target.classList.add('show');
    }

    this._position(x, y);
    style.visibility = '';
    const item = [...this._target.querySelectorAll(SELECTOR_ITEM)].find(
      (element) =>
        element.getClientRects().length > 0 && !element.matches(':disabled, .disabled, [aria-disabled="true"]')
    );
    item?.focus();
  }

  hide({ restoreFocus = false } = {}) {
    if (!this._shown) return;

    if (this._menuInstance) {
      // The Bootstrap lifecycle listeners above handle both explicit and
      // automatic closes and preserve the cancelable context-menu event.
      this._menuInstance.hide();
    } else {
      const event = EventHandler.trigger(this._element, EVENT_HIDE, { relatedTarget: this._target });
      if (event.defaultPrevented) return;
      this._element.setAttribute('aria-expanded', 'false');
      this._target.classList.remove('show');
      EventHandler.trigger(this._element, EVENT_HIDDEN, { relatedTarget: this._target });
    }

    if (restoreFocus && !this._shown) this._element.focus({ preventScroll: true });
  }

  dispose() {
    this.hide();
    window.clearTimeout(this._longPress);
    this._events?.abort();
    this._menuInstance?.dispose();
    this._target?.classList.remove('show');
    delete this._target?.dataset.strapcnContext;
    super.dispose();
  }

  _position(x = VIEWPORT_PADDING, y = VIEWPORT_PADDING) {
    // Measure the untransformed layout box. The menu is still scaled while it
    // enters, and a scaled rect would let the clamped menu overhang the edge.
    const { offsetWidth: width, offsetHeight: height, style } = this._target;
    const side = this._target.dataset.strapcnContext;
    const rtl = this._target.matches(':dir(rtl)');
    if (side === 'top' || side === 'bottom') {
      x += rtl ? -width - 4 : 4;
      if (side === 'top') y -= height;
    } else {
      const automatic = side === 'end';
      if (side === 'left' || (automatic && rtl)) x -= width;
      // The default menu aligns with the pointer. Prefer the other end if
      // the panel fits above. An explicit side keeps its requested alignment.
      y +=
        automatic && y + height + 4 > window.innerHeight - VIEWPORT_PADDING && y - height - 4 >= VIEWPORT_PADDING
          ? -height - 4
          : 4;
    }
    const clamp = (value, limit) => Math.max(VIEWPORT_PADDING, Math.min(value, limit - VIEWPORT_PADDING)) + 'px';
    style.left = clamp(x, window.innerWidth - width);
    style.top = clamp(y, window.innerHeight - height);
  }
}

export default ContextMenu;
