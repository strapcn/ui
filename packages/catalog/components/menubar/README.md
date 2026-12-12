# Menubar

Compose a horizontal row of native menus with real keyboard behavior.

## Usage

```html
<div class="menubar" data-strapcn-menubar role="group" aria-label="Editor menubar">
  <div class="btn-group">
    <button class="btn-outline theme-secondary" type="button" data-bs-toggle="menu" aria-expanded="false">File</button>
    <div class="menu">
      <button class="menu-item" type="button">New draft</button>
      <button class="menu-item" type="button">Open</button>
      <div class="menu-divider"></div>
      <button class="menu-item" type="button">Print</button>
    </div>
  </div>
</div>
```

The `.menubar` wrapper supplies the shared rail. The bundled JavaScript adds roles and keeps one trigger in the tab order. Use Left and Right to move between triggers. Down and Up move inside menus, and Escape returns focus to the trigger.

## Examples

- `basic`
- `checkboxes-and-radio`
- `submenu`
- `icons`
- `rtl`

## Requirements

- strapcn base CSS
- strapcn base JavaScript
