# Alert

A short status with an optional icon, title, description and action.

## Usage

Copy an example from `examples/`, or start with the basic markup:

```html
<div class="alert" role="status">
  <div>
    <div class="alert-title">Payment successful</div>
    <div class="alert-description">Your payment has been processed.</div>
  </div>
</div>
```

Use `.theme-danger` for an error. Put an optional action in `.alert-action`. A dismissible alert needs the base JavaScript and a close control with `data-bs-dismiss="alert"`.

Communicate the meaning in text as well as color, and use `role="status"` or `role="alert"` to match the urgency.

## Examples

- `reference`
- `basic`
- `destructive`
- `action`
- `custom-colors`
- `rtl`
- `bootstrap-dismissal`

## Requirements

- strapcn base CSS
- strapcn base JavaScript for dismissal
