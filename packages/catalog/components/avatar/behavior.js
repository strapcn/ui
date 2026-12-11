import BaseComponent from 'bootstrap/js/dist/base-component.js';

/** Synchronize an optional initials fallback with a native avatar image. */
class Avatar extends BaseComponent {
  static get NAME() {
    return 'strapcn-avatar';
  }

  constructor(element, config) {
    super(element, config);
    if (!this._element) return;
    this._previousState = this._element.getAttribute('data-strapcn-avatar-state');
    this._image = null;
    this._update = () => this.update();
    this._observer = new window.MutationObserver(this._update);
    this._observer.observe(this._element, { childList: true });
    this.update();
  }

  update() {
    if (!this._element) return;
    const image = this._element.querySelector(':scope > img.avatar-img');
    if (image !== this._image) {
      this._image?.removeEventListener('load', this._update);
      this._image?.removeEventListener('error', this._update);
      this._observer.disconnect();
      this._observer.observe(this._element, { childList: true });
      this._image = image;
      if (image) {
        image.addEventListener('load', this._update);
        image.addEventListener('error', this._update);
        this._observer.observe(image, { attributes: true, attributeFilter: ['src', 'srcset', 'sizes'] });
      }
    }
    if (!image || !this._element.querySelector(':scope > .avatar-fallback')) {
      this._element.removeAttribute('data-strapcn-avatar-state');
      return;
    }
    const state = this._image.complete ? (this._image.naturalWidth ? 'loaded' : 'error') : 'loading';
    this._element.setAttribute('data-strapcn-avatar-state', state);
  }

  dispose() {
    if (!this._element) return;
    this._image?.removeEventListener('load', this._update);
    this._image?.removeEventListener('error', this._update);
    this._observer?.disconnect();
    if (this._previousState === null) this._element.removeAttribute('data-strapcn-avatar-state');
    else this._element.setAttribute('data-strapcn-avatar-state', this._previousState);
    super.dispose();
  }
}

export default Avatar;
