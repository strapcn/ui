# Dialog

A native `<dialog>` with a labelled title, description, body and footer.

## Usage

Copy an example from `examples/`, or start with the basic markup:

```html
<button class="btn-solid theme-primary" type="button" data-bs-toggle="dialog" data-bs-target="#profile-dialog">
  Edit profile
</button>

<dialog class="dialog" id="profile-dialog" aria-labelledby="profile-dialog-title">
  <div class="dialog-header">
    <h2 class="dialog-title" id="profile-dialog-title">Profile details</h2>
  </div>
  <div class="dialog-body">...</div>
  <div class="dialog-footer">
    <button class="btn-outline theme-secondary" type="button" data-bs-dismiss="dialog">Cancel</button>
    <button class="btn-solid theme-primary" type="button" data-bs-dismiss="dialog">Save changes</button>
  </div>
  <button class="btn-close" type="button" data-bs-dismiss="dialog" aria-label="Close dialog"></button>
</dialog>
```

The trigger uses `data-bs-toggle="dialog"` and `data-bs-target`. Close controls use `data-bs-dismiss="dialog"`. Keep `aria-labelledby` and `aria-describedby` pointing at the title and description.

The modal backdrop is frosted: `--bs-dialog-backdrop-bg` sets the tint and `--bs-dialog-backdrop-blur` sets the blur (4px by default). Both dialog and alert dialog surfaces share these tokens.

## Examples

- `basic`
- `custom-close-button`
- `no-close-button`
- `sticky-footer`
- `scrollable-content`
- `rtl`

## Requirements

- strapcn base CSS
- strapcn base JavaScript
