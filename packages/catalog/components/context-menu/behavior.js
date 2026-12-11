import BaseComponent from 'bootstrap/js/dist/base-component.js';
import EventHandler from 'bootstrap/js/dist/dom/event-handler.js';
import Menu from 'bootstrap/js/dist/menu.js';
import { configureMenuRoles } from '../menu/behavior.js';

const NAME = 'context-menu';
const EVENT_SHOW = 'show.bs.context-menu';
const EVENT_HIDE = 'hide.bs.context-menu';
const EVENT_HIDDEN = 'hidden.bs.context-menu';
const SELECTOR_ITEM = '.menu-item, a[href], button:not(:disabled), [tabindex]:not([tabindex="-1"])';
const VIEWPORT_PADDING = 8;

/**
 * Positions a Bootstrap `.menu` at the pointer for a contextmenu event, or at
 * the trigger for Shift+F10 / the Menu key. Bootstrap Menu owns show/hide when
 * available; a plain `.show` class is used as a fallback.
 */
class ContextMenu extends BaseComponent {
  static get NAME() {
    return NAME;
  }

  constructor(element, config) {
    super(element, config);
    if (!this._element) return;

    this._shown = false;
    this._menuInstance = null;
    this._target = this._resolveTarget();
    if (!this._target) return;

    configureMenuRoles(this._element, this._target);
    if (this._target.id) this._element.setAttribute('aria-controls', this._target.id);
    if (!this._element.hasAttribute('aria-haspopup')) this._element.setAttribute('aria-haspopup', 'menu');
    this._element.setAttribute('aria-expanded', 'false');
    EventHandler.on(this._element, 'contextmenu.bs.context-menu', (event) => this._onContextMenu(event));
    EventHandler.on(this._element, 'keydown.bs.context-menu', (event) => this._onTriggerKeydown(event));
    EventHandler.on(this._element, 'click.bs.context-menu', (event) => {
      if (event.button !== 0 || event.defaultPrevented) return;
      event.preventDefault();
      this._showAtElement();
    });

    // Menu also dismisses itself after a selection or an outside click. Keep
    // our state in step with those paths, not just calls to ContextMenu.hide().
    EventHandler.on(this._element, 'hide.bs.menu', (event) => {
      if (!this._shown) return;
      const hideEvent = EventHandler.trigger(this._element, EVENT_HIDE, { relatedTarget: this._target });
      if (hideEvent.defaultPrevented) {
        event.preventDefault();
        return;
      }
      this._shown = false;
      this._pendingHidden = true;
      this._element.setAttribute('aria-expanded', 'false');
    });
    EventHandler.on(this._element, 'hidden.bs.menu', () => {
      if (!this._pendingHidden) return;
      this._pendingHidden = false;
      EventHandler.trigger(this._element, EVENT_HIDDEN, { relatedTarget: this._target });
    });

    this._onDocumentPointer = (event) => {
      if (!this._shown || this._target.contains(event.target)) return;
      // A right-click elsewhere means the user is opening a different context
      // menu; dismiss this one regardless of the mouse button.
      this.hide();
    };
    this._onDocumentKeydown = (event) => {
      if (!this._shown || event.key !== 'Escape' || event.defaultPrevented) return;
      const currentMenu = event.target.closest?.('.menu');
      if (this._menuInstance && currentMenu && currentMenu !== this._target && this._target.contains(currentMenu)) {
        return;
      }
      event.preventDefault();
      event.stopPropagation();
      this.hide({ restoreFocus: true });
    };
    this._onViewportChange = (event) => {
      if (!this._shown) return;
      if (event.type === 'scroll') {
        if (event.target instanceof window.Node && this._target.contains(event.target)) return;
        // Scrolling an unrelated panel (for example, the docs sidebar) does
        // not move the anchor and must not dismiss the menu.
        if (event.target instanceof window.Element && !event.target.contains(this._element)) return;
      }
      this.hide();
    };

    // Touch has no right-click: a deliberate long press opens the menu.
    this._longPress = null;
    this._longPressPoint = null;
    this._suppressNativeMenu = false;
    this._suppressClick = null;
    this._onLongPressStart = (event) => {
      if (event.pointerType !== 'touch' || this._shown) return;
      this._clearLongPress();
      this._longPressPoint = { x: event.clientX, y: event.clientY };
      this._longPress = window.setTimeout(() => {
        this._longPress = null;
        const point = this._longPressPoint;
        if (!point) return;
        this.show(point.x, point.y);
        // The finger lift that ends a long press must not activate whatever is
        // now under it (which would immediately dismiss the menu).
        this._suppressNativeMenu = true;
        const suppressClick = (click) => {
          click.preventDefault();
          click.stopImmediatePropagation();
          cleanup();
        };
        const cleanup = () => {
          document.removeEventListener('click', suppressClick, true);
          this._suppressClick = null;
        };
        this._suppressClick = cleanup;
        document.addEventListener('click', suppressClick, true);
        window.setTimeout(cleanup, 700);
      }, 550);
    };
    this._onLongPressMove = (event) => {
      if (!this._longPressPoint) return;
      if (Math.hypot(event.clientX - this._longPressPoint.x, event.clientY - this._longPressPoint.y) > 10) {
        this._clearLongPress();
      }
    };
    this._onLongPressEnd = () => this._clearLongPress();
    EventHandler.on(this._element, 'pointerdown.bs.context-menu', (event) => this._onLongPressStart(event));
    EventHandler.on(this._element, 'pointermove.bs.context-menu', (event) => this._onLongPressMove(event));
    EventHandler.on(this._element, 'pointerup.bs.context-menu', () => this._onLongPressEnd());
    EventHandler.on(this._element, 'pointercancel.bs.context-menu', () => this._onLongPressEnd());
    EventHandler.on(this._element, 'pointerleave.bs.context-menu', () => this._onLongPressEnd());

    this._onDocumentContextMenu = (event) => {
      if (!this._suppressNativeMenu) return;
      event.preventDefault();
      this._suppressNativeMenu = false;
    };
    document.addEventListener('pointerdown', this._onDocumentPointer);
    // Handle Escape outside the menu while respecting nested menus that already consumed it.
    document.addEventListener('keydown', this._onDocumentKeydown, true);
    document.addEventListener('contextmenu', this._onDocumentContextMenu, true);
    window.addEventListener('scroll', this._onViewportChange, true);
    window.addEventListener('resize', this._onViewportChange);
  }

