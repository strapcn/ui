import BaseComponent from 'bootstrap/js/dist/base-component.js';
import EventHandler from 'bootstrap/js/dist/dom/event-handler.js';

const NAME = 'message-scroller';

/** Keeps streamed content in view only while the reader is following it. */
class MessageScroller extends BaseComponent {
  static get NAME() {
    return NAME;
  }

  static get Default() {
    return { autoAnchor: true, autoFollow: false, initial: 'preserve', previousItemPeek: 0, threshold: 32 };
  }

  static get DefaultType() {
    return {
      autoAnchor: 'boolean',
      autoFollow: 'boolean',
      initial: 'string',
      previousItemPeek: 'number',
      threshold: 'number'
    };
  }

  constructor(element, config) {
    super(element, config);
    if (!this._element) return;

    this._viewport = this._element.querySelector('[data-message-scroller-viewport]');
    this._content = this._element.querySelector('[data-message-scroller-content]');
    this._button = this._element.querySelector('[data-message-scroller-latest]');
    this._frame = null;
    this._following = false;
    this._contentChanging = false;
    this._userPaused = false;
    this._userScrollIntent = false;
    this._anchor = null;
    this._tail = 0;
    this._lastScrollTop = this._viewport?.scrollTop || 0;
    if (!this._viewport || !this._content) return;

    this._originalTail = this._content.style.getPropertyValue('--strapcn-message-scroller-tail');
    this._originalTailPriority = this._content.style.getPropertyPriority('--strapcn-message-scroller-tail');
    this._applyInitialPosition();
    this._following = this._config.autoFollow && this._atEnd();
    this._lastAtEnd = this._atEnd();

    this._onScroll = () => {
      // Content growth can emit a transient scroll event at the old top before
      // the content-change frame pins the viewport back to the live edge. Only
      // ignore movement toward the end; scrolling back up is real user intent.
      if (
        this._contentChanging &&
        this._following &&
        !this._userScrollIntent &&
        this._viewport.scrollTop >= this._lastScrollTop
      ) {
        this._lastScrollTop = this._viewport.scrollTop;
        return;
      }
      this._lastScrollTop = this._viewport.scrollTop;
      if (this._userScrollIntent && this._anchor) {
        // A real scroll away from an anchored turn releases the anchor. A
        // no-op wheel at the live edge fires no scroll event and keeps it.
        this._anchor = null;
        this._following = false;
        this._userPaused = true;
      }
      if (!this._anchor) {
        if (!this._atEnd()) this._following = false;
        else if (this._userScrollIntent && this._config.autoFollow) {
          this._following = true;
          this._userPaused = false;
        }
      }
      this._userScrollIntent = false;
      if (!this._anchor) this._trimTailPreservingPosition();
      this._syncButton();
    };
    this._onScrollIntent = () => {
      // Wait for an actual scroll before releasing the live edge. A no-op
      // wheel/touch at the bottom must not stop the stream from following.
      this._userScrollIntent = true;
    };
    this._onPointerDown = (event) => {
      // Reading or selecting content takes precedence over automatic motion.
      this._following = false;
      this._anchor = null;
      this._userPaused = true;
      this._userScrollIntent = event.target === this._viewport;
    };
    this._onKeydown = (event) => {
      if (['ArrowUp', 'ArrowDown', 'PageUp', 'PageDown', 'Home', 'End', ' '].includes(event.key)) {
        this._onScrollIntent();
      }
    };
    this._onSelectionChange = () => {
      const selection = window.getSelection();
      if (selection && !selection.isCollapsed && this._viewport.contains(selection.anchorNode)) {
        this._following = false;
        this._anchor = null;
        this._userPaused = true;
      }
    };
    this._onLatest = () => {
      const hadFocus = document.activeElement === this._button;
      this.scrollToEnd();
      if (hadFocus) this._viewport.focus({ preventScroll: true });
    };
    this._viewport.addEventListener('scroll', this._onScroll, { passive: true });
    this._viewport.addEventListener('wheel', this._onScrollIntent, { passive: true });
    this._viewport.addEventListener('touchmove', this._onScrollIntent, { passive: true });
    this._viewport.addEventListener('pointerdown', this._onPointerDown);
    this._viewport.addEventListener('keydown', this._onKeydown);
    document.addEventListener('selectionchange', this._onSelectionChange);
    this._button?.addEventListener('click', this._onLatest);
    this._mutationObserver = new window.MutationObserver((records) => this._onContentChange(records));
    this._mutationObserver.observe(this._content, { childList: true, characterData: true, subtree: true });
    this._resizeObserver = new window.ResizeObserver(() => this._onContentChange());
    this._resizeObserver.observe(this._content);
    this._resizeObserver.observe(this._viewport);
    this._syncButton();
  }

