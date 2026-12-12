import BaseComponent from 'bootstrap/js/dist/base-component.js';
import EventHandler from 'bootstrap/js/dist/dom/event-handler.js';

/** Progressively enhance an ordinary form into an accessible questionnaire. */
class Questionnaire extends BaseComponent {
  static get NAME() {
    return 'questionnaire';
  }

  constructor(element, config) {
    super(element, config);
    if (!this._element) return;
    this._questions = [...this._element.querySelectorAll('[data-strapcn-question]')];
    if (this._element.tagName !== 'FORM' || !this._questions.length) {
      BaseComponent.prototype.dispose.call(this);
      return;
    }

    this._index = 0;
    this._progress = this._element.querySelector('[data-strapcn-questionnaire-progress]');
    this._buttons = Object.fromEntries(
      ['previous', 'skip', 'next', 'submit'].map((name) => [
        name,
        this._element.querySelector(`[data-strapcn-questionnaire-${name}]`)
      ])
    );
    this._originals = new Map();
    this._answerNames = new Map();
    this._remember(this._element, ['novalidate', 'data-strapcn-questionnaire-ready']);
    this._remember(this._progress, ['hidden', 'aria-valuemax', 'aria-valuenow', 'aria-valuetext']);
    this._originalProgress = this._progress?.textContent;
    Object.values(this._buttons).forEach((button) => this._remember(button, ['hidden']));
    this._questions.forEach((question) => {
      this._remember(question, ['hidden', 'tabindex', 'aria-invalid', 'aria-describedby']);
      question.setAttribute('tabindex', '-1');
      const error = question.querySelector('[data-strapcn-questionnaire-error]');
      this._remember(error, ['hidden']);
      if (error) error.hidden = true;
      question.querySelectorAll('input, textarea, select').forEach((control) => {
        this._remember(control, ['name', 'aria-invalid', 'aria-keyshortcuts']);
        if (control.matches('[data-strapcn-questionnaire-input]')) this._answerNames.set(control, control.name);
      });
      this._setShortcuts(question);
    });

    this._element.noValidate = true;
    this._element.setAttribute('data-strapcn-questionnaire-ready', '');
    this._onClick = (event) => {
      const button = event.target.closest('button');
      if (!button || !this._element.contains(button)) return;
      if (button === this._buttons.previous) this.previous();
      if (button === this._buttons.skip) this.skip();
      if (button === this._buttons.next) this.next();
    };
    this._onInput = (event) => this._updateAnswer(event.target);
    this._onKeydown = (event) => this._handleKeydown(event);
    this._onSubmit = (event) => {
      this._questions.forEach((question) => this._syncFreeformNames(question));
      const invalid = this._questions.findIndex((question) => !this._hasValidAnswer(question));
      if (invalid !== -1) {
        event.preventDefault();
        this.goTo(invalid, { focus: false });
        this._validate(this._questions[invalid], { focus: true });
        return;
      }
      this._questions.forEach((question) => this._clearError(question));
      const invalidOther = [...this._element.elements].find(
        (control) => control.willValidate && !control.closest('[data-strapcn-question]') && !control.validity.valid
      );
      if (invalidOther) {
        event.preventDefault();
        invalidOther.reportValidity();
      }
    };
    this._onReset = (event) => {
      window.clearTimeout(this._resetTimer);
      this._resetTimer = window.setTimeout(() => {
        if (!this._element || event.defaultPrevented) return;
        this._questions.forEach((question) => {
          this._clearError(question);
          this._syncFreeformNames(question);
        });
        this.goTo(0, { focus: false });
      }, 0);
    };
    this._element.addEventListener('click', this._onClick);
    this._element.addEventListener('input', this._onInput);
    this._element.addEventListener('change', this._onInput);
    this._element.addEventListener('keydown', this._onKeydown);
    this._element.addEventListener('submit', this._onSubmit, true);
    this._element.addEventListener('reset', this._onReset);
    this._questions.forEach((question) => this._syncFreeformNames(question));
    this._render();
  }

