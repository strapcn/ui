# Collapse

Reveal a labelled region with native Collapse behavior.

## Usage

Copy `examples/reference.html`:

```html
<button
  class="btn-outline theme-primary"
  type="button"
  data-bs-toggle="collapse"
  data-bs-target="#details"
  aria-expanded="false"
  aria-controls="details"
>
  Show details
</button>
<div class="collapse mt-3" id="details">
  <div class="border rounded-5 p-5">Hidden content.</div>
</div>
```

Keep the trigger a button and the target a unique `.collapse` element.

## Examples

- `reference`

## Requirements

- strapcn base CSS
- strapcn base JavaScript
