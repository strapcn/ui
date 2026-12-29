# Drawer

A native modal panel anchored to an edge of the viewport.

## Usage

Copy an example from `examples/`, or start with the basic markup:

```html
<button class="btn-outline theme-secondary" type="button" data-bs-toggle="drawer" data-bs-target="#account-drawer">
  Open drawer
</button>

<dialog class="drawer drawer-end" id="account-drawer" aria-labelledby="account-drawer-title">
  <div class="drawer-header">
    <h2 class="drawer-title" id="account-drawer-title">Account</h2>
    <button class="btn-close" type="button" data-bs-dismiss="drawer" aria-label="Close drawer"></button>
  </div>
  <div class="drawer-body">...</div>
</dialog>
```

Use `data-bs-toggle="drawer"` and `data-bs-target` on the trigger. Close controls use `data-bs-dismiss="drawer"`.

## Examples

- `basic`
- `delivery-time`
- `responsive-dialog`
- `route`
- `custom-sizes`
- `styling`
- `position`
- `swipe-handle`
- `nested`
- `non-modal`
- `scrollable-content`
- `snap-points`
- `rtl`
- `rounded`

## Requirements

- Strapcn base CSS
- Strapcn base JavaScript
