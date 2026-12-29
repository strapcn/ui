# Popover

Show contextual information or an interactive panel beside its trigger.

## Usage

Copy an example from `examples/`, or start with the basic markup:

```html
<button
  class="btn-outline theme-secondary"
  type="button"
  data-bs-toggle="interactive-popover"
  data-bs-target="#popover-basic"
  data-bs-placement="bottom-start"
>
  Open popover
</button>
<div
  class="popover popover-interactive"
  id="popover-basic"
  popover="manual"
  role="dialog"
  aria-labelledby="popover-basic-title"
>
  <h3 class="popover-header" id="popover-basic-title">Dimensions</h3>
  <div class="popover-body">Set the dimensions for the layer.</div>
</div>
```

Connect the trigger to an authored surface with `data-bs-target`. Give the surface `popover="manual"`, the `.popover.popover-interactive` classes and an accessible name. The panel opens non-modally and is positioned with Floating UI.

Bootstrap's `data-bs-toggle="popover"` API remains available for short, non-interactive explanations.

## Examples

- `basic`
- `align`
- `with-form`
- `compact-form`
- `rtl`
- `sides`
- `in-dialog`
- `text-only-popovers`

## Requirements

- Strapcn base CSS
- Strapcn base JavaScript