  /** Move to the live edge and resume following until the reader moves away. */
  scrollToEnd() {
    if (!this._viewport) return;
    this._anchor = null;
    this._userPaused = false;
    this._setTail(0);
    this._following = true;
    this._viewport.scrollTop = this._viewport.scrollHeight;
    this._syncButton();
  }

  /** Pause following while retaining the current scroll position. */
  pause() {
    this._following = false;
    this._anchor = null;
    this._userPaused = true;
    this._trimTailPreservingPosition();
  }

  /** The viewport can be handed to an external virtualizer as its scroll element. */
  getViewport() {
    return this._viewport;
  }

  /** Anchor an already-mounted turn near the top, leaving the configured peek. */
  anchorTurn(idOrElement) {
    if (!this._content || !this._viewport) return false;
    const item = idOrElement instanceof window.Element ? idOrElement : this._findMessage(idOrElement);
    if (!item || !this._content.contains(item)) return false;
    this._anchor = item;
    this._userPaused = false;
    this._following = false;
    this._updateAnchor();
    return true;
  }

  /** Capture a visible row and offset; persistence belongs to the application. */
  getPosition() {
    if (!this._viewport || !this._content) return null;
    const boundary = this._viewport.getBoundingClientRect();
    const item = [...this._content.querySelectorAll('[data-message-id]')].find((row) => {
      const rect = row.getBoundingClientRect();
      return rect.bottom > boundary.top && rect.top < boundary.bottom;
    });
    return {
      messageId: item?.dataset.messageId || null,
      offset: item ? item.getBoundingClientRect().top - boundary.top : 0,
      scrollTop: this._viewport.scrollTop
    };
  }

  /** Restore a captured position after its rows have been mounted. */
  restorePosition(position) {
    if (!this._viewport || !position || typeof position !== 'object') return false;
    const item = position.messageId ? this._findMessage(position.messageId) : null;
    if (!item && !Number.isFinite(position.scrollTop)) return false;
    this._anchor = null;
    this._following = false;
    this._userPaused = true;
    this._setTail(0);
    if (item) {
      const target = Math.max(0, this._rowTop(item) - (Number.isFinite(position.offset) ? position.offset : 0));
      // A saved anchored turn may need space below it before a reply has
      // filled the viewport. Recreate only the space needed for that view.
      // content-visibility can change the measured height of off-screen rows,
      // so top up the spacer if the first scroll was clamped short.
      this._setTail(Math.max(0, target + this._viewport.clientHeight - this._viewport.scrollHeight));
      this._viewport.scrollTop = target;
      // Off-screen rows may resize after this frame when content-visibility
      // recalculates their intrinsic height. Top up over the next two frames
      // so the restored offset stays exact.
      const topUp = () => {
        if (this._viewport?.isConnected && this._viewport.scrollTop < target - 1) {
          this._setTail(this._tail + (target - this._viewport.scrollTop));
          this._viewport.scrollTop = target;
        }
      };
      window.requestAnimationFrame(() => {
        topUp();
        window.requestAnimationFrame(topUp);
      });
    } else {
      this._viewport.scrollTop = position.scrollTop;
    }
    this._syncButton();
    return true;
  }

  /** Jump to a row with the specified data-message-id without following. */
  scrollToMessage(id) {
    if (!this._content || !this._viewport) return false;
    const item = this._findMessage(id);
    if (!item) return false;
    this._anchor = null;
    this._following = false;
    this._userPaused = true;
    this._setTail(0);
    const delta = item.getBoundingClientRect().top - this._viewport.getBoundingClientRect().top;
    this._viewport.scrollTop += delta;
    this._syncButton();
    return true;
  }

  /** Synchronously prepend history without moving the visible transcript. */
  preservePosition(update) {
    if (!this._viewport || typeof update !== 'function') return;
    const previousHeight = this._viewport.scrollHeight;
    const previousTop = this._viewport.scrollTop;
    const result = update();
    this._viewport.scrollTop = previousTop + this._viewport.scrollHeight - previousHeight;
    this._syncButton();
    return result;
  }

