# Separator

Divide content with native rules, `.vr` and explicit roles.

## Usage

```html
<div style="max-width: 28rem">
  <h2 class="fs-lg mb-1">strapcn</h2>
  <p class="fg-2">The foundation for your design system.</p>
  <hr class="my-4" />
  <p class="mb-0">A set of reusable components you can extend.</p>
</div>
```

Use a native `<hr>` for a horizontal break, `.vr` for a vertical rule inside a flex row, or `.divider` for a project-styled line. Add `role="separator"` and `aria-orientation="vertical"` when a `div` is the line.

Do not use a separator as the only way to create space. Start with margins and padding, then add a line when it clarifies a boundary.

## Examples

- `horizontal`
- `vertical`
- `menu`
- `list`
- `rtl`

## Requirements

- strapcn base CSS
