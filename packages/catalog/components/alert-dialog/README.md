# Alert dialog

Confirm a consequential action with a named native dialog.

## Usage

Use a native `dialog` with `role="alertdialog"`, a static backdrop and explicit cancel/confirm actions:

```html
<button class="btn-outline theme-secondary" type="button" data-bs-toggle="dialog" data-bs-target="#delete-dialog">
  Delete account
</button>
<dialog
  class="dialog"
  id="delete-dialog"
  data-bs-backdrop="static"
  role="alertdialog"
  aria-labelledby="delete-dialog-title"
  aria-describedby="delete-dialog-description"
>
  <div class="dialog-header">
    <h2 class="dialog-title" id="delete-dialog-title">Are you absolutely sure?</h2>
    <p class="dialog-description" id="delete-dialog-description">This action cannot be undone.</p>
  </div>
  <div class="dialog-footer">
    <button class="btn-outline theme-secondary" type="button" data-bs-dismiss="dialog" autofocus>Cancel</button>
    <button class="btn-solid theme-primary" type="button" data-bs-dismiss="dialog">Continue</button>
  </div>
</dialog>
```

Add `.alert-dialog-sm` for a compact dialog with equal-width actions. Use `.alert-dialog-media` for an optional visual cue.

## Examples

- `reference`
- `basic`
- `small`
- `media`
- `small-with-media`
- `destructive`
- `rtl`

## Requirements

- strapcn base CSS
- strapcn base JavaScript
