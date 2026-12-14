# Nav overflow

Move overflowing native navigation items into a More menu.

## Usage

```html
<div class="nav-overflow" data-bs-toggle="nav-overflow" style="max-width: 16rem">
  <ul class="nav">
    <li class="nav-item"><a class="nav-link" href="#">Manifest</a></li>
    <li class="nav-item"><a class="nav-link" href="#">Contact</a></li>
    <li class="nav-item"><a class="nav-link" href="#">Packing</a></li>
    <li class="nav-item"><a class="nav-link" href="#">Help</a></li>
  </ul>
</div>
```

Native NavOverflow measures the available width and moves excess items into the More menu. Replace the `#` links with your own destinations. Use the More button with the keyboard. `update()` recalculates after application changes, and `strapcn.init(wrapper)` initializes a late-mounted wrapper.

## Examples

- `reference`

## Requirements

- strapcn base CSS
- strapcn base JavaScript
