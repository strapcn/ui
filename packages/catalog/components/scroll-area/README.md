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
- `rtl`

## Requirements

- Components or Full CSS
