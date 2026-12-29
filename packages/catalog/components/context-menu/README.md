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

Right-click or press and hold on touch to open the menu at the pointer. Shift+F10 and the Menu key open it at the focused trigger. A primary click or quick tap leaves it closed. The menu stays inside the viewport, focuses the first item and dismisses on Escape, an outside press, scroll or resize.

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
- `simple`

## Requirements

- Strapcn base CSS
- Strapcn base JavaScript
