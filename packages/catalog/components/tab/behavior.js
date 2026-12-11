import BaseComponent from 'bootstrap/js/dist/base-component.js';

/** Adds manual keyboard activation to a Bootstrap tablist without changing Tab's default behavior. */
class ManualTabs extends BaseComponent {
  static get NAME() {
    return 'manual-tabs';
  }

  constructor(element, config) {
    super(element, config);
    if (!this._element) return;
    this._onKeydown = (event) => this._handleKeydown(event);
    this._onFocus = (event) => {
      const tab = event.target.closest?.('[role="tab"]');
      if (tab && this._tabs().includes(tab) && this._enabled(tab)) this._setRoving(tab);
    };
    this._onShown = (event) => {
      if (this._tabs().includes(event.target)) this._setRoving(event.target);
    };
    this._onShow = (event) => {
      if (this._tabs().includes(event.target) && !this._enabled(event.target)) event.preventDefault();
    };
    this._onClick = (event) => {
      const tab = event.target.closest?.('[role="tab"]');
      if (!tab || !this._tabs().includes(tab) || this._enabled(tab)) return;
      event.preventDefault();
      event.stopPropagation();
    };
    // Capture before Bootstrap's keydown listener on each tab.
    this._element.addEventListener('keydown', this._onKeydown, true);
    this._element.addEventListener('click', this._onClick, true);
    this._element.addEventListener('focusin', this._onFocus);
    this._element.addEventListener('show.bs.tab', this._onShow);
    this._element.addEventListener('shown.bs.tab', this._onShown);
  }

  dispose() {
    this._element.removeEventListener('keydown', this._onKeydown, true);
    this._element.removeEventListener('click', this._onClick, true);
    this._element.removeEventListener('focusin', this._onFocus);
    this._element.removeEventListener('show.bs.tab', this._onShow);
    this._element.removeEventListener('shown.bs.tab', this._onShown);
    super.dispose();
  }

  _tabs() {
    return [...this._element.querySelectorAll('[role="tab"]')].filter(
      (tab) => tab.closest('[role="tablist"]') === this._element
    );
  }

  _enabled(tab) {
    return !tab.matches(':disabled, .disabled, [aria-disabled="true"], [hidden]') && tab.getClientRects().length > 0;
  }

  _setRoving(current) {
    for (const tab of this._tabs()) tab.tabIndex = tab === current ? 0 : -1;
  }

  _handleKeydown(event) {
    if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey) return;
    const tab = event.target.closest?.('[role="tab"]');
    const tabs = this._tabs().filter((item) => this._enabled(item));
    const index = tabs.indexOf(tab);
    if (index < 0) return;

    const vertical = this._element.getAttribute('aria-orientation') === 'vertical';
    const forward = vertical ? 'ArrowDown' : 'ArrowRight';
    const backward = vertical ? 'ArrowUp' : 'ArrowLeft';
    let next;
    if (event.key === 'Home') next = tabs[0];
    else if (event.key === 'End') next = tabs.at(-1);
    else if (event.key === forward || event.key === backward) {
      const rtl = !vertical && getComputedStyle(this._element).direction === 'rtl';
      const increment = (event.key === forward) !== rtl ? 1 : -1;
      next = tabs[(index + increment + tabs.length) % tabs.length];
    } else return;

    event.preventDefault();
    event.stopPropagation();
    this._setRoving(next);
    next.focus({ preventScroll: true });
  }
}

export default ManualTabs;