  dispose() {
    if (this._frame !== null) window.cancelAnimationFrame(this._frame);
    this._mutationObserver?.disconnect();
    this._resizeObserver?.disconnect();
    this._viewport?.removeEventListener('scroll', this._onScroll);
    this._viewport?.removeEventListener('wheel', this._onScrollIntent);
    this._viewport?.removeEventListener('touchmove', this._onScrollIntent);
    this._viewport?.removeEventListener('pointerdown', this._onPointerDown);
    this._viewport?.removeEventListener('keydown', this._onKeydown);
    document.removeEventListener('selectionchange', this._onSelectionChange);
    this._button?.removeEventListener('click', this._onLatest);
    if (this._content) {
      if (this._originalTail) {
        this._content.style.setProperty(
          '--strapcn-message-scroller-tail',
          this._originalTail,
          this._originalTailPriority
        );
      } else {
        this._content.style.removeProperty('--strapcn-message-scroller-tail');
      }
    }
    super.dispose();
  }

  _applyInitialPosition() {
    if (this._config.initial === 'start') this._viewport.scrollTop = 0;
    if (this._config.initial === 'end') this._viewport.scrollTop = this._viewport.scrollHeight;
    if (this._config.initial !== 'last-anchor') return;
    const anchors = [...this._content.querySelectorAll('[data-scroll-anchor]:not([data-scroll-anchor="false"])')];
    const item = anchors.at(-1);
    const max = Math.max(0, this._viewport.scrollHeight - this._viewport.clientHeight);
    const position = item ? Math.max(0, this._rowTop(item) - this._config.previousItemPeek) : max;
    // If the last turn fits without scrolling, open at the end instead.
    this._viewport.scrollTop = item && position < max ? position : max;
  }

  _findMessage(id) {
    return [...this._content.querySelectorAll('[data-message-id]')].find((row) => row.dataset.messageId === id);
  }

  _rowTop(item) {
    return item.getBoundingClientRect().top - this._viewport.getBoundingClientRect().top + this._viewport.scrollTop;
  }

  _setTail(value) {
    const next = Math.max(0, Math.ceil(value));
    if (next === this._tail) return;
    this._tail = next;
    if (next) this._content.style.setProperty('--strapcn-message-scroller-tail', `${next}px`);
    else this._content.style.removeProperty('--strapcn-message-scroller-tail');
  }

  _trimTailPreservingPosition() {
    if (!this._tail || !this._viewport) return;
    const naturalHeight = this._viewport.scrollHeight - this._tail;
    const needed = Math.max(0, this._viewport.scrollTop + this._viewport.clientHeight - naturalHeight);
    this._setTail(needed);
  }

  _updateAnchor() {
    if (!this._anchor || !this._content.contains(this._anchor)) {
      this._anchor = null;
      return;
    }
    const target = Math.max(0, this._rowTop(this._anchor) - this._config.previousItemPeek);
    const naturalHeight = this._viewport.scrollHeight - this._tail;
    const needed = Math.max(0, target + this._viewport.clientHeight - naturalHeight);
    this._setTail(needed);
    this._viewport.scrollTop = target;
    if (needed <= 1) {
      this._anchor = null;
      if (this._config.autoFollow) {
        this._following = true;
        this._viewport.scrollTop = this._viewport.scrollHeight;
      }
    }
    this._syncButton();
  }

  _atEnd() {
    return (
      this._viewport.scrollHeight - this._viewport.clientHeight - this._viewport.scrollTop <= this._config.threshold
    );
  }

  _onContentChange(records = []) {
    if (this._config.autoAnchor && !this._userPaused && (this._following || this._lastAtEnd)) {
      const added = records.flatMap((record) =>
        record.type === 'childList' && record.target === this._content && !record.nextSibling
          ? [...record.addedNodes]
          : []
      );
      const anchor = added.findLast(
        (node) =>
          node instanceof window.Element && node.matches('[data-scroll-anchor]:not([data-scroll-anchor="false"])')
      );
      if (anchor) {
        this.anchorTurn(anchor);
        return;
      }
    }
    if (!this._following && !this._anchor) {
      this._trimTailPreservingPosition();
      this._syncButton();
      return;
    }
    if (this._frame !== null) return;
    this._contentChanging = true;
    this._frame = window.requestAnimationFrame(() => {
      this._frame = null;
      if (this._anchor) this._updateAnchor();
      else if (this._following) this._viewport.scrollTop = this._viewport.scrollHeight;
      this._syncButton();
      window.requestAnimationFrame(() => {
        this._contentChanging = false;
      });
    });
  }

  _syncButton() {
    this._lastAtEnd = this._atEnd();
    if (this._button && !this._button.hidden && this._lastAtEnd && document.activeElement === this._button) {
      this._viewport?.focus({ preventScroll: true });
    }
    if (this._button) this._button.hidden = this._lastAtEnd;
    EventHandler.trigger(this._element, 'update.bs.message-scroller', {
      following: this._following,
      atEnd: this._atEnd()
    });
  }
}

export default MessageScroller;