  _remember(element, attributes) {
    if (!element) return;
    this._originals.set(element, new Map(attributes.map((attribute) => [attribute, element.getAttribute(attribute)])));
  }

  _setShortcuts(question) {
    const mode = this._element.dataset.strapcnShortcuts;
    if (!['letters', 'numbers'].includes(mode)) return;
    [...question.querySelectorAll('[data-strapcn-questionnaire-choice] input:not(:disabled)')].forEach(
      (input, index) => {
        const shortcut = mode === 'letters' && index < 26 ? String.fromCharCode(65 + index) : String(index + 1);
        if (mode === 'numbers' && index > 8) return;
        input.setAttribute('aria-keyshortcuts', shortcut);
        const hint = input
          .closest('[data-strapcn-questionnaire-choice]')
          ?.querySelector('[data-strapcn-questionnaire-shortcut]');
        if (hint) hint.textContent = shortcut;
      }
    );
  }

  _syncFreeformNames(question) {
    question.querySelectorAll('[data-strapcn-questionnaire-input]').forEach((input) => {
      if (input.value.trim() && this._answerNames.get(input)) input.name = this._answerNames.get(input);
      else input.removeAttribute('name');
    });
  }

  _updateAnswer(target) {
    const question = target.closest('[data-strapcn-question]');
    if (!question || !this._questions.includes(question)) return;
    if (target.matches('[data-strapcn-questionnaire-input]') && target.value.trim()) {
      question.querySelectorAll('input[type="radio"]:checked').forEach((input) => {
        input.checked = false;
      });
    } else if (target.matches('input[type="radio"]') && target.checked) {
      question.querySelectorAll('[data-strapcn-questionnaire-input]').forEach((input) => {
        input.value = '';
      });
    }
    this._syncFreeformNames(question);
    if (question.hasAttribute('aria-invalid') && this._hasValidAnswer(question)) this._clearError(question);
  }

  _hasValidAnswer(question) {
    const controls = [...question.querySelectorAll('input, textarea, select')].filter(
      (control) => !control.matches(':disabled, [type="hidden"], [type="submit"], [type="button"], [type="reset"]')
    );
    const hasAnswer = controls.some((control) =>
      control.matches('input[type="radio"], input[type="checkbox"]') ? control.checked : Boolean(control.value.trim())
    );
    return (
      (!question.hasAttribute('data-strapcn-required') || hasAnswer) &&
      controls.every((control) => control.validity.valid)
    );
  }

  _validate(question, { focus = false } = {}) {
    if (this._hasValidAnswer(question)) {
      this._clearError(question);
      return true;
    }
    const controls = [...question.querySelectorAll('input, textarea, select')].filter(
      (control) => !control.matches(':disabled, [type="hidden"], [type="submit"], [type="button"], [type="reset"]')
    );
    const error = question.querySelector('[data-strapcn-questionnaire-error]');
    const invalidControl = controls.find((control) => !control.validity.valid);
    if (error) {
      error.textContent =
        invalidControl?.validationMessage || question.dataset.strapcnError || 'Choose an answer to continue.';
      error.hidden = false;
      if (error.id) {
        const described = new Set(
          (this._originals.get(question).get('aria-describedby') || '').split(/\s+/).filter(Boolean)
        );
        described.add(error.id);
        question.setAttribute('aria-describedby', [...described].join(' '));
      }
    }
    question.setAttribute('aria-invalid', 'true');
    controls.forEach((control) => control.setAttribute('aria-invalid', 'true'));
    if (focus) (invalidControl || controls[0] || question).focus();
    EventHandler.trigger(this._element, 'invalid.strapcn.questionnaire', { question, index: this._index });
    return false;
  }

  _clearError(question) {
    const original = this._originals.get(question);
    for (const name of ['aria-invalid', 'aria-describedby']) {
      const value = original.get(name);
      if (value === null) question.removeAttribute(name);
      else question.setAttribute(name, value);
    }
    question.querySelectorAll('input, textarea, select').forEach((control) => {
      const value = this._originals.get(control)?.get('aria-invalid');
      if (value === null || value === undefined) control.removeAttribute('aria-invalid');
      else control.setAttribute('aria-invalid', value);
    });
    const error = question.querySelector('[data-strapcn-questionnaire-error]');
    if (error) error.hidden = true;
  }

