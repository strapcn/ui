import BaseComponent from 'bootstrap/js/dist/base-component.js';

/** Copies the actual code text without copying decorative line numbers. */
class CodeBlock extends BaseComponent {
  static get NAME() {
    return 'code-block';
  }

  constructor(element, config) {
    super(element, config);
    if (!this._element) return;
    this._button = this._element.querySelector('[data-strapcn-copy-code]');
    this._wrapButton = this._element.querySelector('[data-strapcn-wrap-code]');
    this._downloadButton = this._element.querySelector('[data-strapcn-download-code]');
    this._moreButton = this._element.querySelector('[data-strapcn-show-more]');
    this._status = this._element.querySelector('[data-strapcn-copy-status]');
    if (!this._code) return;
    for (const content of this._element.querySelectorAll('pre[data-line-numbers]')) this._setupLines(content);
    if (this._button && !this._status) {
      this._status = document.createElement('span');
      this._status.className = 'visually-hidden';
      this._status.setAttribute('data-strapcn-copy-status', '');
      this._status.setAttribute('role', 'status');
      this._element.append(this._status);
      this._ownsStatus = true;
    }
    this._initialLabel = this._button?.getAttribute('aria-label');
    this._label = this._button?.querySelector('[data-strapcn-copy-label]');
    this._initialText = this._label?.textContent;
    this._onClick = () => this.copy();
    this._button?.addEventListener('click', this._onClick);
    this._onWrap = () => {
      const wrapped = this._wrapButton.getAttribute('aria-pressed') !== 'true';
      this._wrapButton.setAttribute('aria-pressed', String(wrapped));
      for (const content of this._element.querySelectorAll('.strapcn-code-block-content, pre.shiki')) {
        content.classList.toggle('is-wrapped', wrapped);
      }
    };
    this._wrapButton?.addEventListener('click', this._onWrap);
    if (this._wrapButton?.getAttribute('aria-pressed') === 'true' || this._content.dataset.wrap === 'true') {
      this._wrapButton?.setAttribute('aria-pressed', 'true');
      this._content.classList.add('is-wrapped');
    }
    this._onDownload = () => this.download();
    this._downloadButton?.addEventListener('click', this._onDownload);
    this._onMore = () => {
      const expanded = this._moreButton.getAttribute('aria-expanded') !== 'true';
      this._moreButton.setAttribute('aria-expanded', String(expanded));
      this._content.classList.toggle('is-expanded', expanded);
      const label = this._moreButton.querySelector('[data-strapcn-show-more-label]');
      if (label) label.textContent = expanded ? 'Show less' : 'Show more';
    };
    this._moreButton?.addEventListener('click', this._onMore);
  }

  // A tabbed block can share one toolbar across several pre elements.
  get _content() {
    return this._element.querySelector(':is(.strapcn-code-block-content, pre.shiki):not([hidden])');
  }

  get _code() {
    return this._content?.querySelector('code');
  }

  _setupLines(content) {
    const code = content.querySelector('code');
    if (!code) return;
    const start = Number(content.dataset.startLine || 1);
    // Shiki already separates lines with literal newlines. Keep its tokens and
    // those newlines intact for selection, clipboard and download.
    let lines = code.querySelectorAll(':scope > :is(.line, .strapcn-code-block-line)');
    if (!lines.length) {
      lines = code.textContent.split('\n').map((text) => {
        const span = document.createElement('span');
        span.className = 'line';
        span.textContent = text;
        return span;
      });
      code.replaceChildren();
      for (const line of lines) {
        if (code.hasChildNodes()) code.append('\n');
        code.append(line);
      }
    }
    content.style.setProperty('--strapcn-code-digits', String(start + lines.length - 1).length + 'ch');
    lines.forEach((line, index) => {
      if (!line.hasAttribute('data-line')) line.dataset.line = start + index;
    });
  }

  getText() {
    const code = this._code;
    if (!code) return '';
    const lines = [...code.querySelectorAll(':scope > .strapcn-code-block-line')];
    return lines.length ? lines.map((line) => line.textContent).join('\n') : code.textContent;
  }

  download() {
    if (!this._code) return false;
    const title = this._element.querySelector('.strapcn-code-block-title')?.textContent?.trim() || 'code';
    const filename = `${
      title
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '') || 'code'
    }.txt`;
    const blob = new Blob([this.getText()], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = filename;
    document.body.append(anchor);
    anchor.click();
    anchor.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 0);
    return true;
  }

  async copy() {
    if (!this._button || !this._code) return false;
    const sequence = (this._sequence || 0) + 1;
    this._sequence = sequence;
    let copied;
    const text = this.getText();
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(text);
      } else {
        const field = document.createElement('textarea');
        field.value = text;
        field.setAttribute('readonly', '');
        field.style.position = 'fixed';
        field.style.insetInlineStart = '-9999px';
        document.body.append(field);
        try {
          field.select();
          if (!document.execCommand('copy')) throw new Error('Clipboard unavailable');
        } finally {
          field.remove();
          this._button.focus();
        }
      }
      copied = true;
    } catch {
      copied = false;
    }
    if (!this._element || sequence !== this._sequence) return copied;

    const message = copied ? 'Code copied.' : 'Unable to copy. Select the code and copy it manually.';
    this._button.toggleAttribute('data-copied', copied);
    this._button.setAttribute('aria-label', copied ? 'Copied' : 'Copy failed');
    if (this._label) this._label.textContent = copied ? 'Copied' : 'Copy failed';
    this._status.textContent = '';
    window.requestAnimationFrame(() => {
      if (this._status && sequence === this._sequence) this._status.textContent = message;
    });
    clearTimeout(this._timer);
    this._timer = setTimeout(() => this._resetLabel(), 1800);
    return copied;
  }

  _resetLabel() {
    if (!this._button) return;
    this._button.removeAttribute('data-copied');
    if (this._initialLabel === null) this._button.removeAttribute('aria-label');
    else this._button.setAttribute('aria-label', this._initialLabel);
    if (this._label) this._label.textContent = this._initialText;
  }

  dispose() {
    clearTimeout(this._timer);
    this._sequence = (this._sequence || 0) + 1;
    this._button?.removeEventListener('click', this._onClick);
    this._wrapButton?.removeEventListener('click', this._onWrap);
    this._downloadButton?.removeEventListener('click', this._onDownload);
    this._moreButton?.removeEventListener('click', this._onMore);
    this._resetLabel();
    if (this._ownsStatus) this._status.remove();
    super.dispose();
  }
}

export default CodeBlock;
