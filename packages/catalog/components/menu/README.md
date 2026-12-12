# Menu

A native menu surface opened from a button trigger.

## Usage

Copy an example from `examples/`, or start with the basic markup:

```html
<button class="btn-outline theme-secondary" type="button" data-bs-toggle="menu" data-strapcn-menu>Open menu</button>
<div class="menu">
  <button class="menu-item" type="button">Profile</button>
  <button class="menu-item" type="button">Settings</button>
</div>
```

Place the `.menu` immediately after its trigger. The bundled JavaScript adds action-menu roles and keyboard behavior when the trigger has `data-strapcn-menu`. Direct `.menu-item` controls form the choices, and a `.submenu` can contain a nested menu.

## Examples

- `reference`
- `basic`
- `submenu`
- `shortcuts`
- `icons`
- `checkboxes`
- `radio-group`
- `destructive`
- `avatar`
- `checkboxes-icons`
- `radio-icons`
- `complex`
- `rtl`
- `sides`
- `in-dialog`

## Requirements

- strapcn base CSS
- strapcn base JavaScript