  _handleKeydown(event) {
    if (
      event.defaultPrevented ||
      event.altKey ||
      (event.ctrlKey && event.key !== 'Enter') ||
      (event.metaKey && event.key !== 'Enter')
    )
      return;
    const target = event.target;
    if (event.key === 'Enter' && (event.ctrlKey || event.metaKey || !target.matches('textarea, button'))) {
      event.preventDefault();
      if (this._index === this._questions.length - 1) this._element.requestSubmit(this._buttons.submit || undefined);
      else this.next();
      return;
    }
    if (
      event.ctrlKey ||
      event.metaKey ||
      target.matches('input:not([type="radio"]):not([type="checkbox"]), textarea, select, [contenteditable="true"]')
    )
      return;
    const choice = [...this._questions[this._index].querySelectorAll('[aria-keyshortcuts]')].find(
      (control) => control.getAttribute('aria-keyshortcuts').toLowerCase() === event.key.toLowerCase()
    );
    if (choice && !choice.disabled) {
      event.preventDefault();
      choice.click();
      choice.focus();
    }
  }

  _render() {
    this._questions.forEach((question, index) => {
      question.hidden = index !== this._index;
    });
    if (this._progress) {
      const value = this._index + 1;
      const text = `Question ${value} of ${this._questions.length}`;
      this._progress.hidden = false;
      this._progress.textContent = text;
      this._progress.setAttribute('aria-valuemax', String(this._questions.length));
      this._progress.setAttribute('aria-valuenow', String(value));
      this._progress.setAttribute('aria-valuetext', text);
    }
    if (this._buttons.previous) this._buttons.previous.hidden = this._index === 0;
    if (this._buttons.skip)
      this._buttons.skip.hidden =
        this._questions[this._index].hasAttribute('data-strapcn-required') ||
        this._index === this._questions.length - 1;
    if (this._buttons.next) this._buttons.next.hidden = this._index === this._questions.length - 1;
    if (this._buttons.submit) this._buttons.submit.hidden = this._index !== this._questions.length - 1;
  }

  goTo(index, { focus = true } = {}) {
    if (!Number.isInteger(index) || index < 0 || index >= this._questions.length) return false;
    const previous = this._index;
    this._index = index;
    this._render();
    if (focus) this._questions[index].focus();
    if (previous !== index) EventHandler.trigger(this._element, 'changed.strapcn.questionnaire', { index, previous });
    return true;
  }

  next() {
    if (!this._validate(this._questions[this._index], { focus: true })) return false;
    return this.goTo(this._index + 1);
  }

  previous() {
    return this.goTo(this._index - 1);
  }

  skip() {
    const question = this._questions[this._index];
    if (question.hasAttribute('data-strapcn-required')) return false;
    question.querySelectorAll('input, textarea, select').forEach((control) => {
      if (control.matches('input[type="radio"], input[type="checkbox"]')) control.checked = false;
      else control.value = '';
    });
    this._syncFreeformNames(question);
    this._clearError(question);
    return this.goTo(this._index + 1);
  }

  dispose() {
    window.clearTimeout(this._resetTimer);
    this._element.removeEventListener('click', this._onClick);
    this._element.removeEventListener('input', this._onInput);
    this._element.removeEventListener('change', this._onInput);
    this._element.removeEventListener('keydown', this._onKeydown);
    this._element.removeEventListener('submit', this._onSubmit, true);
    this._element.removeEventListener('reset', this._onReset);
    this._originals.forEach((attributes, element) => {
      attributes.forEach((value, name) => {
        if (value === null) element.removeAttribute(name);
        else element.setAttribute(name, value);
      });
    });
    if (this._progress) this._progress.textContent = this._originalProgress;
    super.dispose();
  }
}

export default Questionnaire;
