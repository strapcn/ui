# Accordion

A group of native disclosure panels.

## Usage

Copy an example from `examples/`, or start with the basic markup:

```html
<div class="accordion" id="faq">
  <div class="accordion-item">
    <h2 class="accordion-header">
      <button
        class="accordion-button"
        type="button"
        data-bs-toggle="collapse"
        data-bs-target="#faq-1"
        aria-expanded="true"
        aria-controls="faq-1"
      >
        What is strapcn?
      </button>
    </h2>
    <div id="faq-1" class="accordion-collapse collapse show" data-bs-parent="#faq">
      <div class="accordion-body">A Bootstrap 6 component system.</div>
    </div>
  </div>
</div>
```

Use a unique `id` per panel and keep the trigger, panel and `aria-controls` relationships correct.

## Examples

- `reference`
- `basic`
- `multiple`
- `disabled`
- `borders`
- `card`
- `rtl`

## Requirements

- strapcn base CSS
- strapcn base JavaScript
