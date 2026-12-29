# Spinner

A native loading indicator with a separate status message.

## Usage

Copy an example from `examples/`, or start with the basic markup:

```html
<div role="status" class="d-flex align-items-center gap-3">
  <span class="spinner-border" aria-hidden="true"></span>
  <span>Preparing the preview.</span>
</div>
```

The spinner is decorative; the surrounding status region carries the message. Scale it with `font-size`, because the native spinner is sized in `em`. A spinner does not start work or provide progress, so clear it when the task ends.

## Examples

- `basic`
- `customization`
- `button`
- `badge`
- `input-group`
- `empty`
- `rtl`

## Requirements

- Strapcn base CSS
