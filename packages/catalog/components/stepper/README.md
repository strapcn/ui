# Stepper

Show workflow position with the native CSS-only Stepper.

## Usage

```html
<ol class="stepper">
  <li class="stepper-item active">
    <span>Pack <small class="d-block fg-2">Completed</small></span>
  </li>
  <li class="stepper-item active" aria-current="step">
    <span>Label <small class="d-block">Current step</small></span>
  </li>
  <li class="stepper-item"><span>Leave at reception</span></li>
</ol>
```

`.stepper` and `.stepper-item` draw an ordered workflow. `.active` marks reached steps visually; `aria-current="step"` identifies the current one. Keep completed/current text explicit.

There is no Stepper JavaScript class. The application owns step transitions, validation and persistence.

## Examples

- `reference`

## Requirements

- strapcn base CSS