  show(x, y) {
    if (!this._target || this._shown) {
      if (this._shown) this._position(x, y);
      return;
    }

    const event = EventHandler.trigger(this._element, EVENT_SHOW, { relatedTarget: this._target });
    if (event.defaultPrevented) return;

    configureMenuRoles(this._element, this._target);
    this._shown = true;
    this._element.setAttribute('aria-expanded', 'true');
    const style = this._target.style;
    style.position = 'fixed';
    style.margin = '0';
    style.zIndex = 'var(--bs-z-popover)';
    style.visibility = 'hidden';

    this._menuInstance = this._getMenu();
    if (this._menuInstance) {
      this._menuInstance.show();
      // Bootstrap's show event is independently cancelable.
      if (!this._target.classList.contains('show')) {
        this._shown = false;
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
    this._focusFirstItem();
  }

  hide({ restoreFocus = false } = {}) {
    if (!this._target || !this._shown) return;

    if (this._menuInstance) {
      // The Bootstrap lifecycle listeners above handle both explicit and
      // automatic closes and preserve the cancelable context-menu event.
      this._menuInstance.hide();
    } else {
      const event = EventHandler.trigger(this._element, EVENT_HIDE, { relatedTarget: this._target });
      if (event.defaultPrevented) return;
      this._shown = false;
      this._element.setAttribute('aria-expanded', 'false');
      this._target.classList.remove('show');
      EventHandler.trigger(this._element, EVENT_HIDDEN, { relatedTarget: this._target });
    }

    if (restoreFocus && !this._shown) this._element.focus({ preventScroll: true });
  }

  dispose() {
    this.hide();
    this._clearLongPress();
    this._suppressClick?.();
    document.removeEventListener('contextmenu', this._onDocumentContextMenu, true);
    document.removeEventListener('pointerdown', this._onDocumentPointer);
    document.removeEventListener('keydown', this._onDocumentKeydown, true);
    window.removeEventListener('scroll', this._onViewportChange, true);
    window.removeEventListener('resize', this._onViewportChange);
    this._menuInstance?.dispose();
    this._target?.classList.remove('show');
    super.dispose();
  }

  _resolveTarget() {
    const target = this._config.target || this._element.getAttribute('data-bs-target');
    if (target instanceof window.Element) return target;
    return target ? document.querySelector(target) : null;
  }

  _getMenu() {
    try {
      return Menu.getOrCreateInstance(this._element, {
        menu: this._target,
        display: 'static'
      });
    } catch {
      // Floating UI may be absent in a custom build; the fallback still works.
      return null;
    }
  }

  _onContextMenu(event) {
    event.preventDefault();
    this.show(event.clientX, event.clientY);
  }

  _showAtElement() {
    const rect = this._element.getBoundingClientRect();
    this.show(rect.left, rect.bottom);
  }

  _onTriggerKeydown(event) {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      this._showAtElement();
      return;
    }
    if (event.key !== 'ContextMenu' && event.key !== 'Apps' && !(event.shiftKey && event.key === 'F10')) return;
    event.preventDefault();
    this._suppressNativeMenu = true;
    window.setTimeout(() => {
      this._suppressNativeMenu = false;
    }, 0);
    this._showAtElement();
  }

  _position(x = VIEWPORT_PADDING, y = VIEWPORT_PADDING) {
    // Measure the untransformed layout box. The menu is still scaled while it
    // enters, and a scaled rect would let the clamped menu overhang the edge.
    const width = this._target.offsetWidth;
    const height = this._target.offsetHeight;
    const side = this._element.dataset.strapcnSide;
    if (side === 'top') y -= height;
    if (side === 'left') x -= width;
    if (side === 'top' || side === 'bottom') x -= width / 2;
    if (side === 'left' || side === 'right') y -= height / 2;
    const maxLeft = Math.max(VIEWPORT_PADDING, window.innerWidth - width - VIEWPORT_PADDING);
    const maxTop = Math.max(VIEWPORT_PADDING, window.innerHeight - height - VIEWPORT_PADDING);
    this._target.style.left = `${Math.min(Math.max(x, VIEWPORT_PADDING), maxLeft)}px`;
    this._target.style.top = `${Math.min(Math.max(y, VIEWPORT_PADDING), maxTop)}px`;
  }

  _clearLongPress() {
    if (this._longPress !== null) {
      window.clearTimeout(this._longPress);
      this._longPress = null;
    }
    this._longPressPoint = null;
  }

  _focusFirstItem() {
    const item = [...this._target.querySelectorAll(SELECTOR_ITEM)].find(
      (element) =>
        element.getClientRects().length > 0 && !element.matches(':disabled, .disabled, [aria-disabled="true"]')
    );
    item?.focus({ preventScroll: true });
  }
}

export default ContextMenu;
