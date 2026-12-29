# Hover card

Reveal a richer preview without leaving the current page.

## Usage

```html
<button
  class="btn btn-link p-0"
  type="button"
  data-bs-toggle="hover-card"
  data-bs-target="#route-card"
  data-bs-placement="bottom"
>
  Harbor loop
</button>
<div class="hover-card" id="route-card">
  <h3>Harbor loop</h3>
  <p class="mb-2">A 6 km waterfront route with two covered rest points.</p>
  <a href="/components/menu">Review menu guidance</a>
</div>
```

The card opens on hover or focus and closes after a short grace period. Clicking the trigger toggles it on touch devices. Only one hover card is open at a time, and `data-bs-placement` accepts the usual Floating UI placements.

Listen for `show.bs.hover-card` and `hide.bs.hover-card` on the trigger; the card is provided as `event.relatedTarget`.

## Examples

- `preview-a-route-from-its-name`
- `sides`
- `rtl`
- `in-dialog`
- `profile`

## Requirements

- Strapcn base CSS
- Strapcn base JavaScript
