# Nav overflow

Move overflowing native navigation items into a More menu.

## Usage

```html
<div class="nav-overflow" data-bs-toggle="nav-overflow" style="max-width: 16rem">
  <ul class="nav">
    <li class="nav-item"><a class="nav-link" href="/components/table/">Manifest</a></li>
    <li class="nav-item"><a class="nav-link" href="/components/input/">Contact</a></li>
    <li class="nav-item"><a class="nav-link" href="/components/collapse/">Packing</a></li>
    <li class="nav-item"><a class="nav-link" href="/components/accordion/">Help</a></li>
  </ul>
</div>
```

Native NavOverflow measures the available width and moves excess items into its menu; the real links remain reachable. Use the More button with the keyboard. `update()` recalculates after application changes, and `strapcn.init(wrapper)` initializes a late-mounted wrapper.

## Examples

- `reference`

## Requirements

- strapcn base CSS
- strapcn base JavaScript
