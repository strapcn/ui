# Toasts

Announce a brief result without moving keyboard focus.

## Usage

Copy an example from `examples/`, or start with the basic markup:

```html
<button class="btn-outline theme-secondary" type="button" data-show-toast="#save-toast">Show toast</button>
<div aria-live="polite">
  <div class="toast" id="save-toast" data-bs-autohide="false">
    <div class="toast-header">
      <strong class="me-auto">Saved</strong>
      <button class="btn-close" type="button" data-bs-dismiss="toast" aria-label="Dismiss message"></button>
    </div>
    <div class="toast-body">Your changes are now live.</div>
  </div>
</div>
```

Components and Full wire up `data-show-toast` triggers. You can also show a toast from application code with `StrapCN.Toast.getOrCreateInstance(element).show()`. Keep the live region present before showing the message.

## Examples

- `basic`
- `types`
- `action`
- `promise`
- `rtl`

## Requirements

- strapcn base CSS
- strapcn base JavaScript
