# Aspect ratio

Constrain media to a chosen width-to-height ratio.

## Usage

```html
<div class="ratio-16x9 position-relative" style="overflow: hidden; border-radius: 0.625rem">
  <img class="w-100 h-100 object-fit-cover" src="/media/route.jpg" alt="Harbor route" />
</div>
```

Bootstrap's ratio utilities use the native `aspect-ratio` property and need no JavaScript. Use `ratio-1x1`, `ratio-4x3`, `ratio-16x9` or `ratio-21x9`. Put the media inside the wrapper and let it fill the reserved shape.

## Examples

- `reference`
- `square`
- `portrait`
- `rtl`

## Requirements

- strapcn base CSS
