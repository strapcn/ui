# Context menu

Open a native menu at the pointer or from the keyboard.

## Usage

```html
<div class="p-4 text-center" role="button" tabindex="0" data-bs-toggle="context-menu" data-bs-target="#route-menu">
  Right-click here, or press Shift+F10.
</div>
<div class="menu" id="route-menu">
  <button class="menu-item" type="button">Open route</button>
  <button class="menu-item" type="button">Duplicate</button>
  <div class="menu-divider"></div>
  <button class="menu-item" type="button">Archive</button>
</div>
```

The menu opens at the pointer on right-click and at the trigger for Shift+F10 or the Menu key. It is clamped to the viewport, focuses the first item, and dismisses on Escape, an outside press, scroll or resize.

## Examples

- `a-route-area-with-a-context-menu`
- `submenu`
- `groups`
- `icons`
- `checkboxes`
- `radio`
- `destructive`
- `basic`
- `shortcuts`
- `sides`
- `rtl`

## Requirements

- strapcn base CSS
- strapcn base JavaScript
