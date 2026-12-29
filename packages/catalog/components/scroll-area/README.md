# Scroll area

Bound a region with native overflow, a focus target and quiet scrollbars.

## Usage

```html
<div class="scroll-area overflow-y-auto border rounded-5 p-5" tabindex="0" role="region" aria-labelledby="notes-title">
  <p>08:00 - Reception opened the collection shelf.</p>
  <p>08:20 - Parcel P-204 moved to the library desk.</p>
</div>
```

There is no custom scroll-area widget. Use native overflow, a fixed maximum size and a keyboard-focusable container. Style the scrollbar quietly so it does not compete with the content.

The region needs a name and a visible focus treatment. Tab into it, then use Arrow keys, Page Up/Page Down, Home and End. Its max height keeps the surrounding card stable.

## Examples

- `vertical`
- `horizontal`
- `tags`
- `rtl`

## Requirements

- Components or Full CSS

## Gallery photos

The download includes the three gallery images in `assets/images/scroll-area`. Copy this directory to your public assets when using the examples. Photos by [Ornella Binni](https://images.unsplash.com/photo-1465869185982-5a1a7522cbcb), [Tom Byrom](https://images.unsplash.com/photo-1548516173-3cabfa4607e9), [Vladimir Malyavko](https://images.unsplash.com/photo-1494337480532-3725c85fd2ab). See the [Unsplash License](https://unsplash.com/license).
